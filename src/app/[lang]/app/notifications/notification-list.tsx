"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BellOff, ExternalLink, X } from "lucide-react";
import type { Messages } from "@/i18n/dictionaries";
import { callAction } from "@/lib/call-action";
import { dismissNotification, markNotificationsRead } from "@/lib/notifications/actions";
import type { Kind } from "@/lib/notifications/model";
import { readUnread, setUnread } from "@/lib/notifications/unread";
import { KindIcon } from "@/components/notifications/kind-icon";
import { StateView } from "@/components/state-view";
import { Toast } from "@/components/toast";

export type Item = {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  link: { href: string; external: boolean } | null;
  at: string;
  unread: boolean;
};

/** Seeing the list is reading it. What was new keeps its "New" label until the page is opened again. */
export function NotificationList({ t, items }: { t: Messages["notifications"]; items: Item[] }) {
  const [removed, setRemoved] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const told = useRef(new Set<string>());
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ids = items.filter((item) => item.unread && !told.current.has(item.id)).map((item) => item.id);
    if (!ids.length) {
      setUnread(items.some((item) => item.unread) ? readUnread() : 0);
      return;
    }
    ids.forEach((id) => told.current.add(id));
    void callAction(() => markNotificationsRead(ids), { ok: false }).then((result) => {
      if (result.ok) setUnread(0);
      else ids.forEach((id) => told.current.delete(id)); // offline: the next visit does it
    });
  }, [items]);

  const shown = items.filter((item) => !removed.includes(item.id));

  const remove = async (id: string) => {
    setRemoved((now) => [...now, id]);
    list.current?.focus(); // the button is gone: keep the keyboard in the list
    const { ok } = await callAction(() => dismissNotification(id), { ok: false });
    if (ok) return;
    setRemoved((now) => now.filter((other) => other !== id));
    setToast(t.failed);
  };

  return (
    <>
      {shown.length === 0 ? (
        <StateView Icon={BellOff} headingLevel={2} title={t.emptyTitle} body={t.emptyBody} />
      ) : (
        <ul ref={list} tabIndex={-1} className="flex flex-col gap-3 outline-none">
          {shown.map((item, i) => (
            <li
              key={item.id}
              style={{ "--i": i } as React.CSSProperties}
              className={`fade-in relative flex gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ${item.unread ? "ring-accent-text/50" : "ring-hairline"}`}
            >
              <KindIcon kind={item.kind} />
              <div className="min-w-0 flex-1">
                <h2 className="pr-9 text-[16px] leading-snug font-semibold [overflow-wrap:anywhere]">
                  {item.title}{" "}
                  {item.unread && (
                    <span className="inline-flex -translate-y-px rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-on-accent">{t.new}</span>
                  )}
                </h2>
                {/* Plain text: what the admin wrote is never put in as HTML. */}
                <p className="mt-1 text-[15px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line text-body">{item.body}</p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4">
                  <p className="text-[13px] text-muted">{item.at}</p>
                  {item.link &&
                    (item.link.external ? (
                      <a
                        href={item.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-accent-text"
                      >
                        {t.open}
                        <span className="sr-only">: {item.title}</span>
                        <ExternalLink aria-hidden="true" className="h-4 w-4" />
                      </a>
                    ) : (
                      <Link href={item.link.href} className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-accent-text">
                        {t.open}
                        <span className="sr-only">: {item.title}</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void remove(item.id)}
                aria-label={`${t.remove}: ${item.title}`}
                className="pressable absolute top-1.5 right-1.5 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-foreground"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
