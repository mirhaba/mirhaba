"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { KindIcon } from "@/components/notifications/kind-icon";
import { BODY_MAX, TITLE_MAX, type Audience, type Kind, type State, type Texts } from "@/lib/notifications/model";
import { ActionForm } from "../_ui/form";
import { Card, Field, Grid, inputClass, Select, textareaClass } from "../_ui/ui";
import { saveNotification } from "./actions";

export type Reach = { audience: "premium" | "free"; lang: "tr" | "sq"; people: number; phones: number }[];
export type Values = Texts & {
  id?: string;
  state: State;
  kind: Kind;
  link: string;
  audience: Audience;
  email: string;
  lang: "" | "tr" | "sq";
  for_newcomers: boolean;
  push: boolean;
  /** Kosovo time, for the date field. */
  at: string;
};

const PAGES = [
  ["/", "Quick Talk"],
  ["/translate", "Translate"],
  ["/translate/live", "Live conversation"],
  ["/learn", "Lessons"],
  ["/argo", "Dictionary"],
  ["/app", "Their dashboard"],
  ["/pricing", "Prices"],
  ["/feedback", "Feedback form"],
  ["/help", "User guide"],
];

/** What is in the form right now, for the preview, the counters and the question before sending. */
type Now = Texts & Pick<Values, "kind" | "audience" | "lang" | "link"> & { when: string; push: boolean };

const firstWhen = (v: Values) => (v.state === "scheduled" ? "later" : v.id ? "draft" : "now");
const startOf = (v: Values): Now => ({ ...v, when: firstWhen(v) });

