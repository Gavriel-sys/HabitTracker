import { describe, it, expect } from "vitest";
import { habitProgress } from "@/lib/progress";
import type { Habit } from "@/types/habit";

const TODAY = "2026-06-25"; // Thursday; week Mon = 2026-06-22

function makeHabit(over: Partial<Habit>): Habit {
  return {
    id: "h1",
    name: "Test",
    color: "#6366f1",
    frequency: { type: "daily" },
    createdAt: "2026-06-01",
    ...over,
  };
}

describe("habitProgress — daily", () => {
  it("uses day units and today as the period", () => {
    const h = makeHabit({ frequency: { type: "daily" } });
    const dates = ["2026-06-23", "2026-06-24", "2026-06-25"];
    const p = habitProgress(h, dates, TODAY);
    expect(p.streakUnit).toBe("hari");
    expect(p.streak).toBe(3);
    expect(p.period).toEqual({ done: 1, target: 1 });
    expect(p.periodMet).toBe(true);
  });

  it("period not met when today missing", () => {
    const h = makeHabit({ frequency: { type: "daily" } });
    const p = habitProgress(h, ["2026-06-24"], TODAY);
    expect(p.period.done).toBe(0);
    expect(p.periodMet).toBe(false);
  });
});

describe("habitProgress — weekly", () => {
  it("uses week units and this-week count as the period", () => {
    const h = makeHabit({ frequency: { type: "weekly", timesPerWeek: 3 } });
    const dates = ["2026-06-22", "2026-06-23"]; // 2 this week
    const p = habitProgress(h, dates, TODAY);
    expect(p.streakUnit).toBe("minggu");
    expect(p.period).toEqual({ done: 2, target: 3 });
    expect(p.periodMet).toBe(false);
    expect(p.rate).toBeGreaterThan(0);
    expect(p.rate).toBeLessThanOrEqual(1);
  });

  it("periodMet and streak when target reached", () => {
    const h = makeHabit({ frequency: { type: "weekly", timesPerWeek: 3 } });
    const dates = ["2026-06-22", "2026-06-23", "2026-06-24"];
    const p = habitProgress(h, dates, TODAY);
    expect(p.periodMet).toBe(true);
    expect(p.streak).toBe(1);
  });
});
