"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, CircleAlert, Loader2, Plus, Trash2, ArrowUp, ArrowDown, X } from "lucide-react";
import type { ActionResult } from "@/lib/admin/actions-kit";
import { callAction } from "@/lib/call-action";

type Action = (state: ActionResult, form: FormData) => Promise<ActionResult>;

/** Window event: a form on this page was sent (detail: which one). */
const SENT = "mirhaba-admin:sent";

const NO_ANSWER: ActionResult = {
  ok: false,
  message: "No answer from the server, so this may not be saved. Check your connection and try again. What you typed is still here.",
};

/**
 * A form posting to an admin server action. Shows "Saved" / the error right under the button.
 * After an error everything stays as typed. After saving, the fields show what is stored now, so
 * "add new" forms are empty again (drop-downs need `Select` from ui.tsx for that).
 * `confirm` asks first (for deletes). `extra` is a second button that sends `name=value` along.
 */
export function ActionForm({
  action,
  children,
  submitLabel = "Save",
  confirm,
  extra,
  danger = false,
  className = "",
  inline = false,
}: {
  action: Action;
  children?: ReactNode;
  submitLabel?: string;
  confirm?: string;
  extra?: { label: string; name: string; value: string };
  danger?: boolean;
  className?: string;
  /** Button and message on one line (for small row forms). */
  inline?: boolean;
}) {
  const [state, send, pending] = useActionState(
    (previous: ActionResult, form: FormData) => callAction(() => action(previous, form), NO_ANSWER),
    null,
  );
  // "Saved" is about what was sent: it goes away as soon as something is changed again.
  const [outdated, setOutdated] = useState<ActionResult>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();

  // …and when another form on the page is sent: "Premium until June" isn't true any more after ending it.
  useEffect(() => {
    const onSent = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) setOutdated(state);
    };
    window.addEventListener(SENT, onSent);
    return () => window.removeEventListener(SENT, onSent);
  }, [id, state]);

  useEffect(() => {
    // Not form.reset(): a field or button named "reset" would hide it.
    if (state?.ok && formRef.current) HTMLFormElement.prototype.reset.call(formRef.current);
  }, [state]);

  return (
    <form
      ref={formRef}
      action={send}
      onSubmit={(e) => {
        // Left to itself, React empties a form after its action, also when the answer is an error.
        e.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const form = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        window.dispatchEvent(new CustomEvent(SENT, { detail: id }));
        startTransition(() => send(form));
      }}
      onInput={() => setOutdated(state)}
      onClick={(e) => {
        // Adding, moving or removing a row is a change too.
        if ((e.target as Element).closest('button[type="button"]')) setOutdated(state);
      }}
      className={inline ? `flex flex-wrap items-center gap-2 ${className}` : `flex flex-col gap-4 ${className}`}
    >
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold disabled:opacity-60 ${danger ? quietButton : "bg-accent text-on-accent hover:bg-accent-pressed"}`}
        >
          {pending && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
        {extra && (
          <button
            type="submit"
            name={extra.name}
            value={extra.value}
            formNoValidate
            disabled={pending}
            className={`inline-flex h-10 items-center rounded-full px-4 text-[15px] font-semibold disabled:opacity-60 ${quietButton}`}
          >
            {extra.label}
          </button>
        )}
        {state && !pending && state !== outdated && (
          <p role={state.ok ? "status" : "alert"} className={`flex items-center gap-1.5 text-[14px] font-medium ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-accent-text"}`}>
            {state.ok ? <CheckCircle2 aria-hidden="true" className="h-4 w-4" /> : <CircleAlert aria-hidden="true" className="h-4 w-4" />}
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

const quietButton = "bg-surface-2 text-accent-text ring-1 ring-hairline hover:bg-accent-soft";

/**
 * A list kept in React state that starts again from the stored one after a save. Saving the new rows
 * gives them ids: sending the old rows once more would add them a second time.
 */
function useStoredList<T>(stored: T[]) {
  const [list, setList] = useState(stored);
  const key = JSON.stringify(stored);
  const [seenKey, setSeenKey] = useState(key);
  if (seenKey !== key) {
    setSeenKey(key);
    setList(stored);
  }
  const move = (i: number, by: number) =>
    setList((current) => {
      const next = [...current];
      const [item] = next.splice(i, 1);
      next.splice(Math.max(0, Math.min(next.length, i + by)), 0, item);
      return next;
    });
  const remove = (i: number) => setList((current) => current.filter((_, j) => j !== i));
  return { list, setList, move, remove };
}

export type Column = { key: string; label: string; placeholder?: string; width?: string; required?: boolean };

/**
 * Editable list of rows (fill-in options, lesson words, notes). Submitted as JSON in a hidden
 * input named `name`. Rows can be added, removed and moved.
 */
export function RowsEditor({
  name,
  columns,
  initial,
  addLabel = "Add row",
}: {
  name: string;
  columns: Column[];
  initial: Record<string, string>[];
  addLabel?: string;
}) {
  const { list: rows, setList: setRows, move, remove } = useStoredList(initial);
  const update = (i: number, key: string, value: string) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value } : row)));

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={JSON.stringify(rows)} />
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl ring-1 ring-hairline">
          {/* Every column stays wide enough to read; on phones the table scrolls sideways. */}
          <table className="w-full text-[14px]" style={{ minWidth: 96 + columns.length * 150 }}>
            <thead className="bg-surface-2 text-left text-[12px] text-muted">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="px-2 py-2 font-medium" style={c.width ? { width: c.width } : undefined}>
                    {c.label}
                  </th>
                ))}
                <th className="relative w-[96px] px-2 py-2">
                  <span className="sr-only">Move or remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-t border-hairline">
                  {columns.map((c) => (
                    <td key={c.key} className="px-1 py-1">
                      <input
                        aria-label={`${c.label}, row ${i + 1}`}
                        value={row[c.key] ?? ""}
                        placeholder={c.placeholder}
                        required={c.required}
                        onChange={(e) => update(i, c.key, e.target.value)}
                        className="h-9 w-full rounded-lg bg-surface-2 px-2 outline-none focus:ring-2 focus:ring-accent-text/40"
                      />
                    </td>
                  ))}
                  <td className="px-1 py-1">
                    <div className="flex justify-end gap-0.5">
                      <IconButton label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                        <ArrowUp className="h-4 w-4" />
                      </IconButton>
                      <IconButton label="Move down" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>
                        <ArrowDown className="h-4 w-4" />
                      </IconButton>
                      <IconButton label="Remove row" onClick={() => remove(i)}>
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <button
        type="button"
        onClick={() => setRows((r) => [...r, Object.fromEntries(columns.map((c) => [c.key, ""]))])}
        className="inline-flex h-9 w-fit items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold text-accent-text ring-1 ring-hairline hover:bg-accent-soft"
      >
        <Plus aria-hidden="true" className="h-4 w-4" />
        {addLabel}
      </button>
    </div>
  );
}

