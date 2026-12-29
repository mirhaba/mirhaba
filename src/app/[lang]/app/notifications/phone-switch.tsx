"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import type { Messages } from "@/i18n/dictionaries";
import { OPEN_APP_EVENT } from "@/lib/install";
import { currentSubscription, pushSupport, showSample, subscribeDevice, type PushSupport } from "@/lib/push/client";
import { getNews, removeNews, saveNews } from "@/lib/reminders/actions";
import { Switch } from "@/components/ui/switch";
import { Toast } from "@/components/toast";

/** "Send them to this device too" (web push). Off until someone switches it on; the daily reminder is a separate choice. */
export function PhoneSwitch({ t, denied, unsupported }: { t: Messages["notifications"]; denied: string; unsupported: string }) {
  const [support, setSupport] = useState<PushSupport | "checking">("checking");
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let alive = true;
    const check = async () => {
      const found = pushSupport();
      setSupport(found);
      if (found !== "ok") return;
      const subscription = await currentSubscription();
      if (subscription && (await getNews(subscription.endpoint)) && alive) setOn(true);
    };
    void check().catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const toggle = async (next: boolean) => {
    setBusy(true);
    try {
      if (next) {
        const result = await subscribeDevice((subscription) => saveNews({ subscription }));
        if (result !== "ok") return setToast(result === "denied" ? denied : t.failed);
        setOn(true);
        setToast(t.phoneOn);
        await showSample(t.phoneOn);
      } else {
        const subscription = await currentSubscription();
        if (subscription) {
          const result = await removeNews(subscription.endpoint);
          if (!result.ok) return setToast(t.failed);
          // The daily reminder still comes to this device: it keeps its address.
          if (!result.inUse) await subscription.unsubscribe().catch(() => {});
        }
        setOn(false);
        setToast(t.phoneOff);
      }
    } catch {
      setToast(t.failed);
    } finally {
      setBusy(false);
    }
  };

  const hint = support === "ios" ? t.phoneIos : support === "unsupported" ? unsupported : support === "unconfigured" ? t.phoneNotConfigured : t.phoneHint;

  return (
    <div className="rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
      <label className={`flex min-h-14 items-center justify-between gap-4 px-4 py-3.5 ${support === "ok" ? "cursor-pointer" : ""}`}>
        <span className="flex items-start gap-3">
          <BellRing aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${on ? "text-accent-text" : "text-muted"}`} />
          <span>
            <span className="block text-[17px]">{t.phoneLabel}</span>
            <span className="block text-[13px] text-muted">{hint}</span>
          </span>
        </span>
        <Switch label={t.phoneLabel} checked={on} disabled={support !== "ok" || busy} onChange={(v) => void toggle(v)} />
      </label>
      {support === "ios" && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(OPEN_APP_EVENT))}
          className="-mt-2 mb-1.5 ml-12 inline-flex min-h-11 items-center text-[15px] font-semibold text-accent-text"
        >
          {t.phoneIosHow}
        </button>
      )}
      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
