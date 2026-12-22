import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BilingualInvite } from "@/components/feedback/bilingual-invite";
import { FeedbackForm } from "@/components/feedback/feedback-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/feedback">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).feedback;
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: { canonical: `/${lang}/feedback`, languages: { tr: "/tr/feedback", sq: "/sq/feedback", "x-default": "/tr/feedback" } },
  };
}

/** What "beta" means, a call for people who speak both languages, and the form. Opened by every Beta label. */
export default async function FeedbackPage({ params }: PageProps<"/[lang]/feedback">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { beta, feedback: t, nav } = await getDictionary(lang);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-[34px] leading-tight font-bold">{t.title}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-muted">{t.subtitle}</p>
      </div>
      <BilingualInvite lang={lang} t={beta} showLink={false} />
      <FeedbackForm
        lang={lang}
        t={t}
        featureNames={{ quickTalk: nav.quickTalk, translate: nav.translate, learn: nav.learn, dictionary: nav.dictionary }}
        sentence={beta.sentence}
      />
    </div>
  );
}
