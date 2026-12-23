"use client";

import { useEffect, useTransition } from "react";
import Link from "next/link";
import { unstable_isUnrecognizedActionError, useParams } from "next/navigation";
import { RotateCw, TriangleAlert } from "lucide-react";
import { StateView } from "@/components/state-view";
import { usePageTexts } from "@/components/page-texts";
import { feedbackPath } from "@/lib/feedback";

const RELOADED_AT = "mirhaba-outdated-reload";

/** At most one automatic reload per minute, so a reload that doesn't help can never loop. */
function mayReload(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED_AT) ?? 0) < 60_000) return false;
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
    return true;
  } catch {
    return false; // storage blocked: the button below still reloads
  }
}

/** `retry` loads the page's data again. (`reset` only draws the same page again: with a server error that never helps.) */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const params = useParams<{ lang?: string }>();
  const lang = params?.lang === "sq" ? "sq" : "tr";
  const t = usePageTexts();
  const [trying, startTransition] = useTransition();

  // A page left open since before the last deploy: its forms call server actions the new version
  // doesn't know. Only a real reload helps; rendering the same old page again fails the same way.
  const outdated = unstable_isUnrecognizedActionError(error);
  useEffect(() => {
    if (outdated && mayReload()) window.location.reload();
  }, [outdated]);

  return (
    <div role="alert">
      <StateView
        Icon={TriangleAlert}
        tone="error"
        title={t.error.title}
        body={t.error.body}
        action={
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={outdated ? () => window.location.reload() : () => startTransition(() => retry())}
              disabled={trying}
              aria-busy={trying || undefined}
              className="pressable inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-on-accent hover:bg-accent-pressed"
            >
              <RotateCw aria-hidden="true" className={`h-4 w-4 ${trying ? "animate-spin motion-reduce:animate-none" : ""}`} />
              {t.error.retry}
            </button>
            <Link href={feedbackPath(lang)} className="inline-flex min-h-11 items-center px-3 font-semibold text-accent-text">
              {t.contact}
            </Link>
          </div>
        }
      />
    </div>
  );
}
