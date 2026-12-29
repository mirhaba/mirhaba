"use client";

import { useState } from "react";
import Link from "next/link";
import { ActionForm } from "../_ui/form";
import { Select } from "../_ui/ui";
import { grantPremium } from "./actions";

export type WaitingPerson = { id: string; email: string; joined: string };

/**
 * One button per person. Who just got Premium stays in the list (switched off) until the page is opened again: otherwise
 * the row would take the answer with it, also "but the email was not sent".
 */
export function WaitingList({ people }: { people: WaitingPerson[] }) {
  const [seen, setSeen] = useState(people);
  const added = people.filter((p) => !seen.some((s) => s.id === p.id));
  if (added.length) setSeen([...seen, ...added]);
  const waiting = new Set(people.map((p) => p.id));

  if (!seen.length) return null;
  return (
    <ul className="divide-y divide-hairline">
      {seen.map((u) => (
        <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <span className="min-w-0">
            <Link href={`/admin/users/${u.id}`} className="block font-semibold [overflow-wrap:anywhere] hover:text-accent-text">
              {u.email}
            </Link>
            <span className="block text-[13px] text-muted">Joined {u.joined}</span>
          </span>
          <fieldset disabled={!waiting.has(u.id)}>
            <ActionForm action={grantPremium} submitLabel="Give Premium" inline>
              <input type="hidden" name="user_id" value={u.id} />
              <input type="hidden" name="plan" value="monthly" />
              <input type="hidden" name="length" value="days" />
              <input type="hidden" name="early_gift" value="on" />
              <Select name="days" defaultValue="30" aria-label={`How long, for ${u.email}`} className="h-10 rounded-xl bg-surface-2 px-3 text-[15px] disabled:opacity-60">
                <option value="30">30 days</option>
                <option value="90">90 days</option>
                <option value="180">180 days</option>
                <option value="365">1 year</option>
              </Select>
            </ActionForm>
          </fieldset>
        </li>
      ))}
    </ul>
  );
}
