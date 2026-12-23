"use client";

import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { recognitionCtor, SPEECH_LANG, type Recognition } from "@/lib/speech/recognition";

/**
 * Microphone button: say "doctor" or "kira" instead of typing (phrase search), or dictate a text to
 * translate. Uses the browser's own speech recognition (hidden where there is none).
 */
export function VoiceSearchButton({
  lang,
  labels,
  onResult,
  onMessage,
}: {
  /** The language that will be spoken. */
  lang: Locale;
  labels: { voiceSearch: string; listening: string; voiceError: string; voiceDenied: string };
  onResult: (text: string) => void;
  onMessage: (text: string) => void;
}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognition | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSupported(!!recognitionCtor()), 0);
    return () => {
      clearTimeout(timer);
      rec.current?.abort();
    };
  }, []);

  if (!supported) return null;

  const start = () => {
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    if (listening) {
      rec.current?.abort();
      return;
    }
    const r = new Ctor();
    r.lang = SPEECH_LANG[lang];
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript?.trim();
      if (text) onResult(text);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") onMessage(labels.voiceDenied);
      else if (e.error !== "aborted") onMessage(labels.voiceError);
    };
    r.onend = () => setListening(false);
    rec.current = r;
    try {
      r.start();
      setListening(true);
      onMessage(labels.listening);
    } catch {
      onMessage(labels.voiceError);
    }
  };

  return (
    <button
      type="button"
      onClick={start}
      aria-label={labels.voiceSearch}
      aria-pressed={listening}
      className={`pressable relative flex h-10 w-10 items-center justify-center rounded-full ${
        listening ? "bg-accent text-on-accent" : "text-muted hover:text-foreground"
      }`}
    >
      {listening && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-accent/40 motion-reduce:animate-none" />}
      <Mic aria-hidden="true" className="relative h-[18px] w-[18px]" />
    </button>
  );
}
