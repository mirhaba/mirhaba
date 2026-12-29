import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { amount, fill } from "@/lib/format";
import { FREE_TEXT_TRANSLATIONS_PER_DAY, PLANS, YEARLY_SAVING_PERCENT } from "@/lib/plans";
import { Suspense, type ComponentProps } from "react";
import { GiftNote } from "@/components/gift-note";
import { getAdmin } from "@/lib/admin/auth";
import { getSiteSettings } from "@/lib/content/queries";
import { checkoutAvailability, paymentsConfig } from "@/lib/payments/config";
import { PremiumCard } from "./premium-card";

export async function generateMetadata({ params }: PageProps<"/[lang]/pricing">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).pricing;
  return {
    title: t.title,
    description: fill(t.metaDescription, { monthly: amount(PLANS[0].priceEur, lang), yearly: amount(PLANS[1].priceEur, lang) }),
    alternates: { canonical: `/${lang}/pricing`, languages: { tr: "/tr/pricing", sq: "/sq/pricing", "x-default": "/tr/pricing" } },
  };
}

export default async function PricingPage({ params }: PageProps<"/[lang]/pricing">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [{ pricing: t, gift }, { earlyPremium }] = await Promise.all([getDictionary(lang), getSiteSettings()]);
  const [monthly, yearly] = PLANS;
  const values = { freeTranslations: FREE_TEXT_TRANSLATIONS_PER_DAY };
  const cardProps = {
    t,
    lang,
    testModeText: (await getDictionary(lang)).checkout.testMode,
    monthly: amount(monthly.priceEur, lang),
    yearly: amount(yearly.priceEur, lang),
    yearlyPerMonth: amount(yearly.priceEur / 12, lang),
    savePercent: YEARLY_SAVING_PERCENT,
    accountHref: `/${lang}/app`,
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-[34px] leading-tight font-bold">{t.title}</h1>
        <p className="mt-1 text-[15px] text-muted">{t.subtitle}</p>
      </div>

      {earlyPremium && (
        <GiftNote title={gift.visitorTitle}>
          {gift.signUpBody}{" "}
          <Link href={`/${lang}/login?mode=signup`} className="font-semibold text-accent-text underline-offset-2 hover:underline">
            {gift.visitorCta}
          </Link>
        </GiftNote>
      )}

      <div className="fade-in grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col rounded-3xl bg-surface p-5 shadow-card ring-1 ring-hairline">
          <h2 className="text-[20px] font-bold">{t.free}</h2>
          <p className="mt-1 text-[15px] text-muted">{t.freeTagline}</p>
          <p className="mt-4 text-[34px] leading-none font-bold tabular-nums">0 €</p>
          <ul className="mt-4 flex-1 space-y-2">
            {t.rows.map((r) => (
              <li key={r.label} className="flex gap-2 text-[15px]">
                <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                {/* "Dictionary: Yes" reads oddly next to a check mark: just the feature then. */}
                <span>{r.free === t.yes ? r.label : `${r.label}: ${fill(r.free, values)}`}</span>
              </li>
            ))}
          </ul>
          <Link
            href={`/${lang}`}
            className="pressable mt-5 inline-flex h-12 items-center justify-center rounded-full bg-surface-2 px-5 text-[17px] font-semibold hover:bg-hairline"
          >
            {t.startFree}
          </Link>
        </div>

        {/* Whether checkout is open depends on the viewer (sandbox = admins only), so only the card waits. */}
        <Suspense fallback={<PremiumCard {...cardProps} checkout="off" />}>
          <PremiumCardWithCheckout {...cardProps} />
        </Suspense>
      </div>

      <p className="-mt-4 text-[13px] text-muted">{t.vat}</p>

      <section aria-labelledby="compare">
        <h2 id="compare" className="sr-only">
          {t.feature}
        </h2>
        {/* Narrow phones: fixed columns, and long words break at the soft hyphens in the texts ("drejtpër-drejtë"). */}
        <table className="w-full table-fixed overflow-hidden rounded-2xl bg-surface text-left shadow-card ring-1 ring-hairline [overflow-wrap:anywhere] sm:table-auto sm:[overflow-wrap:normal]">
          <thead>
            <tr className="border-b border-hairline text-[13px] text-muted">
              <th scope="col" className="w-[35%] py-3 pr-1 pl-3 font-medium sm:w-auto sm:px-4">
                {t.feature}
              </th>
              <th scope="col" className="w-[31%] px-1.5 py-3 font-medium sm:w-auto sm:px-2">
                {t.free}
              </th>
              <th scope="col" className="py-3 pr-2 pl-1.5 font-medium text-accent-text sm:px-4">
                {t.premium}
              </th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r.label} className="border-b border-hairline align-top last:border-b-0">
                <th scope="row" className="py-3 pr-1 pl-3 text-[14px] font-medium sm:px-4 sm:text-[15px]">
                  {r.label}
                </th>
                <td className="px-1.5 py-3 text-[13px] text-muted sm:px-2">{fill(r.free, values)}</td>
                <td className="py-3 pr-2 pl-1.5 text-[13px] font-medium sm:px-4">{fill(r.premium, values)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="cancel" className="rounded-2xl bg-surface-2 p-5">
        <h2 id="cancel" className="text-[20px] font-semibold">
          {t.cancelTitle}
        </h2>
        <ul className="mt-2 space-y-2">
          {t.cancel.map((c) => (
            <li key={c} className="flex gap-2 text-[15px] text-body">
              <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
              {c}
            </li>
          ))}
        </ul>
        <Link href={`/${lang}/legal/refunds`} className="mt-3 inline-flex min-h-11 items-center text-[15px] font-semibold text-accent-text">
          {t.refundLink}
        </Link>
      </section>
    </div>
  );
}

/** Card payments open to everyone with production credentials; with sandbox credentials on the live site, only to admins. */
async function PremiumCardWithCheckout(props: Omit<ComponentProps<typeof PremiumCard>, "checkout">) {
  const config = paymentsConfig();
  const needsViewer = config.configured && config.mode === "sandbox";
  const checkout = checkoutAvailability(needsViewer ? !!(await getAdmin().catch(() => null)) : false); // prices show even while accounts don't work
  return <PremiumCard {...props} checkout={checkout} />;
}
