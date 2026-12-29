import { Gift } from "lucide-react";
import type { ReactNode } from "react";

/** "Premium is a gift for our first users": the same gold note everywhere it is promised. */
export function GiftNote({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl bg-brand-gold/20 px-4 py-3.5 text-left ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gold text-brand-ink">
        <Gift aria-hidden="true" className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-[15px] leading-snug font-semibold">{title}</p>
        <div className="mt-0.5 text-[14px] leading-snug text-body">{children}</div>
      </div>
    </div>
  );
}
