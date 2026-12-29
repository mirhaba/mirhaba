import { Gift, Lightbulb, Megaphone, TriangleAlert, Wrench, type LucideIcon } from "lucide-react";
import type { Kind } from "@/lib/notifications/model";

const LOOK: Record<Kind, { Icon: LucideIcon; tone: string }> = {
  news: { Icon: Megaphone, tone: "bg-accent-soft text-accent-text" },
  gift: { Icon: Gift, tone: "bg-brand-gold text-brand-ink" },
  fix: { Icon: Wrench, tone: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300" },
  tip: { Icon: Lightbulb, tone: "bg-surface-2 text-foreground" },
  warning: { Icon: TriangleAlert, tone: "bg-amber-500/20 text-amber-800 dark:text-amber-300" },
};

export function KindIcon({ kind }: { kind: Kind }) {
  const { Icon, tone } = LOOK[kind] ?? LOOK.news;
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
      <Icon aria-hidden="true" className="h-5 w-5" />
    </span>
  );
}
