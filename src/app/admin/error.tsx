"use client";

import { useTransition } from "react";
import { unstable_isUnrecognizedActionError } from "next/navigation";
import { RotateCw } from "lucide-react";

/** An admin page that failed to load. The menu stays usable. */
export default function AdminError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const [trying, startTransition] = useTransition();
  // Left open since before the last deploy: only a real reload fetches the new version.
  const outdated = unstable_isUnrecognizedActionError(error);
  return (
    <div role="alert" className="rounded-2xl bg-surface p-8 text-center shadow-card ring-1 ring-hairline">
      <h1 className="text-[22px] font-bold">{outdated ? "The site was updated" : "This page couldn't load"}</h1>
      <p className="mt-1 text-[15px] text-muted">
        {outdated
          ? "Reload to get the new version. What you typed since the last save is lost."
          : "The database may be busy or unreachable. Try again; if it keeps failing, open “System check” in the menu."}
      </p>
      {error.digest && <p className="mt-1 text-[12px] text-muted">Error code: {error.digest}</p>}
      <button
        type="button"
        onClick={outdated ? () => window.location.reload() : () => startTransition(() => retry())} // `retry` loads the data again, `reset` wouldn't
        disabled={trying}
        aria-busy={trying || undefined}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-[15px] font-semibold text-on-accent hover:bg-accent-pressed"
      >
        <RotateCw aria-hidden="true" className={`h-4 w-4 ${trying ? "animate-spin motion-reduce:animate-none" : ""}`} />
        {outdated ? "Reload" : "Try again"}
      </button>
    </div>
  );
}
