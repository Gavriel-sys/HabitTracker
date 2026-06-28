import type { Habit } from "@/types/habit";
import {
  completionRate,
  currentStreak,
  currentWeeklyStreak,
  longestStreak,
  longestWeeklyStreak,
  weeklyCount,
} from "@/lib/streak";
import { addDays, todayStr, weekStart, weeksBetween } from "@/utils/date";

export type HabitProgress = {
  /** Current streak, in `streakUnit`. */
  streak: number;
  streakUnit: "hari" | "minggu";
  /** Longest streak ever, in `streakUnit`. */
  longest: number;
  /** Completion fraction (0..1) over the trailing window. */
  rate: number;
  /** Progress within the active period (today, or this week). */
  period: { done: number; target: number };
  /** True when this period's target is already met. */
  periodMet: boolean;
};

const WINDOW_DAYS = 30;

/**
 * Unified progress for a habit, dispatching on its frequency.
 * UI reads this instead of touching streak.ts directly.
 */
export function habitProgress(
  habit: Habit,
  dates: string[],
  today = todayStr(),
): HabitProgress {
  if (habit.frequency.type === "weekly") {
    const target = habit.frequency.timesPerWeek;
    const since = addDays(today, -(WINDOW_DAYS - 1));
    const weeks = weeksBetween(since, today);
    const doneInWindow = dates.filter((d) => d >= since && d <= today).length;
    const done = weeklyCount(dates, weekStart(today));
    return {
      streak: currentWeeklyStreak(dates, target, today),
      streakUnit: "minggu",
      longest: longestWeeklyStreak(dates, target),
      rate: Math.min(1, doneInWindow / Math.max(1, target * weeks)),
      period: { done, target },
      periodMet: done >= target,
    };
  }

  // daily
  const since = addDays(today, -(WINDOW_DAYS - 1));
  const doneToday = dates.includes(today) ? 1 : 0;
  return {
    streak: currentStreak(dates, today),
    streakUnit: "hari",
    longest: longestStreak(dates),
    rate: completionRate(dates, since, today),
    period: { done: doneToday, target: 1 },
    periodMet: doneToday === 1,
  };
}
