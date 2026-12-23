"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { speakAlbanian, speakTurkish, stopSpeaking } from "@/components/quick-talk/speak";
import { useCanPlayEach } from "@/components/quick-talk/use-can-play";
import { usePremium } from "@/lib/billing/use-premium";

/**
 * The word in Turkish, standard Albanian and as it is said in Kosovo. Premium members can listen to each
 * form; the buttons only appear where this phone can really say it (a generated file or a voice of its own).
 */
export function WordRows({
  rows,
  t,
  pricingHref,
}: {
  rows: { label: string; value: string; lang: Locale }[];
  t: Pick<Messages["dictionary"], "listen" | "stop" | "listenPremium">;
  pricingHref: string;
}) {
  const premium = usePremium();
  const canPlay = useCanPlayEach(rows);
  const [playing, setPlaying] = useState<number | null>(null);
  useEffect(
    () => () => {
      stopSpeaking();
      setPlaying(null);
    },
    [],
  );

  const play = (i: number) => {
    if (playing === i) {
      stopSpeaking();
      return setPlaying(null);
    }
    const { value, lang } = rows[i];
    const done = () => setPlaying((now) => (now === i ? null : now));
    setPlaying((lang === "sq" ? speakAlbanian(value, undefined, done) : speakTurkish(value, done)) ? i : null);
  };

  return (
    <div className="flex flex-col gap-1">
      <dl className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
        {rows.map((row, i) => (
          <div key={row.label} className="flex min-h-13 items-center justify-between gap-4 border-b border-hairline px-4 py-1.5 last:border-b-0">
            <dt className="shrink-0 text-[15px] text-muted">{row.label}</dt>
            <dd className="flex min-w-0 items-center gap-1 text-right text-[17px] font-semibold">
              <span lang={row.lang} className="min-w-0 break-words">
                {row.value}
              </span>
              {premium && canPlay[i] && (
                <button
                  type="button"
                  onClick={() => play(i)}
                  aria-label={`${playing === i ? t.stop : t.listen}: ${row.value}`}
                  className="fade-in pressable -mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-accent-text hover:bg-accent-soft"
                >
                  {playing === i ? <Square aria-hidden="true" className="h-4 w-4" fill="currentColor" /> : <Volume2 aria-hidden="true" className="h-5 w-5" />}
                </button>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {premium === false && canPlay.includes(true) && (
        <Link href={pricingHref} className="fade-in inline-flex min-h-11 w-fit items-center gap-1.5 px-1 text-[14px] text-muted hover:text-foreground">
          <Volume2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          {t.listenPremium}
        </Link>
      )}
    </div>
  );
}
