// All dates are handled as local-time "YYYY-MM-DD" strings to avoid timezone
// drift from Date.toISOString() (which converts to UTC).

/** Format a Date as a local "YYYY-MM-DD" string. */
export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Today's local date as "YYYY-MM-DD". */
export function todayStr(): string {
  return toDateStr(new Date());
}

/** Parse a "YYYY-MM-DD" string into a local Date (midnight). */
export function parseDateStr(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Return a new "YYYY-MM-DD" string offset by `n` days (negative = past). */
export function addDays(s: string, n: number): string {
  const d = parseDateStr(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

/** Whole-day difference a - b (in days). Positive if a is after b. */
export function diffDays(a: string, b: string): number {
  const ms = parseDateStr(a).getTime() - parseDateStr(b).getTime();
  return Math.round(ms / 86_400_000);
}

/** Day-of-week for a date string: 0 = Sunday .. 6 = Saturday. */
export function weekday(s: string): number {
  return parseDateStr(s).getDay();
}

/** Monday ("YYYY-MM-DD") of the ISO week containing `s` (Monday-start weeks). */
export function weekStart(s: string): string {
  // getDay(): 0=Sun..6=Sat -> days since Monday = (day + 6) % 7
  const offset = (weekday(s) + 6) % 7;
  return addDays(s, -offset);
}

/** Stable key for the week containing `s` (its Monday date string). */
export function weekKey(s: string): string {
  return weekStart(s);
}

/** Number of week-buckets spanned from `a`'s week to `b`'s week inclusive. */
export function weeksBetween(a: string, b: string): number {
  return Math.floor(diffDays(weekStart(b), weekStart(a)) / 7) + 1;
}

/**
 * Inclusive list of date strings from `start` to `end`.
 * If start > end the result is empty.
 */
export function dateRange(start: string, end: string): string[] {
  const out: string[] = [];
  let cur = start;
  let guard = 0;
  while (diffDays(end, cur) >= 0 && guard < 100_000) {
    out.push(cur);
    cur = addDays(cur, 1);
    guard++;
  }
  return out;
}

/** The last `n` days ending at `end` (inclusive), oldest first. */
export function lastNDays(end: string, n: number): string[] {
  return dateRange(addDays(end, -(n - 1)), end);
}

const MONTHS_ID = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

/** Human-friendly Indonesian label, e.g. "25 Jun 2026". */
export function formatDate(s: string): string {
  const d = parseDateStr(s);
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}
