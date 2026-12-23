import { KOSOVO_TIME as timeZone } from "@/i18n/config";

/** "22 Dec 2026, 14:05", or "—" when there is no date. */
export const dateTime = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone }) : "—";

/** "22 Dec 2026", or "—" when there is no date. */
export const dateOnly = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone }) : "—");
