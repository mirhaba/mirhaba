"use client";

import { useEffect, useState } from "react";
import type { AudioLang } from "@/lib/audio-key";
import { audioReady, canSpeakAlbanian, canSpeakTurkish } from "./speak";

/** Runs `check` now and every time the answer may have changed: the file list and the device's voices both arrive late. */
function whenVoicesChange(check: () => void): () => void {
  let alive = true;
  const run = () => {
    if (alive) check();
  };
  const synth = typeof speechSynthesis === "undefined" ? null : speechSynthesis;
  const timer = setTimeout(run, 0);
  void audioReady().then(run);
  synth?.addEventListener?.("voiceschanged", run);
  return () => {
    alive = false;
    clearTimeout(timer);
    synth?.removeEventListener?.("voiceschanged", run);
  };
}

const canSay = (text: string, lang: AudioLang) => (lang === "sq" ? canSpeakAlbanian(text) : canSpeakTurkish(text));

/** The same question for several texts at once. Pass an array that stays the same between renders. */
export function useCanPlayEach(texts: { value: string; lang: AudioLang }[]): boolean[] {
  const [canPlay, setCanPlay] = useState<boolean[]>([]);
  useEffect(() => whenVoicesChange(() => setCanPlay(texts.map(({ value, lang }) => canSay(value, lang)))), [texts]);
  return canPlay;
}

/**
 * Can this device say the text (a recording, a generated file or a voice of its own)? The list of generated
 * files and the device's voices both arrive a moment after the page, so the answer can change once or twice.
 * `initial` is the answer until then: false hides a play button that may do nothing.
 */
export function useCanPlay(text: string, lang: AudioLang, { recorded = false, initial = false } = {}): boolean {
  const [canPlay, setCanPlay] = useState(initial);
  useEffect(() => whenVoicesChange(() => setCanPlay(recorded || canSay(text, lang))), [text, lang, recorded]);
  return canPlay;
}
