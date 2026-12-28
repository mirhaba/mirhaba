"use client";

import type { Messages } from "@/i18n/dictionaries";
import type { AlbanianForm } from "@/lib/preferences";

export type AlbanianChoiceTexts = Pick<
  Messages["prefs"],
  | "albanianLabel"
  | "albanianHint"
  | "albanianStandard"
  | "albanianStandardHint"
  | "albanianGheg"
  | "albanianGhegHint"
  | "albanianKosovan"
  | "albanianKosovanHint"
>;

/** "Which Albanian do you want to see?": standard, Gheg or Prishtina. Used right after sign-up and in Preferences. */
export function AlbanianChoice({
  t,
  labelledBy,
  value,
  onChange,
  onCard = false,
}: {
  t: AlbanianChoiceTexts;
  /** Id of the visible question above it. */
  labelledBy: string;
  value: AlbanianForm;
  onChange: (form: AlbanianForm) => void;
  /** Sits inside a white card (Preferences), so the options need the darker surface. */
  onCard?: boolean;
}) {
  const options: { value: AlbanianForm; title: string; hint: string }[] = [
    { value: "standard", title: t.albanianStandard, hint: t.albanianStandardHint },
    { value: "gheg", title: t.albanianGheg, hint: t.albanianGhegHint },
    { value: "kosovan", title: t.albanianKosovan, hint: t.albanianKosovanHint },
  ];
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid gap-2 sm:grid-cols-3">
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => !selected && onChange(o.value)}
            className={`pressable flex flex-col items-start gap-0.5 rounded-2xl p-3 text-left ring-1 ${
              selected
                ? "bg-accent-soft ring-2 ring-accent-text"
                : onCard
                  ? "bg-surface-2 ring-transparent hover:ring-hairline"
                  : "bg-surface shadow-card ring-hairline"
            }`}
          >
            <span className="text-[15px] leading-tight font-semibold">{o.title}</span>
            <span className="text-[13px] leading-snug text-muted">{o.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
