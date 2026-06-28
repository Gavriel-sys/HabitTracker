import { describe, it, expect, beforeEach } from "vitest";
import { useHabitStore, migrateState } from "@/store/habit-store";
import type { Habit } from "@/types/habit";

function reset() {
  useHabitStore.setState({ habits: [], checkIns: {}, hydrated: true });
}

describe("habit store", () => {
  beforeEach(reset);

  it("addHabit defaults tags=[] and archived=false", () => {
    useHabitStore.getState().addHabit({ name: "Minum air" });
    const h = useHabitStore.getState().habits[0];
    expect(h.tags).toEqual([]);
    expect(h.archived).toBe(false);
    expect(h.name).toBe("Minum air");
  });

  it("addHabit keeps provided category, tags, reminderTime", () => {
    useHabitStore.getState().addHabit({
      name: "Lari",
      category: "Kesehatan",
      tags: ["pagi"],
      reminderTime: "06:00",
    });
    const h = useHabitStore.getState().habits[0];
    expect(h.category).toBe("Kesehatan");
    expect(h.tags).toEqual(["pagi"]);
    expect(h.reminderTime).toBe("06:00");
  });

  it("setArchived toggles the flag", () => {
    useHabitStore.getState().addHabit({ name: "Baca" });
    const id = useHabitStore.getState().habits[0].id;
    useHabitStore.getState().setArchived(id, true);
    expect(useHabitStore.getState().habits[0].archived).toBe(true);
    useHabitStore.getState().setArchived(id, false);
    expect(useHabitStore.getState().habits[0].archived).toBe(false);
  });

  it("reorderHabits reorders by id", () => {
    const s = useHabitStore.getState();
    s.addHabit({ name: "A" });
    s.addHabit({ name: "B" });
    s.addHabit({ name: "C" });
    const [a, b, c] = useHabitStore.getState().habits.map((h) => h.id);
    useHabitStore.getState().reorderHabits([c, a, b]);
    expect(useHabitStore.getState().habits.map((h) => h.name)).toEqual([
      "C",
      "A",
      "B",
    ]);
  });

  it("reorderHabits appends ids missing from the order list", () => {
    const s = useHabitStore.getState();
    s.addHabit({ name: "A" });
    s.addHabit({ name: "B" });
    const [a, b] = useHabitStore.getState().habits.map((h) => h.id);
    // Only mention `b`; `a` should be appended after.
    useHabitStore.getState().reorderHabits([b]);
    expect(useHabitStore.getState().habits.map((h) => h.id)).toEqual([b, a]);
  });
});

describe("migrateState", () => {
  it("v1 -> current: defaults frequency, tags, archived", () => {
    const old = {
      habits: [{ id: "1", name: "x", color: "#000", createdAt: "2026-01-01" }],
      checkIns: {},
    };
    const out = migrateState(old, 1);
    const h = out.habits[0] as Habit;
    expect(h.frequency).toEqual({ type: "daily" });
    expect(h.tags).toEqual([]);
    expect(h.archived).toBe(false);
  });

  it("v2 -> v3: fills tags/archived, keeps frequency", () => {
    const old = {
      habits: [
        {
          id: "1",
          name: "x",
          color: "#000",
          createdAt: "2026-01-01",
          frequency: { type: "weekly", timesPerWeek: 3 },
        },
      ],
      checkIns: { "1": ["2026-01-01"] },
    };
    const out = migrateState(old, 2);
    const h = out.habits[0] as Habit;
    expect(h.frequency).toEqual({ type: "weekly", timesPerWeek: 3 });
    expect(h.tags).toEqual([]);
    expect(h.archived).toBe(false);
    expect(out.checkIns["1"]).toEqual(["2026-01-01"]);
  });

  it("handles empty/undefined snapshot", () => {
    expect(migrateState(undefined, 1)).toEqual({ habits: [], checkIns: {} });
  });
});
