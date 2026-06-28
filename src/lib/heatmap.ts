import { lastNDays, todayStr, weekday } from "@/utils/date";

export type HeatCell = {
  date: string;
  done: boolean;
};

/** One column = one week (Sun..Sat), oldest week first. */
export type HeatGrid = {
  /** weeks[col][row] — row 0 = Sunday .. row 6 = Saturday. null = padding. */
  weeks: (HeatCell | null)[][];
  days: number;
};

/**
 * Build a GitHub-style heatmap grid for the last `days` days ending today.
 * Cells are bucketed into week-columns aligned to weekday rows; leading days
 * before the first Sunday become null padding so columns line up.
 */
export function buildHeatGrid(
  dates: string[],
  days = 119, // 17 weeks
  today = todayStr(),
): HeatGrid {
  const done = new Set(dates);
  const range = lastNDays(today, days);

  const weeks: (HeatCell | null)[][] = [];
  let col: (HeatCell | null)[] = [];

  // Pad the first column so the earliest day sits in its correct weekday row.
  const firstDow = weekday(range[0]);
  for (let i = 0; i < firstDow; i++) col.push(null);

  for (const date of range) {
    col.push({ date, done: done.has(date) });
    if (col.length === 7) {
      weeks.push(col);
      col = [];
    }
  }
  if (col.length > 0) {
    while (col.length < 7) col.push(null);
    weeks.push(col);
  }

  return { weeks, days };
}
