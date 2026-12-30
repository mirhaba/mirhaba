"use client";

// Plays a phrase. Order: recorded native audio, then the generated file for that exact text
// (public/audio/tts, made by `npm run audio:generate`), then the device's own voice.
// Most phones have no Albanian voice, so callers must still handle `false` (show the text instead).
// Turkish works the same way, minus recorded audio: generated file first, then the device voice.

import { audioKeysFor, audioUrls, TTS_INDEX, type AudioIndex, type AudioLang } from "@/lib/audio-key";
import { readPreferences, SPEECH_RATE } from "@/lib/preferences";
import { savesData } from "@/lib/saves-data";

let current: HTMLAudioElement | null = null;
/** Kept while it speaks: some browsers drop an utterance nobody holds on to, and its end is never reported. */
let currentUtterance: SpeechSynthesisUtterance | null = null;

// The generated file of each key, loaded once (the service worker keeps the list for offline use).
let generated: Map<string, string> | null = null;
let loading: Promise<void> | null = null;

/** Resolves once the list of generated audio is known (or failed to load). Re-check availability after it. */
export function audioReady(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  // With the version in the address: without it the service worker answered with the list from before the last update,
  // and every new sound stayed silent until the next visit.
  loading ??= fetch(`${TTS_INDEX}?v=${process.env.NEXT_PUBLIC_SOUNDS_VERSION ?? ""}`)
    .then((r) => (r.ok ? r.json() : { keys: [] }))
    .then((index: AudioIndex) => {
      generated = audioUrls(index);
    })
    .catch(() => {
      generated = new Map();
      loading = null; // try again next time (e.g. offline before the first visit)
    });
  return loading;
}

// Start loading as soon as any screen that can play audio is opened.
void audioReady();

/**
 * URL of the generated file for this text, if there is one. Albanian written the way it is spoken ("Jom te
 * dera") falls back to the file of the standard spelling: much better than silence at someone's door.
 */
function generatedSrc(text: string, lang: AudioLang = "sq"): string | undefined {
  if (!generated) return undefined;
  const key = audioKeysFor(text, lang).find((k) => generated!.has(k));
  return key && generated.get(key);
}

/**
 * Keeps the generated files of these texts on the phone, so "Listen" works offline: Quick Talk in the chosen Albanian, and the
 * lesson that is open. Not everything at once: all sounds together are more than 60 MB. Nothing with "data saver" on.
 */
export async function keepSounds(texts: { text: string; lang: AudioLang }[]): Promise<void> {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator) || savesData()) return;
  await audioReady();
  const urls = [...new Set(texts.map(({ text, lang }) => generatedSrc(text, lang)).filter((url) => !!url))];
  if (!urls.length) return;
  const { active } = await navigator.serviceWorker.ready;
  active?.postMessage({ type: "CACHE_SOUNDS", urls });
}

/** A recorded sound of our own for this text (not a voice of the device). Known after audioReady(). */
export const hasSound = (text: string, lang: AudioLang = "sq") => !!generatedSrc(text, lang);

/** Voice speed chosen in Preferences (slow / normal / fast). */
const rate = () => SPEECH_RATE[readPreferences().speechSpeed];

function albanianVoice(): SpeechSynthesisVoice | undefined {
  if (typeof speechSynthesis === "undefined") return undefined;
  return speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("sq"));
}

/** True when this text can be played: a generated file exists, or the device has an Albanian voice. */
export function canSpeakAlbanian(text?: string): boolean {
  return (text !== undefined && !!generatedSrc(text)) || !!albanianVoice();
}

function turkishVoice(): SpeechSynthesisVoice | undefined {
  if (typeof speechSynthesis === "undefined") return undefined;
  return speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("tr"));
}

/** True when this text can be played: a generated file exists, or the device has a Turkish voice. */
export function canSpeakTurkish(text?: string): boolean {
  return (text !== undefined && !!generatedSrc(text, "tr")) || !!turkishVoice();
}

/**
 * Plays a generated or recorded file at the chosen speed. If it can't be played (a recording
 * offline, a missing file), `onFail` tries the next option instead of staying silent.
 */
function playFile(src: string, onEnd?: () => void, onFail?: () => void) {
  const audio = new Audio(src);
  audio.playbackRate = Math.max(0.75, Math.min(1.15, rate() / 0.9));
  current = audio;
  const finish = (next?: () => void) => {
    if (current !== audio) return; // stopped or replaced meanwhile, or already finished
    current = null;
    next?.();
  };
  audio.onended = () => finish(onEnd);
  audio.onerror = () => finish(onFail ?? onEnd); // also when the connection breaks halfway
  audio.play().catch(() => finish(onFail ?? onEnd));
}

/** Reads with a voice of the device. `onEnd` also runs when the voice fails, so no button stays on "Stop". */
function speakWithDevice(text: string, lang: string, voice: SpeechSynthesisVoice | undefined, speed: number, onEnd?: () => void) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  if (voice) utterance.voice = voice;
  utterance.rate = speed;
  const finish = () => {
    if (currentUtterance !== utterance) return; // stopped or replaced meanwhile
    currentUtterance = null;
    onEnd?.();
  };
  utterance.onend = finish;
  utterance.onerror = finish;
  currentUtterance = utterance;
  speechSynthesis.speak(utterance);
}

/**
 * iPhones only let a page speak by itself (after a translation arrives) if it has spoken during a tap before.
 * Call it in the tap that starts the microphone.
 */
export function allowSpeech() {
  if (typeof speechSynthesis === "undefined" || speechSynthesis.speaking) return;
  const nothing = new SpeechSynthesisUtterance("");
  nothing.volume = 0;
  speechSynthesis.speak(nothing);
}

/** Stops whatever is playing. The `onEnd` of what was playing is not called: whoever stops it knows. */
export function stopSpeaking() {
  const audio = current;
  current = null;
  currentUtterance = null;
  audio?.pause();
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
}

/** Reads Turkish aloud (reply buttons, the Turkish course). Returns false when nothing can be played. */
export function speakTurkish(text: string, onEnd?: () => void): boolean {
  stopSpeaking();
  void audioReady();

  const deviceVoice = () => {
    if (typeof speechSynthesis === "undefined") return onEnd?.();
    const voice = turkishVoice();
    speakWithDevice(text, voice?.lang ?? "tr-TR", voice, rate() + 0.1, onEnd);
  };

  const src = generatedSrc(text, "tr");
  if (src) {
    playFile(src, onEnd, deviceVoice);
    return true;
  }
  if (typeof speechSynthesis === "undefined") return false;
  deviceVoice();
  return true;
}

/** Returns false when nothing can be played on this device. */
export function speakAlbanian(text: string, audioSrc?: string, onEnd?: () => void): boolean {
  stopSpeaking();
  void audioReady();

  // Recording first, then the generated file; each falls through to the next if it can't play.
  const files = [...new Set([audioSrc, generatedSrc(text)].filter((s): s is string => !!s))];
  const voice = albanianVoice();
  if (!files.length && !voice) return false;

  const deviceVoice = () => {
    if (!voice) return onEnd?.();
    speakWithDevice(text, voice.lang, voice, rate(), onEnd);
  };
  const playFrom = (i: number): void => (i < files.length ? playFile(files[i], onEnd, () => playFrom(i + 1)) : deviceVoice());
  playFrom(0);
  return true;
}
