"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import type { Messages } from "@/i18n/dictionaries";
import { Switch } from "@/components/ui/switch";
import { currentSubscription, pushSupport, showSample, subscribeDevice, type PushSupport } from "@/lib/push/client";
import { getReminder, removeReminder, saveReminder } from "@/lib/reminders/actions";

type T = Messages["prefs"];

/** 06:00 … 23:30 in half hours. */
const TIMES = Array.from({ length: 36 }, (_, i) => 360 + i * 30);
const DEFAULT_TIME = 19 * 60;

const hhmm = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/**
 * Daily reminder on this device (web push). Sent only on days without a lesson, at the chosen
 * local time. iPhones need the app on the Home Screen first; the hint says how.
 */
export function ReminderSettings({ t, onMessage }: { t: T; onMessage: (message: string) => void }) {
  const [support, setSupport] = useState<PushSupport | "checking">("checking");
  const [on, setOn] = useState(false);
  const [time, setTime] = useState(DEFAULT_TIME);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      const found = pushSupport();
      setSupport(found);
      if (found !== "ok") return;
      const sub = await currentSubscription();
      if (!sub) return;
      const saved = await getReminder(sub.endpoint).catch(() => null);
      if (alive && saved) {
        setOn(true);
        setTime(saved.remindAt);
      }
    };
    void check().catch(() => alive && setSupport("unsupported"));
    return () => {
      alive = false;
    };
  }, []);

  const save = async (remindAt: number, showPreview: boolean) => {
    const result = await subscribeDevice((subscription) =>
      saveReminder({ subscription, remindAt, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Belgrade" }),
    );
    if (result !== "ok") {
      onMessage(result === "denied" ? t.remindersDenied : t.remindersError);
      return false;
    }
    if (showPreview) {
      await showSample(t.remindersTest);
      onMessage(t.remindersOn);
    }
    return true;
  };

  const toggle = async (next: boolean) => {
    setBusy(true);
    try {
      if (next) {
        if (await save(time, true)) setOn(true);
      } else {
        const sub = await currentSubscription();
        if (sub) {
          const result = await removeReminder(sub.endpoint);
          if (!result.ok) throw new Error(result.error);
          // The news still come to this device: it keeps its address.
          if (!result.inUse) await sub.unsubscribe().catch(() => {});
        }
        setOn(false);
        onMessage(t.remindersOff);
      }
    } catch {
      onMessage(t.remindersError);
    } finally {
      setBusy(false);
    }
  };

  const hint =
    support === "ios"
      ? t.remindersIos
      : support === "unsupported"
        ? t.remindersUnsupported
        : support === "unconfigured"
          ? t.remindersNotConfigured
          : t.remindersHint;

  return (
    <>
      <label className={`flex min-h-14 items-center justify-between gap-4 px-4 py-3 ${support === "ok" ? "cursor-pointer" : ""}`}>
        <span className="flex items-start gap-3">
          <BellRing aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${on ? "wiggle text-accent-text" : "text-muted"}`} />
          <span>
            <span className="block text-[17px]">{t.remindersLabel}</span>
            <span className="block text-[13px] text-muted">{hint}</span>
          </span>
        </span>
        <Switch label={t.remindersLabel} checked={on} disabled={support !== "ok" || busy} onChange={(v) => void toggle(v)} />
      </label>
      {on && (
        <label className="fade-in flex min-h-14 items-center justify-between gap-4 px-4 py-3">
          <span className="text-[17px]">{t.remindersTime}</span>
          <select
            value={time}
            disabled={busy}
            onChange={async (e) => {
              const next = Number(e.target.value);
              const before = time;
              setTime(next);
              setBusy(true);
              try {
                if (await save(next, false)) onMessage(t.saved);
                else setTime(before);
              } catch {
                setTime(before); // never show a time that wasn't saved
                onMessage(t.remindersError);
              } finally {
                setBusy(false);
              }
            }}
            className="h-10 rounded-xl bg-surface-2 px-3 text-[17px] font-semibold tabular-nums outline-none focus:ring-2 focus:ring-accent-text"
          >
            {TIMES.map((m) => (
              <option key={m} value={m}>
                {hhmm(m)}
              </option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}
