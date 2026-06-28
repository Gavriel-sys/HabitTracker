import { describe, it, expect } from "vitest";
import {
  addDays,
  dateRange,
  diffDays,
  lastNDays,
  toDateStr,
  weekday,
  weekStart,
  weekKey,
  weeksBetween,
} from "@/utils/date";

describe("date utils", () => {
  it("toDateStr formats local Y-M-D with padding", () => {
    expect(toDateStr(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toDateStr(new Date(2026, 11, 25))).toBe("2026-12-25");
  });

  it("addDays handles month/year rollover", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("diffDays counts whole days", () => {
    expect(diffDays("2026-06-25", "2026-06-20")).toBe(5);
    expect(diffDays("2026-06-20", "2026-06-25")).toBe(-5);
    expect(diffDays("2026-06-25", "2026-06-25")).toBe(0);
  });

  it("weekday returns 0..6 (Sun..Sat)", () => {
    expect(weekday("2026-06-25")).toBe(4); // Thursday
  });

  it("dateRange is inclusive and ordered", () => {
    expect(dateRange("2026-06-23", "2026-06-25")).toEqual([
      "2026-06-23",
      "2026-06-24",
      "2026-06-25",
    ]);
    expect(dateRange("2026-06-25", "2026-06-23")).toEqual([]);
  });

  it("lastNDays ends at the given day, oldest first", () => {
    expect(lastNDays("2026-06-25", 3)).toEqual([
      "2026-06-23",
      "2026-06-24",
      "2026-06-25",
    ]);
  });

  it("weekStart returns the Monday of the week (Monday-start)", () => {
    expect(weekStart("2026-06-25")).toBe("2026-06-22"); // Thu -> Mon
    expect(weekStart("2026-06-22")).toBe("2026-06-22"); // Mon -> itself
    expect(weekStart("2026-06-21")).toBe("2026-06-15"); // Sun -> prev Mon
  });

  it("weekKey equals weekStart", () => {
    expect(weekKey("2026-06-25")).toBe("2026-06-22");
  });

  it("weeksBetween counts week-buckets inclusive", () => {
    expect(weeksBetween("2026-06-25", "2026-06-25")).toBe(1);
    expect(weeksBetween("2026-06-15", "2026-06-25")).toBe(2);
    expect(weeksBetween("2026-06-01", "2026-06-25")).toBe(4);
  });
});
