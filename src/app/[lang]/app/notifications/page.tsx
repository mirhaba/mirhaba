import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { hasLocale, intlLocale, KOSOVO_TIME, type Locale } from "@/i18n/config";
import { getDictionary, type Messages } from "@/i18n/dictionaries";
import { linkFor, textsIn, type Kind, type Texts } from "@/lib/notifications/model";
import { createClient } from "@/lib/supabase/server";
import { NotificationList, type Item } from "./notification-list";
import { PhoneSwitch } from "./phone-switch";

export async function generateMetadata({ params }: PageProps<"/[lang]/app/notifications">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.notifications.title, robots: { index: false, follow: false } };
}

export default async function NotificationsPage({ params }: PageProps<"/[lang]/app/notifications">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { notifications: t, prefs } = await getDictionary(lang);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div>
        <Link href={`/${lang}/app`} className="-ml-1 inline-flex min-h-11 items-center gap-1.5 px-1 text-[15px] font-semibold text-accent-text">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {t.back}
        </Link>
        <h1 className="text-[34px] leading-tight font-bold">{t.title}</h1>
        <p className="mt-1 text-[15px] text-muted">{t.subtitle}</p>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <List lang={lang} t={t} />
      </Suspense>
      <PhoneSwitch t={t} denied={prefs.remindersDenied} unsupported={prefs.remindersUnsupported} />
    </div>
  );
}

type Row = Texts & { id: string; kind: Kind; link: string | null; delivered_at: string; read_at: string | null };

async function List({ lang, t }: { lang: Locale; t: Messages["notifications"] }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/${lang}/login?next=/${lang}/app/notifications`); // the proxy already guards; this is defence in depth

  // First hand out what is due (opened from the phone before the bell asked), then read the list.
  const { error: late } = await supabase.rpc("receive_notifications");
  if (late) console.error("notifications: receive failed", late.message);
  const { data, error } = await supabase.rpc("my_notifications");
  if (error) throw error; // shows the route's error screen with a retry button

  const date = new Intl.DateTimeFormat(intlLocale[lang], { dateStyle: "medium", timeStyle: "short", timeZone: KOSOVO_TIME });
  const items = ((data ?? []) as Row[]).map(
    (n): Item => ({ id: n.id, kind: n.kind, ...textsIn(n, lang), link: linkFor(n.link, lang), at: date.format(new Date(n.delivered_at)), unread: !n.read_at }),
  );
  return <NotificationList t={t} items={items} />;
}

function ListSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3 rounded-2xl bg-surface p-4 ring-1 ring-hairline">
          <div className="skeleton h-11 w-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5">
            <div className="skeleton h-4 w-3/5 rounded" />
            <div className="skeleton h-3.5 w-full rounded" />
            <div className="skeleton h-3 w-24 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
