import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, MessagesSquare } from "lucide-react";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Messages } from "@/i18n/dictionaries";
import { getQuickTalk } from "@/lib/content/queries";
import { FREE_TEXT_TRANSLATIONS_PER_DAY, MAX_TRANSLATION_CHARS } from "@/lib/plans";
import { getUser } from "@/lib/supabase/server";
import { BetaNote } from "@/components/feedback/beta";
import { Translator } from "./translator";

export async function generateMetadata({ params }: PageProps<"/[lang]/translate">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.translate.title,
    description: t.translate.subtitle,
    alternates: { canonical: `/${lang}/translate`, languages: { tr: "/tr/translate", sq: "/sq/translate", "x-default": "/tr/translate" } },
  };
}

export default async function TranslatePage({ params }: PageProps<"/[lang]/translate">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[34px] leading-tight font-bold">{t.translate.title}</h1>
        <p className="mt-1 mb-3 text-[15px] text-muted">{t.translate.subtitle}</p>
        <BetaNote lang={lang} t={t.beta} feature="translate" />
      </div>
      <Link
        href={`/${lang}/translate/live`}
        className="pressable flex items-center gap-3 rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-hairline hover:ring-accent-text/40"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
          <MessagesSquare aria-hidden="true" className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-semibold">{t.live.title}</span>
          <span className="block text-[14px] leading-snug text-muted">{t.live.ctaHint}</span>
        </span>
        <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted/60" />
      </Link>
      {/* Only the signed-in check waits for the request; the heading above is static. */}
      <Suspense fallback={<TranslatorSkeleton />}>
        <TranslatorWithSession lang={lang} t={t} />
      </Suspense>
      <p className="text-[13px] text-muted">{t.translate.disclaimer}</p>
    </div>
  );
}

async function TranslatorWithSession({ lang, t }: { lang: Locale; t: Messages }) {
  const [user, content] = await Promise.all([getUser(), getQuickTalk()]);
  return (
    <Translator
      lang={lang}
      t={t.translate}
      signedIn={!!user}
      voiceTexts={{
        voiceSearch: t.translate.dictate,
        listening: t.quickTalk.listening,
        voiceError: t.quickTalk.voiceError,
        voiceDenied: t.quickTalk.voiceDenied,
      }}
      showTexts={{
        fullScreen: t.quickTalk.fullScreen,
        fullScreenHint: t.quickTalk.fullScreenHint,
        rotateHint: t.quickTalk.rotateHint,
        phrasesFull: t.quickTalk.phrasesFull,
        saveError: t.quickTalk.saveError,
      }}
      quick={{ content, t: t.quickTalk, fixTexts: t.feedback.fix, closeLabel: t.common.close }}
      freeLimit={FREE_TEXT_TRANSLATIONS_PER_DAY}
      maxChars={MAX_TRANSLATION_CHARS}
    />
  );
}

function TranslatorSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <div className="skeleton h-11 rounded-xl" />
      <div className="skeleton h-11 w-1/2 rounded-xl" />
      <div className="space-y-1.5">
        <div className="skeleton h-3.5 w-24 rounded" />
        <div className="skeleton h-36 rounded-2xl" />
      </div>
      <div className="skeleton h-12 rounded-full" />
    </div>
  );
}
