import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { CheckIns, Frequency, Habit } from "@/types/habit";
import { HABIT_COLORS } from "@/types/habit";
import { todayStr } from "@/utils/date";

type PersistedState = { habits: Habit[]; checkIns: CheckIns };

/** Forward-migrate a persisted snapshot to the current schema. Pure. */
export function migrateState(persisted: unknown, from: number): PersistedState {
  const state = (persisted ?? {}) as { habits?: Habit[]; checkIns?: CheckIns };
  let habits = state.habits ?? [];
  // v1 habits had no `frequency` — default them to daily.
  if (from < 2) {
    habits = habits.map((h) => ({
      ...h,
      frequency: h.frequency ?? { type: "daily" },
    }));
  }
  // v2 habits had no `tags`/`archived` — default them.
  if (from < 3) {
    habits = habits.map((h) => ({
      ...h,
      tags: h.tags ?? [],
      archived: h.archived ?? false,
    }));
  }
  return { habits, checkIns: state.checkIns ?? {} };
}

type NewHabit = {
  name: string;
  color?: string;
  icon?: string;
  frequency?: Frequency;
  category?: string;
  tags?: string[];
  reminderTime?: string;
};

type HabitState = {
  habits: Habit[];
  checkIns: CheckIns;
  hydrated: boolean;

  addHabit: (data: NewHabit) => void;
  editHabit: (id: string, data: Partial<NewHabit>) => void;
  deleteHabit: (id: string) => void;
  /** Archive (hide from active list, no reminders) or restore a habit. */
  setArchived: (id: string, archived: boolean) => void;
  /** Reorder `habits` to match `orderedIds`; unknown ids appended. */
  reorderHabits: (orderedIds: string[]) => void;
  /** Toggle completion for a habit on a given "YYYY-MM-DD" day. */
  toggleCheckIn: (habitId: string, date: string) => void;
  /** True if the habit is marked done on that day. */
  isDone: (habitId: string, date: string) => boolean;
};

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      habits: [],
      checkIns: {},
      hydrated: false,

      addHabit: ({ name, color, icon, frequency, category, tags, reminderTime }) =>
        set((s) => {
          const habit: Habit = {
            id: nanoid(),
            name: name.trim(),
            color: color ?? HABIT_COLORS[s.habits.length % HABIT_COLORS.length],
            icon,
            frequency: frequency ?? { type: "daily" },
            createdAt: todayStr(),
            category,
            tags: tags ?? [],
            archived: false,
            reminderTime,
          };
          return {
            habits: [...s.habits, habit],
            checkIns: { ...s.checkIns, [habit.id]: [] },
          };
        }),

      editHabit: (id, data) =>
        set((s) => ({
          habits: s.habits.map((h) =>
            h.id === id
              ? {
                  ...h,
                  ...data,
                  name: data.name?.trim() ?? h.name,
                }
              : h,
          ),
        })),

      deleteHabit: (id) =>
        set((s) => {
          const checkIns = { ...s.checkIns };
          delete checkIns[id];
          return {
            habits: s.habits.filter((h) => h.id !== id),
            checkIns,
          };
        }),

      setArchived: (id, archived) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, archived } : h)),
        })),

      reorderHabits: (orderedIds) =>
        set((s) => {
          const byId = new Map(s.habits.map((h) => [h.id, h]));
          const next: Habit[] = [];
          for (const id of orderedIds) {
            const h = byId.get(id);
            if (h) {
              next.push(h);
              byId.delete(id);
            }
          }
          // Append any habit not named in orderedIds (safety net).
          for (const h of byId.values()) next.push(h);
          return { habits: next };
        }),

      toggleCheckIn: (habitId, date) =>
        set((s) => {
          const days = s.checkIns[habitId] ?? [];
          const exists = days.includes(date);
          const next = exists
            ? days.filter((d) => d !== date)
            : [...days, date].sort();
          return { checkIns: { ...s.checkIns, [habitId]: next } };
        }),

      isDone: (habitId, date) =>
        (get().checkIns[habitId] ?? []).includes(date),
    }),
    {
      name: "habit-tracker:v1",
      version: 3,
      partialize: (s) => ({ habits: s.habits, checkIns: s.checkIns }),
      migrate: (persisted, from) => migrateState(persisted, from),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    },
  ),
);
