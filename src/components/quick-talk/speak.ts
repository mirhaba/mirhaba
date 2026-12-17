"use client";

// Plays a phrase. Order: recorded native audio, then the generated file for that exact text
// (public/audio/tts, made by `npm run audio:generate`), then the device's own Albanian voice.
// Most phones have no Albanian voice, so callers must still handle `false` (show the text instead).

import { audioFile, audioKey, TTS_INDEX } from "@/lib/audio-key";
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
function generatedSrc(text: string): string | undefined {
  if (!generated) return undefined;
  const key = audioKey(text);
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

export function canSpeakTurkish(): boolean {
  if (typeof speechSynthesis === "undefined") return false;
  return speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith("tr"));
}

export function stopSpeaking() {
  current?.pause();
  current = null;
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
}

/** Reads a reply aloud in Turkish so the user hears the answer. Silent if no Turkish voice. */
export function speakTurkish(text: string) {
  if (typeof speechSynthesis === "undefined") return;
  stopSpeaking();
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("tr"));
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang ?? "tr-TR";
  if (voice) utterance.voice = voice;
  utterance.rate = rate() + 0.1;
  speechSynthesis.speak(utterance);
}

/** Returns false when nothing can be played on this device. */
export function speakAlbanian(text: string, audioSrc?: string, onEnd?: () => void): boolean {
  stopSpeaking();
  void audioReady();

  const src = audioSrc || generatedSrc(text);
  if (src) {
    const audio = new Audio(src);
    audio.playbackRate = Math.max(0.75, Math.min(1.15, rate() / 0.9));
    current = audio;
    audio.onended = () => onEnd?.();
    audio.play().catch(() => onEnd?.());
    return true;
  }

  const voice = albanianVoice();
  if (!voice) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = rate();
  utterance.onend = () => onEnd?.();
  speechSynthesis.speak(utterance);
  return true;
}
