"use client";

import { useEffect } from "react";
import { useHabitStore } from "@/store/habit-store";
import {
  nextFireDelayMs,
  parseReminder,
  showHabitReminder,
} from "@/lib/reminders";
import { todayStr } from "@/utils/date";

/**
 * Foreground reminder scheduler. Renders nothing.
 *
 * For each non-archived habit with a valid `reminderTime` that is not yet
 * checked-in today, sets a timer to its next occurrence. Re-arms on every
 * habits/checkIns change and on window focus / visibility change, so a slept or
 * background-throttled tab recomputes its timers when it comes back. Background
 * delivery while the app is closed needs a push server and is out of scope.
 */
export function ReminderScheduler() {
  const habits = useHabitStore((s) => s.habits);
  const checkIns = useHabitStore((s) => s.checkIns);
  const hydrated = useHabitStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) return;
    if (typeof Notification === "undefined") return;
    if (Notification.permission !== "granted") return;

    let timers: ReturnType<typeof setTimeout>[] = [];

    const arm = () => {
      // Clear any existing timers before recomputing.
      timers.forEach(clearTimeout);
      timers = [];

      const today = todayStr();
      for (const h of habits) {
        if (h.archived || !h.reminderTime) continue;
        const t = parseReminder(h.reminderTime);
        if (!t) continue;
        const doneToday = (checkIns[h.id] ?? []).includes(today);
        if (doneToday) continue;

        const id = h.id;
        const name = h.name;
        const delay = nextFireDelayMs(new Date(), t.h, t.m);
        const timer = setTimeout(() => {
          // Re-check at fire time: still not done today?
          const state = useHabitStore.getState();
          const fresh = state.habits.find((x) => x.id === id);
          if (!fresh || fresh.archived) return;
          if ((state.checkIns[id] ?? []).includes(todayStr())) return;
          showHabitReminder(name);
          arm(); // re-arm for the next day
        }, delay);
        timers.push(timer);
      }
    };

    arm();

    const onWake = () => {
      if (document.visibilityState === "visible") arm();
    };
    window.addEventListener("focus", arm);
    document.addEventListener("visibilitychange", onWake);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("focus", arm);
      document.removeEventListener("visibilitychange", onWake);
    };
  }, [habits, checkIns, hydrated]);

  return null;
}
