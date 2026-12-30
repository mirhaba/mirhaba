import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getDictionaryEntries, getQuickTalk, getTracks } from "@/lib/content/queries";
import { HOUSE_PATH, HOUSE_TRACK } from "@/lib/learn/course";
import approved from "@/lib/audio-approved.json";
import { audioKey } from "@/lib/audio-key";
import { gamePairs, ghegSentences, lessonsByRoom, mirrorSentences } from "@/lib/learn/house";
import { NanasHouse } from "./nanas-house";

export async function generateMetadata({ params }: PageProps<"/[lang]/learn/gheg">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).house;
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: { canonical: `/${lang}${HOUSE_PATH}`, languages: { tr: `/tr${HOUSE_PATH}`, sq: `/sq${HOUSE_PATH}`, "x-default": `/tr${HOUSE_PATH}` } },
  };
}

/** The Gheg dialect on a page of its own: a house whose rooms are lessons, a mirror and a game. */
export default async function GhegPage({ params }: PageProps<"/[lang]/learn/gheg">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [{ house: t, learn }, tracks, quickTalk, words] = await Promise.all([getDictionary(lang), getTracks(), getQuickTalk(), getDictionaryEntries()]);
  const rooms = lessonsByRoom(tracks.find((track) => track.slug === HOUSE_TRACK));

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      <div>
        <Link href={`/${lang}/learn`} className="pressable -ml-2 inline-flex h-11 w-fit items-center gap-1.5 rounded-full px-2 text-[15px] font-medium text-accent-text">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {learn.player.backToLessons}
        </Link>
        <h1 className="text-[34px] leading-tight font-bold">{t.title}</h1>
        <p className="mt-1 text-[15px] text-muted">{t.subtitle}</p>
      </div>
      <NanasHouse
        lang={lang}
        t={t}
        // The rules are read in the lessons; here only the words are shown.
        rooms={Object.fromEntries(Object.entries(rooms).map(([room, lessons]) => [room, lessons.map(({ slug, title, items }) => ({ slug, title, items: items.map(({ id, sq, tr }) => ({ id, sq, tr })) }))])) as typeof rooms}
        sentences={mirrorSentences(quickTalk)}
        pairs={gamePairs(words)}
        spoken={ghegSentences(quickTalk, (text) => audioKey(text) in approved)}
      />
    </div>
  );
}
