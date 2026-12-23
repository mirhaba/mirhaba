import { Loader2 } from "lucide-react";
import type { ComponentPropsWithRef } from "react";

type Variant = "primary" | "secondary" | "plain";

const styles: Record<Variant, string> = {
  // The one filled accent button per screen: the main action.
  primary: "bg-accent text-on-accent hover:bg-accent-pressed disabled:bg-accent/50",
  // Quiet surface button for alternatives.
  // Dark mode: --surface equals the glass panels (cookie banner, sheets), so the button would vanish into them.
  secondary:
    "bg-surface text-foreground shadow-card ring-1 ring-hairline hover:bg-surface-2 disabled:opacity-50 dark:bg-surface-2 dark:ring-foreground/15 dark:hover:brightness-110",
  // Text-only, for low-priority actions.
  plain: "text-accent-text hover:bg-accent-soft disabled:opacity-50",
};

export function Button({
  variant = "primary",
  loading = false,
  className = "",
  children,
  disabled,
  ...props
}: ComponentPropsWithRef<"button"> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      // min-h: a label too long for a small phone gets a second line instead of spilling out of the button.
      className={`pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-2 text-[17px] leading-tight font-semibold disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    >
      {loading && <Loader2 aria-hidden="true" className="h-[18px] w-[18px] animate-spin motion-reduce:animate-none" />}
      {children}
    </button>
  );
}
