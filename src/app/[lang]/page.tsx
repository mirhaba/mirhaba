import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BetaNote } from "@/components/feedback/beta";
import { BilingualInvite } from "@/components/feedback/bilingual-invite";
import { QuickTalk } from "@/components/quick-talk/quick-talk";
import { getQuickTalk } from "@/lib/content/queries";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { alternates: { canonical: `/${lang}`, languages: { tr: "/tr", sq: "/sq", "x-default": "/tr" } } };
}

// The app opens straight into Quick Talk: that's what someone at a door needs first.
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [t, content] = await Promise.all([getDictionary(lang), getQuickTalk()]);

  return (
    <div className="flex flex-col gap-8">
      <QuickTalk
        lang={lang}
        t={t.quickTalk}
        fixTexts={t.feedback.fix}
        closeLabel={t.common.close}
        content={content}
        note={<BetaNote lang={lang} t={t.beta} feature="quickTalk" />}
      />
      {/* Below the phrases on purpose: whoever is at a door needs those first. */}
      <BilingualInvite lang={lang} t={t.beta} />
    </div>
  );
}
