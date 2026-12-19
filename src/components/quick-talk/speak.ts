"use client";

// Plays a phrase. Order: recorded native audio, then the generated file for that exact text
// (public/audio/tts, made by `npm run audio:generate`), then the device's own voice.
// Most phones have no Albanian voice, so callers must still handle `false` (show the text instead).
// Turkish works the same way, minus recorded audio: generated file first, then the device voice.

import { audioFile, audioKey, TTS_INDEX, type AudioLang } from "@/lib/audio-key";
import { readPreferences, SPEECH_RATE } from "@/lib/preferences";

let current: HTMLAudioElement | null = null;

// Keys of the generated files, loaded once (the service worker keeps it for offline use).
let generated: Set<string> | null = null;
let loading: Promise<void> | null = null;

/** Resolves once the list of generated audio is known (or failed to load). Re-check availability after it. */
export function audioReady(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  loading ??= fetch(TTS_INDEX)
    .then((r) => (r.ok ? r.json() : { keys: [] }))
    .then((index: { keys?: string[] }) => {
      generated = new Set(index.keys ?? []);
    })
    .catch(() => {
      generated = new Set();
      loading = null; // try again next time (e.g. offline before the first visit)
    });
  return loading;
}

// Start loading as soon as any screen that can play audio is opened.
void audioReady();

/** URL of the generated file for this text, if there is one. */
function generatedSrc(text: string, lang: AudioLang = "sq"): string | undefined {
  if (!generated) return undefined;
  const key = audioKey(text, lang);
  return generated.has(key) ? audioFile(key) : undefined;
}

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
  audio.onended = () => onEnd?.();
  audio.play().catch(() => {
    if (current !== audio) return; // stopped or replaced meanwhile
    current = null;
    (onFail ?? onEnd)?.();
  });
}

export function stopSpeaking() {
  current?.pause();
  current = null;
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
}

/** Reads Turkish aloud (reply buttons, the Turkish course). Returns false when nothing can be played. */
export function speakTurkish(text: string, onEnd?: () => void): boolean {
  stopSpeaking();
  void audioReady();

  const deviceVoice = () => {
    if (typeof speechSynthesis === "undefined") return onEnd?.();
    const voice = turkishVoice();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang ?? "tr-TR";
    if (voice) utterance.voice = voice;
    utterance.rate = rate() + 0.1;
    utterance.onend = () => onEnd?.();
    speechSynthesis.speak(utterance);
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
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = rate();
    utterance.onend = () => onEnd?.();
    speechSynthesis.speak(utterance);
  };
  const playFrom = (i: number): void => (i < files.length ? playFile(files[i], onEnd, () => playFrom(i + 1)) : deviceVoice());
  playFrom(0);
  return true;
}
