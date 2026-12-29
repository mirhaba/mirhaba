"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { counted } from "@/lib/format";
import { useUnread } from "@/lib/notifications/unread";

type T = Pick<Messages["notifications"], "title" | "unread" | "unreadOne">;

/** The bell in the header, for signed-in people. On very narrow screens there is no room: the account icon gets a dot. */
export function NotificationBell({ lang, t }: { lang: Locale; t: T }) {
  const unread = useUnread();
  if (unread === null) return null;
  return (
    <Link
      href={`/${lang}/app/notifications`}
      prefetch={false}
      aria-label={unread ? `${t.title}: ${counted(t, "unread", unread)}` : t.title}
      className="fade-in pressable relative hidden h-11 w-10 items-center justify-center rounded-full text-muted hover:text-foreground roomy:flex"
    >
      <Bell key={unread} aria-hidden="true" className={`h-6 w-6 ${unread ? "bell-rings text-foreground" : ""}`} strokeWidth={1.75} />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="pop-in absolute top-1 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] leading-none font-bold text-on-accent ring-2 ring-background tabular-nums"
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}

/** Where the bell has no room. The dashboard behind the icon says it in words. */
export function AccountDot() {
  const unread = useUnread();
  if (!unread) return null;
  return <span aria-hidden="true" className="pop-in absolute top-2 right-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-background roomy:hidden" />;
}
