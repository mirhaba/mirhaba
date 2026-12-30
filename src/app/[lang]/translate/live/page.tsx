import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Messages } from "@/i18n/dictionaries";
import { getQuickTalk } from "@/lib/content/queries";
import { FREE_TEXT_TRANSLATIONS_PER_DAY, MAX_TRANSLATION_CHARS } from "@/lib/plans";
import { speechConfigured } from "@/lib/speech/transcribe";
import { getUser } from "@/lib/supabase/server";
import { Conversation } from "./conversation";

export async function generateMetadata({ params }: PageProps<"/[lang]/translate/live">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).live;
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: {
      canonical: `/${lang}/translate/live`,
      languages: { tr: "/tr/translate/live", sq: "/sq/translate/live", "x-default": "/tr/translate/live" },
    },
  };
}

export default async function LivePage({ params }: PageProps<"/[lang]/translate/live">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  // Both languages: the other person's half of the screen is written in theirs.
  const [t, other] = await Promise.all([getDictionary(lang), getDictionary(lang === "tr" ? "sq" : "tr")]);
  const sides = lang === "tr" ? { tr: t.live.mine, sq: other.live.mine } : { tr: other.live.mine, sq: t.live.mine };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div>
        <Link
          href={`/${lang}/translate`}
          className="pressable -ml-2 inline-flex h-11 w-fit items-center gap-1.5 rounded-full px-2 text-[15px] font-medium text-accent-text"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {t.live.back}
        </Link>
        <h1 className="text-[34px] leading-tight font-bold">{t.live.title}</h1>
        <p className="mt-1 text-[15px] text-muted">{t.live.subtitle}</p>
      </div>
      {/* Only the signed-in check waits for the request; the heading above is static. */}
      <Suspense fallback={<div aria-hidden="true" className="skeleton h-80 rounded-2xl" />}>
        <ConversationWithSession lang={lang} t={t} sides={sides} />
      </Suspense>
    </div>
  );
}

async function ConversationWithSession({ lang, t, sides }: { lang: Locale; t: Messages; sides: Record<Locale, Messages["live"]["mine"]> }) {
  const [user, content] = await Promise.all([getUser(), getQuickTalk()]);
  const { errors, left, leftOne, consentCta, limitCta, listen, stop, offline, signInTitle, signInBody, signIn } = t.translate;
  const { fullScreen, fullScreenHint, rotateHint } = t.quickTalk;
  return (
    <Conversation
      lang={lang}
      t={t.live}
      sides={sides}
      translate={{ errors, left, leftOne, consentCta, limitCta, listen, stop, offline, signInTitle, signInBody, signIn }}
      show={{ fullScreen, fullScreenHint, rotateHint }}
      content={content}
      signedIn={!!user}
      serverSpeech={speechConfigured()}
      freeLimit={FREE_TEXT_TRANSLATIONS_PER_DAY}
      maxChars={MAX_TRANSLATION_CHARS}
    />
  );
}
