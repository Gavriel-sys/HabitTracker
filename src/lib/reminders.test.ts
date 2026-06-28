import { describe, it, expect } from "vitest";
import { parseReminder, nextFireDelayMs } from "@/lib/reminders";

describe("parseReminder", () => {
  it("parses valid HH:MM", () => {
    expect(parseReminder("07:30")).toEqual({ h: 7, m: 30 });
    expect(parseReminder("00:00")).toEqual({ h: 0, m: 0 });
    expect(parseReminder("23:59")).toEqual({ h: 23, m: 59 });
    expect(parseReminder("9:05")).toEqual({ h: 9, m: 5 });
  });

  it("rejects malformed or out-of-range", () => {
    expect(parseReminder("")).toBeNull();
    expect(parseReminder("7")).toBeNull();
    expect(parseReminder("24:00")).toBeNull();
    expect(parseReminder("12:60")).toBeNull();
    expect(parseReminder("ab:cd")).toBeNull();
    expect(parseReminder("12:5")).toBeNull();
  });
});

describe("nextFireDelayMs", () => {
  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  it("returns delay until later today when time is ahead", () => {
    const now = new Date(2026, 5, 25, 8, 0, 0); // 08:00
    expect(nextFireDelayMs(now, 9, 0)).toBe(HOUR);
  });

  it("rolls to tomorrow when time already passed", () => {
    const now = new Date(2026, 5, 25, 10, 0, 0); // 10:00
    expect(nextFireDelayMs(now, 9, 0)).toBe(23 * HOUR);
  });

  it("rolls to tomorrow when time is exactly now", () => {
    const now = new Date(2026, 5, 25, 9, 0, 0); // 09:00
    expect(nextFireDelayMs(now, 9, 0)).toBe(DAY);
  });

  it("handles minute precision", () => {
    const now = new Date(2026, 5, 25, 8, 45, 0);
    expect(nextFireDelayMs(now, 9, 0)).toBe(15 * MIN);
  });
});
