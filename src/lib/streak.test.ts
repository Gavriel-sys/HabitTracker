import { describe, it, expect } from "vitest";
import {
  completionRate,
  currentStreak,
  currentWeeklyStreak,
  longestStreak,
  longestWeeklyStreak,
  weeklyCount,
} from "@/lib/streak";

const TODAY = "2026-06-25"; // Thursday; week Mon = 2026-06-22

describe("currentStreak", () => {
  it("is 0 for no data", () => {
    expect(currentStreak([], TODAY)).toBe(0);
  });

  it("counts consecutive days ending today", () => {
    expect(
      currentStreak(["2026-06-23", "2026-06-24", "2026-06-25"], TODAY),
    ).toBe(3);
  });

  it("stays alive when today not done but yesterday was (grace day)", () => {
    expect(currentStreak(["2026-06-23", "2026-06-24"], TODAY)).toBe(2);
  });

  it("breaks when a full day is missed", () => {
    // yesterday (06-24) missing -> streak gone
    expect(currentStreak(["2026-06-22", "2026-06-23"], TODAY)).toBe(0);
  });

  it("ignores gaps before the active run", () => {
    expect(
      currentStreak(["2026-06-01", "2026-06-24", "2026-06-25"], TODAY),
    ).toBe(2);
  });
});

describe("longestStreak", () => {
  it("is 0 for empty", () => {
    expect(longestStreak([])).toBe(0);
  });

  it("finds the longest consecutive run", () => {
    expect(
      longestStreak([
        "2026-06-01",
        "2026-06-02",
        "2026-06-03",
        "2026-06-10",
        "2026-06-11",
      ]),
    ).toBe(3);
  });

  it("dedupes and sorts", () => {
    expect(longestStreak(["2026-06-02", "2026-06-01", "2026-06-02"])).toBe(2);
  });
});

describe("completionRate", () => {
  it("is 1 when every day in window done", () => {
    const dates = ["2026-06-23", "2026-06-24", "2026-06-25"];
    expect(completionRate(dates, "2026-06-23", TODAY)).toBe(1);
  });

  it("is fraction of window days completed", () => {
    // window 06-21..06-25 = 5 days, 2 done
    const dates = ["2026-06-24", "2026-06-25"];
    expect(completionRate(dates, "2026-06-21", TODAY)).toBeCloseTo(0.4);
  });

  it("excludes days outside the window", () => {
    const dates = ["2026-05-01", "2026-06-25"];
    expect(completionRate(dates, "2026-06-24", TODAY)).toBeCloseTo(0.5);
  });
});

describe("weeklyCount", () => {
  it("counts only days in the given Mon-Sun week", () => {
    const dates = ["2026-06-21", "2026-06-22", "2026-06-24", "2026-06-29"];
    // week of 06-22 contains 06-22 and 06-24 only
    expect(weeklyCount(dates, "2026-06-22")).toBe(2);
  });
});

describe("currentWeeklyStreak", () => {
  it("is 0 for no data", () => {
    expect(currentWeeklyStreak([], 3, TODAY)).toBe(0);
  });

  it("counts current week once target met", () => {
    const dates = ["2026-06-22", "2026-06-23", "2026-06-24"]; // 3 this week
    expect(currentWeeklyStreak(dates, 3, TODAY)).toBe(1);
  });

  it("grace: current week below target doesn't break a prior run", () => {
    const dates = [
      "2026-06-15",
      "2026-06-16",
      "2026-06-17", // last week: 3 (meets)
      "2026-06-22",
      "2026-06-23", // this week: 2 (below)
    ];
    expect(currentWeeklyStreak(dates, 3, TODAY)).toBe(1);
  });

  it("counts consecutive prior weeks meeting target", () => {
    const dates = [
      "2026-06-08",
      "2026-06-09",
      "2026-06-10", // 2 weeks ago: 3
      "2026-06-15",
      "2026-06-16",
      "2026-06-17", // last week: 3
      "2026-06-22",
      "2026-06-23",
      "2026-06-24", // this week: 3
    ];
    expect(currentWeeklyStreak(dates, 3, TODAY)).toBe(3);
  });

  it("breaks when a prior week missed target", () => {
    const dates = [
      "2026-06-15",
      "2026-06-16", // last week: 2 (below)
      "2026-06-22", // this week: 1 (below)
    ];
    expect(currentWeeklyStreak(dates, 3, TODAY)).toBe(0);
  });
});

describe("longestWeeklyStreak", () => {
  it("finds longest run of target-meeting weeks", () => {
    const dates = [
      // week A (06-08): 3 -> pass
      "2026-06-08", "2026-06-09", "2026-06-10",
      // week B (06-15): 3 -> pass  => run 2
      "2026-06-15", "2026-06-16", "2026-06-17",
      // week C (06-22): 1 -> fail (breaks)
      "2026-06-22",
    ];
    expect(longestWeeklyStreak(dates, 3)).toBe(2);
  });

  it("a failing week between passes resets the run", () => {
    const dates = [
      "2026-06-08", "2026-06-09", "2026-06-10", // pass
      "2026-06-16", // next week fail (1)
      "2026-06-22", "2026-06-23", "2026-06-24", // pass again
    ];
    expect(longestWeeklyStreak(dates, 3)).toBe(1);
  });
});
