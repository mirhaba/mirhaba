import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BetaNote } from "@/components/feedback/beta";
import { LearnHome, LearnTitle } from "./learn-home";
import { freeWordIds } from "@/lib/content/model";
import { getTracks } from "@/lib/content/queries";

export async function generateMetadata({ params }: PageProps<"/[lang]/learn">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).learn;
  return {
    title: t.title,
    description: t.metaDescription,
    alternates: { canonical: `/${lang}/learn`, languages: { tr: "/tr/learn", sq: "/sq/learn", "x-default": "/tr/learn" } },
  };
}

export default async function LearnPage({ params }: PageProps<"/[lang]/learn">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { learn: t, beta, house } = await getDictionary(lang);
  const tracks = await getTracks();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <LearnTitle t={t} />
        <BetaNote lang={lang} t={beta} feature="learn" />
      </div>
      {/* The list needs titles only; lesson words stay on the lesson pages. */}
      <LearnHome
        lang={lang}
        t={t}
        tracks={tracks.map((tr) => ({ ...tr, units: tr.units.map((u) => ({ ...u, lessons: u.lessons.map((l) => ({ ...l, items: [], guide: undefined })) })) }))}
        wordIds={freeWordIds(tracks)}
        house={house}
      />
      <p className="text-[13px] text-muted">{t.deviceNote}</p>
    </div>
  );
}
