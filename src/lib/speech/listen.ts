"use client";

// Listening to one person for the live conversation. The browser's own speech recognition comes first: free,
// fast, shows the words while they are spoken, and on Android the best there is for Albanian. Where it is
// missing or doesn't know the language (Safari and Albanian, Firefox, many in-app browsers) the voice is
// recorded and turned into text on the server.

import type { Locale } from "@/i18n/config";
import { MAX_RECORDING_BYTES, plainType, recordingType } from "./recording";
import { joinResults, recognitionCtor, SPEECH_LANG } from "./recognition";

/** Nobody says more than this in one go, and a forgotten microphone turns itself off. */
const MAX_MS = 30_000;
/** Some in-app browsers have speech recognition that never starts and never fails. */
const START_MS = 4_000;

/** "failed": the recording or the request broke; the other ones say what to tell the person. */
export type ListenProblem = "denied" | "noMic" | "nothing" | "unsupported" | "failed";

/** Turns a recording into text. "" = nothing was said; null = it failed, and the caller has said so already. */
export type Transcribe = (audio: Blob, lang: Locale) => Promise<string | null>;

export type ListenEvents = {
  /** The microphone is open: speak now. */
  onListening: () => void;
  /** What was understood so far (only when the browser does the recognising). */
  onPartial: (text: string) => void;
  /** Done listening, the recording is being turned into text. */
  onThinking: () => void;
  onText: (text: string) => void;
  onProblem: (problem: ListenProblem) => void;
};

export type Listening = {
  /** The person is done speaking: use what was said. */
  finish: () => void;
  /** Stop and forget it. No event follows. */
  cancel: () => void;
};

/** Languages this browser turned out not to understand: from then on they are recorded right away. */
const notUnderstood = new Set<Locale>();

const canRecord = () => !!recordingType() && !!navigator.mediaDevices?.getUserMedia;

/** Is there any way to listen on this device? (Whether it understands the language only shows when trying.) */
export const canListen = (serverSpeech: boolean) => !!recognitionCtor() || (serverSpeech && canRecord());

/** Exactly one of onText / onProblem follows, unless it is cancelled. `transcribe` is null when the server can't help. */
export function listen(lang: Locale, transcribe: Transcribe | null, events: ListenEvents): Listening {
  let part: Listening = { finish: () => {}, cancel: () => {} };
  let cancelled = false;

  const record = () => {
    if (transcribe && canRecord()) part = recordVoice(lang, transcribe, events);
    else events.onProblem("unsupported");
  };
  if (recognitionCtor() && !notUnderstood.has(lang)) {
    part = recognise(lang, events, () => {
      notUnderstood.add(lang);
      if (!cancelled) record();
    });
  } else record();

  return {
    finish: () => part.finish(),
    cancel: () => {
      cancelled = true;
      part.cancel();
    },
  };
}

// ---------------------------------------------------------------- The browser's speech recognition

function recognise(lang: Locale, events: ListenEvents, onUnable: () => void): Listening {
  const recognition = new (recognitionCtor()!)();
  recognition.lang = SPEECH_LANG[lang];
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let text = "";
  let over = false;
  const settle = (then: () => void) => {
    if (over) return;
    over = true;
    clearTimeout(watchdog);
    clearTimeout(limit);
    then();
  };
  const unable = () =>
    settle(() => {
      recognition.abort();
      onUnable();
    });
  const watchdog = setTimeout(unable, START_MS);
  const limit = setTimeout(() => recognition.stop(), MAX_MS);

  recognition.onstart = () => {
    clearTimeout(watchdog);
    if (!over) events.onListening();
  };
  recognition.onresult = (e) => {
    text = joinResults(e.results);
    if (!over) events.onPartial(text);
  };
  const done = () => settle(() => (text ? events.onText(text) : events.onProblem("nothing")));
  recognition.onend = done;
  recognition.onerror = ({ error }) => {
    if (error === "not-allowed") settle(() => events.onProblem("denied"));
    else if (error === "audio-capture") settle(() => events.onProblem("noMic"));
    else if (error === "no-speech" || error === "aborted") done();
    else if (!navigator.onLine) settle(() => events.onProblem("failed"));
    else unable(); // language-not-supported, service-not-allowed (iPhone app from the home screen), network (Brave, …)
  };
  try {
    recognition.start();
  } catch {
    setTimeout(unable, 0); // after the caller has its handle
  }
  return { finish: () => recognition.stop(), cancel: () => settle(() => recognition.abort()) };
}

// ---------------------------------------------------------------- Recording + server

function recordVoice(lang: Locale, transcribe: Transcribe, events: ListenEvents): Listening {
  let recorder: MediaRecorder | null = null;
  let finished = false; // also when "done" is tapped before the microphone is open
  let cancelled = false;
  const finish = () => {
    finished = true;
    if (recorder?.state === "recording") recorder.stop();
  };

  void (async () => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      if (!cancelled) events.onProblem(["NotFoundError", "NotReadableError", "OverconstrainedError"].includes(name) ? "noMic" : "denied");
      return;
    }
    const volume = measureVolume(stream);
    // Give the microphone back at once: on iPhones the speaker stays quiet while it is open.
    const release = () => {
      volume.close();
      stream.getTracks().forEach((track) => track.stop());
    };
    if (cancelled) return release();

    const type = recordingType()!;
    const chunks: Blob[] = [];
    try {
      recorder = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 32_000 });
    } catch {
      release();
      return events.onProblem("unsupported"); // says it can record and then refuses: offer the keyboard
    }
    const limit = setTimeout(finish, MAX_MS);
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = async () => {
      clearTimeout(limit);
      const heard = volume.heardSomething();
      release();
      if (cancelled) return;
      const audio = new Blob(chunks, { type: plainType(type) });
      if (!audio.size || !heard) return events.onProblem("nothing");
      if (audio.size > MAX_RECORDING_BYTES) return events.onProblem("failed");
      events.onThinking();
      const text = await transcribe(audio, lang);
      if (cancelled || text === null) return;
      if (text) events.onText(text);
      else events.onProblem("nothing");
    };
    recorder.start(250); // small slices: some browsers hand back an empty final chunk otherwise
    events.onListening();
    if (finished) finish();
  })();

  return {
    finish,
    cancel: () => {
      cancelled = true;
      finish();
    },
  };
}

/** Was anything said? A recording of silence would cost a request, and speech models invent words for it. */
function measureVolume(stream: MediaStream): { heardSomething: () => boolean; close: () => void } {
  try {
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let loudest = 0;
    let measured = false;
    const timer = setInterval(() => {
      if (context.state !== "running") return;
      measured = true;
      analyser.getFloatTimeDomainData(samples);
      loudest = Math.max(loudest, Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length));
    }, 100);
    return {
      heardSomething: () => !measured || loudest > 0.008, // can't measure: let the server decide
      close: () => {
        clearInterval(timer);
        void context.close().catch(() => {});
      },
    };
  } catch {
    return { heardSomething: () => true, close: () => {} };
  }
}
