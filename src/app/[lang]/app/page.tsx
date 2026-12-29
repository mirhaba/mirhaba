import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { hasLocale, intlLocale, KOSOVO_TIME, type Locale } from "@/i18n/config";
import { getDictionary, type Messages } from "@/i18n/dictionaries";
import { Outage } from "@/lib/supabase/outage";
import { createClient } from "@/lib/supabase/server";
import { getEntitlement } from "@/lib/billing/entitlement";
import { getAdmin } from "@/lib/admin/auth";
import { syncRecentPendingPayments } from "@/lib/payments/service";
import { TERMS_VERSION } from "@/lib/consent";
import { checkLimit } from "@/lib/rate-limit";
import { REFERRAL_COOKIE } from "@/lib/referral";
import { freeWordIds } from "@/lib/content/model";
import { albanianIn, formsOf } from "@/lib/content/model";
import type { AlbanianForm } from "@/lib/preferences-schema";
import { getQuickTalk, getTracks } from "@/lib/content/queries";
import { AccountSettings } from "./account-settings";
import { Dashboard, type DailyPhrase, type Tab } from "./dashboard";
import { PreferencesPanel } from "./preferences-panel";
import { ConsentForm } from "./consent-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/app">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.account.title, robots: { index: false, follow: false } };
}

export default async function AccountPage({ params, searchParams }: PageProps<"/[lang]/app">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <h1 className="sr-only">{t.account.title}</h1>
      {/* Reading the session happens per request, so only this part waits. */}
      <Suspense fallback={<AccountSkeleton />}>
        <Account lang={lang} t={t} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Account({ lang, t, searchParams }: { lang: Locale; t: Messages; searchParams: PageProps<"/[lang]/app">["searchParams"] }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/${lang}/login?next=/${lang}/app`); // the proxy already guards; this is defence in depth

  // A payment the buyer didn't come back from (closed the tab, webhook missed): confirm it now, so the
  // Premium status below is current. No request is made when there is nothing pending.
  if (await checkLimit("paymentCheckUser", auth.user.id)) await syncRecentPendingPayments(auth.user.id).catch(() => {});

  const [{ data: profile, error: unknown }, { data: agreed }, entitlement, { data: isModerator }, admin, query, quickTalk, tracks, { data: giftComing }] = await Promise.all([
    supabase.from("profiles").select("ui_lang, marketing_opt_in, age_confirmed_at").eq("id", auth.user.id).maybeSingle(),
    supabase.from("consents").select("version").eq("user_id", auth.user.id).eq("type", "terms").order("at", { ascending: false }).limit(1).maybeSingle(),
    getEntitlement(),
    supabase.rpc("is_moderator"),
    getAdmin(),
    searchParams,
    getQuickTalk().catch(() => null),
    getTracks(),
    supabase.rpc("my_premium_is_coming"), // no answer = no promise
  ]);

  if (unknown) throw new Outage(unknown.message); // not known isn't "hasn't accepted the terms yet"
  if (!profile?.age_confirmed_at) return <ConsentForm lang={lang} t={t.consent} />;
  // The terms changed since they agreed. (Nothing found = the question itself failed: don't bother them then.)
  if (agreed && agreed.version !== TERMS_VERSION) {
    return <ConsentForm lang={lang} t={t.consent} again={{ marketing: profile.marketing_opt_in }} />;
  }

  const activeUntil = entitlement.activeUntil
    ? new Intl.DateTimeFormat(intlLocale[lang], { dateStyle: "long", timeZone: KOSOVO_TIME }).format(new Date(entitlement.activeUntil))
    : null;

  const tab: Tab = query.password === "1" ? "account" : query.tab === "preferences" || query.tab === "account" ? query.tab : "overview";

  return (
    <Dashboard
      lang={lang}
      t={t.dashboard}
      nav={t.nav}
      initialTab={tab}
      userId={auth.user.id}
      email={auth.user.email ?? ""}
      premium={!!activeUntil}
      inviteWaiting={(await cookies()).has(REFERRAL_COOKIE)}
      gift={giftComing === true ? { title: t.gift.waitingTitle, body: t.gift.waitingBody } : null}
      notifications={{ title: t.notifications.title, unread: t.notifications.unread, unreadOne: t.notifications.unreadOne, subtitle: t.notifications.subtitle }}
      phrase={phraseOfTheDay(quickTalk)}
      wordIds={freeWordIds(tracks)}
      preferences={
        <PreferencesPanel
          lang={lang}
          t={t.prefs}
          languageLabel={t.account.language}
          tourLabel={t.dashboard.tour}
          tourHint={t.dashboard.tourHint}
          saveError={t.account.saveError}
        />
      }
      account={
        <AccountSettings
          lang={lang}
          t={t.account}
          email={auth.user.email ?? ""}
          marketing={profile.marketing_opt_in}
          activeUntil={activeUntil}
          giftComing={giftComing === true ? t.gift.plan : null}
          moderationLink={isModerator && !admin ? { href: `/${lang}/app/moderation`, label: t.moderation.open, hint: t.moderation.openHint } : null}
          adminLink={admin ? { href: "/admin", label: t.account.adminOpen, hint: t.account.adminOpenHint } : null}
          // Set when a password is chosen at sign-up or on this page (Supabase doesn't say whether one exists).
          hasPassword={auth.user.user_metadata?.password_set === true}
          openPassword={query.password === "1"}
          passwordLabels={{ show: t.auth.showPassword, hide: t.auth.hidePassword }}
        />
      }
    />
  );
}

/** One Quick Talk phrase per calendar day (UTC), the same for everyone. Fill-in phrases use their first option. */
function phraseOfTheDay(content: Awaited<ReturnType<typeof getQuickTalk>> | null): DailyPhrase | null {
  const phrases = content?.categories.flatMap((c) => c.phrases) ?? [];
  if (!phrases.length) return null;
  const day = Math.floor(Date.now() / 86_400_000);
  const p = phrases[(day * 7919) % phrases.length];
  const option = p.slot?.[0];
  const said = (form: AlbanianForm) =>
    formsOf(p).includes(form) ? albanianIn(p, form).replace("{slot}", option ? albanianIn(option, form) : "…") : undefined;
  return {
    tr: p.tr.replace("{slot}", option?.tr ?? "…"),
    sq: p.sq.replace("{slot}", option?.sq ?? "…"),
    sqKosovo: said("kosovan"),
    sqGheg: said("gheg"),
    audio: option ? undefined : p.audio,
    audioKosovo: option ? undefined : p.audioKosovo,
    audioGheg: option ? undefined : p.audioGheg,
  };
}

function AccountSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      {[2, 1, 1, 2].map((rows, i) => (
        <div key={i} className="space-y-2">
          <div className="skeleton h-3.5 w-24 rounded" />
          <div className="overflow-hidden rounded-2xl bg-surface ring-1 ring-hairline">
            {Array.from({ length: rows }, (_, r) => (
              <div key={r} className="flex items-center justify-between border-b border-hairline px-4 py-4 last:border-b-0">
                <div className="skeleton h-4 w-2/5 rounded" />
                <div className="skeleton h-4 w-16 rounded" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
