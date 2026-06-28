import { addDays, diffDays, todayStr, weekStart } from "@/utils/date";

/**
 * Current consecutive-day streak ending today (or yesterday).
 * A streak stays "alive" if today is not yet done but yesterday was — so it
 * only breaks once a full day is missed.
 */
export function currentStreak(dates: string[], today = todayStr()): number {
  if (dates.length === 0) return 0;
  const set = new Set(dates);

  // Anchor: today if done, else yesterday (grace for the in-progress day).
  let cursor = set.has(today) ? today : addDays(today, -1);
  if (!set.has(cursor)) return 0;

  let count = 0;
  while (set.has(cursor)) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/** Longest run of consecutive completed days in the whole history. */
export function longestStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const sorted = [...new Set(dates)].sort();

  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (diffDays(sorted[i], sorted[i - 1]) === 1) {
      run++;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }
  return best;
}

/**
 * Fraction (0..1) of days completed between `since` and `today` inclusive.
 * Only counts days within that window.
 */
export function completionRate(
  dates: string[],
  since: string,
  today = todayStr(),
): number {
  const total = diffDays(today, since) + 1;
  if (total <= 0) return 0;
  const inWindow = [...new Set(dates)].filter(
    (d) => diffDays(d, since) >= 0 && diffDays(today, d) >= 0,
  ).length;
  return Math.min(1, inWindow / total);
}

// ---------------------------------------------------------------------------
// Weekly-frequency habits ("N times per week").
// Weeks are Monday-start; a week "counts" if its check-in count >= target.
// ---------------------------------------------------------------------------

/** Check-ins that fall in the week whose Monday is `weekStartStr`. */
export function weeklyCount(dates: string[], weekStartStr: string): number {
  const end = addDays(weekStartStr, 6);
  return dates.filter(
    (d) => diffDays(d, weekStartStr) >= 0 && diffDays(end, d) >= 0,
  ).length;
}

/**
 * Consecutive weeks (in weeks) meeting the target, ending at the current week.
 * The in-progress current week is a grace period: if it hasn't hit the target
 * yet, the streak is measured from last week instead of breaking.
 */
export function currentWeeklyStreak(
  dates: string[],
  timesPerWeek: number,
  today = todayStr(),
): number {
  if (dates.length === 0 || timesPerWeek <= 0) return 0;

  const thisWeek = weekStart(today);
  let cursor = thisWeek;
  let count = 0;

  // Current week only adds to the streak once the target is met (grace).
  if (weeklyCount(dates, thisWeek) >= timesPerWeek) {
    count++;
  }
  cursor = addDays(thisWeek, -7);

  while (weeklyCount(dates, cursor) >= timesPerWeek) {
    count++;
    cursor = addDays(cursor, -7);
  }
  return count;
}

/** Longest run of consecutive target-meeting weeks across all history. */
export function longestWeeklyStreak(
  dates: string[],
  timesPerWeek: number,
): number {
  if (dates.length === 0 || timesPerWeek <= 0) return 0;

  const weeks = [...new Set(dates.map(weekStart))].sort();
  let best = 0;
  let run = 0;
  let prevPass: string | null = null;

  for (const w of weeks) {
    if (weeklyCount(dates, w) < timesPerWeek) continue; // gap — week failed target
    if (prevPass !== null && diffDays(w, prevPass) === 7) {
      run++;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    prevPass = w;
  }
  return best;
}