/**
 * Picks items from a fixed set and keeps their order (the reply buttons of a phrase). Submitted as one
 * hidden input per item, in the order shown.
 */
export function OrderedPicker({ name, options, initial, empty }: { name: string; options: { id: string; label: string; hint?: string }[]; initial: string[]; empty: string }) {
  const { list: picked, setList: setPicked, move, remove } = useStoredList(initial);
  const byId = new Map(options.map((o) => [o.id, o]));
  const rest = options.filter((o) => !picked.includes(o.id));

  return (
    <div className="flex flex-col gap-3">
      {picked.map((id) => (
        <input key={id} type="hidden" name={name} value={id} />
      ))}
      {picked.length ? (
        <ol className="overflow-hidden rounded-xl ring-1 ring-hairline">
          {picked.map((id, i) => {
            const label = byId.get(id)?.label ?? id;
            return (
              <li key={id} className="flex items-center gap-2 border-b border-hairline px-3 py-1.5 text-[15px] last:border-b-0">
                <span className="w-5 text-[13px] text-muted tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  {label} {byId.get(id)?.hint && <span className="text-muted">· {byId.get(id)?.hint}</span>}
                </span>
                <IconButton label={`Move up: ${label}`} onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowUp className="h-4 w-4" />
                </IconButton>
                <IconButton label={`Move down: ${label}`} onClick={() => move(i, 1)} disabled={i === picked.length - 1}>
                  <ArrowDown className="h-4 w-4" />
                </IconButton>
                <IconButton label={`Remove: ${label}`} onClick={() => remove(i)}>
                  <X className="h-4 w-4" />
                </IconButton>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-[14px] text-muted">{empty}</p>
      )}
      {rest.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {rest.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setPicked((p) => [...p, o.id])}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1 text-left text-[14px] font-medium hover:bg-hairline"
            >
              <Plus aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-text" />
              <span>
                {o.label} {o.hint && <span className="text-muted">· {o.hint}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-foreground disabled:opacity-30"
    >
      {children}
    </button>
  );
}