export function NotificationForm({ values, reach, pushReady }: { values: Values; reach: Reach; pushReady: boolean }) {
  const [now, setNow] = useState<Now>(() => startOf(values));
  const box = useRef<HTMLDivElement>(null);
  const sent = values.state === "sent";

  // The fields keep their own contents (that is how ActionForm works); this reads them after every change.
  const read = useCallback(() => {
    const form = box.current?.querySelector("form");
    if (!form) return;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "").replaceAll("\r\n", "\n");
    const audience = data.get("audience") as Audience | null;
    setNow((before) => ({
      title_tr: get("title_tr"),
      title_sq: get("title_sq"),
      body_tr: get("body_tr"),
      body_sq: get("body_sq"),
      kind: get("kind") as Kind,
      link: get("link"),
      audience: audience ?? before.audience,
      lang: audience === "person" ? "" : ((data.get("lang") as Now["lang"] | null) ?? before.lang),
      when: (data.get("when") as string | null) ?? before.when,
      push: data.get("push") === "on",
    }));
  }, []);
  // After saving, the fields show what is stored now; and "Language" is only there while it isn't for one person.
  useEffect(() => {
    const timer = setTimeout(read, 0);
    return () => clearTimeout(timer);
  }, [values, now.audience, read]);

  const groups = reach.filter((r) => (now.audience === "all" || r.audience === now.audience) && (!now.lang || r.lang === now.lang));
  const people = now.audience === "person" ? 1 : groups.reduce((sum, r) => sum + r.people, 0);
  const phones = groups.reduce((sum, r) => sum + r.phones, 0);
  const crowd = now.audience === "person" ? "this person" : `${people} ${people === 1 ? "person" : "people"}`;

  const submitLabel = sent ? "Save changes" : now.when === "now" ? "Send now" : now.when === "later" ? "Plan it" : "Save draft";

  return (
    <div ref={box} onInput={read} onReset={() => setTimeout(read, 0)} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>
        <ActionForm action={saveNotification} submitLabel={submitLabel} confirm={!sent && now.when === "now" ? `Send this to ${crowd} now?` : undefined}>
          {values.id && <input type="hidden" name="id" value={values.id} />}
          <Grid>
            <TextFields lang="tr" values={values} now={now} />
            <TextFields lang="sq" values={values} now={now} />
          </Grid>
          <Grid>
            <Field label="Icon">
              <Select name="kind" defaultValue={values.kind}>
                <option value="news">📣 News</option>
                <option value="gift">🎁 Gift, celebration</option>
                <option value="fix">🔧 Something is fixed</option>
                <option value="tip">💡 Tip</option>
                <option value="warning">⚠️ Important</option>
              </Select>
            </Field>
            <Field label="Button opens (optional)" hint="Pick a page, or paste any address from the site or an https:// link. Everyone gets the page in their own language.">
              <input name="link" list="notification-pages" defaultValue={values.link} placeholder="No button" maxLength={500} className={inputClass} />
              <datalist id="notification-pages">
                {PAGES.map(([path, label]) => (
                  <option key={path} value={path}>
                    {label}
                  </option>
                ))}
              </datalist>
            </Field>
          </Grid>

          {!sent && (
            <>
              <Grid cols={3}>
                <Field label="Who gets it">
                  <Select name="audience" defaultValue={values.audience}>
                    <option value="all">Everyone</option>
                    <option value="premium">Only Premium</option>
                    <option value="free">Without Premium</option>
                    <option value="person">One person…</option>
                  </Select>
                </Field>
                {now.audience === "person" ? (
                  <Field label="Their email address">
                    <input name="email" type="email" defaultValue={values.email} placeholder="name@example.com" className={inputClass} />
                  </Field>
                ) : (
                  <Field label="Language">
                    <Select name="lang" defaultValue={values.lang}>
                      <option value="">Both</option>
                      <option value="tr">Only Turkish</option>
                      <option value="sq">Only Albanian</option>
                    </Select>
                  </Field>
                )}
                <Field label="When">
                  <Select name="when" defaultValue={firstWhen(values)}>
                    <option value="now">Now</option>
                    <option value="later">Later…</option>
                    <option value="draft">Keep as a draft</option>
                  </Select>
                </Field>
              </Grid>
              {now.when === "later" && (
                <Field label="Day and time (Kosovo time)" className="max-w-xs">
                  <input name="at" type="datetime-local" defaultValue={values.at} className={inputClass} />
                </Field>
              )}
              <Check
                name="push"
                defaultChecked={values.push}
                label="Also show it on their phones"
                hint={
                  !pushReady
                    ? "Phone notifications aren't set up on the server yet (System check). It still appears in Mirhaba."
                    : now.audience === "person"
                      ? "If this person switched phone notifications on."
                      : `${phones} of these ${people} people switched phone notifications on. Everyone else sees it at the bell in Mirhaba.`
                }
              />
            </>
          )}
          {now.audience !== "person" && (
            <Check
              name="for_newcomers"
              defaultChecked={values.for_newcomers}
              label={now.audience === "premium" ? "Also give it to people who get Premium later" : "Also give it to people who join later"}
              hint="Good for a welcome message. Leave it off for news."
            />
          )}
        </ActionForm>
      </Card>

      <div className="flex flex-col gap-3 xl:sticky xl:top-6">
        <p className="text-[13px] font-medium text-muted">Preview</p>
        {(["tr", "sq"] as const)
          .filter((lang) => !now.lang || now.lang === lang)
          .map((lang) => (
            <div key={lang} lang={lang} className="flex gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
              <KindIcon kind={now.kind} />
              <div className="min-w-0 flex-1">
                <p className="text-[16px] leading-snug font-semibold [overflow-wrap:anywhere]">{now[`title_${lang}`] || "…"}</p>
                <p className="mt-1 text-[15px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line text-body">{now[`body_${lang}`] || "…"}</p>
                {now.link.trim() && <p className="mt-2 text-[15px] font-semibold text-accent-text">{lang === "tr" ? "Aç" : "Hape"} →</p>}
              </div>
            </div>
          ))}
        {!sent && <p className="text-[13px] text-muted">Goes to {crowd}.</p>}
      </div>
    </div>
  );
}

function TextFields({ lang, values, now }: { lang: "tr" | "sq"; values: Values; now: Now }) {
  const name = lang === "tr" ? "Turkish" : "Albanian";
  const left = (value: string, max: number) => `${value.length} of ${max}`;
  return (
    <div className="flex flex-col gap-4">
      <Field label={`${name} title`} hint={left(now[`title_${lang}`], TITLE_MAX)}>
        <input name={`title_${lang}`} lang={lang} defaultValue={values[`title_${lang}`]} maxLength={TITLE_MAX} className={inputClass} />
      </Field>
      <Field label={`${name} text`} hint={left(now[`body_${lang}`], BODY_MAX)}>
        <textarea name={`body_${lang}`} lang={lang} defaultValue={values[`body_${lang}`]} maxLength={BODY_MAX} rows={5} className={textareaClass} />
      </Field>
    </div>
  );
}

function Check({ name, label, hint, defaultChecked }: { name: string; label: string; hint: string; defaultChecked: boolean }) {
  return (
    <label className="flex w-fit cursor-pointer items-start gap-2.5">
      {/* The key: like Select, so a save shows what is stored. */}
      <input key={String(defaultChecked)} type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]" />
      <span>
        <span className="block text-[15px]">{label}</span>
        <span className="block text-[13px] text-muted">{hint}</span>
      </span>
    </label>
  );
}
