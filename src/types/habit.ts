export type Frequency =
  | { type: "daily" }
  | { type: "weekly"; timesPerWeek: number }; // 1..7

export type Habit = {
  id: string;
  name: string;
  /** One of HABIT_COLORS hex values — drives the accent shown for this habit. */
  color: string;
  /** Optional key into HABIT_ICONS. */
  icon?: string;
  /** How often the habit should be done. */
  frequency: Frequency;
  /** Creation date as local "YYYY-MM-DD". */
  createdAt: string;
  /** One of HABIT_CATEGORIES; undefined = shown as UNCATEGORIZED. */
  category?: string;
  /** Free-form tags, normalized lowercase, e.g. ["pagi","air"]. */
  tags?: string[];
  /** Archived = hidden from active list, no reminders. Data kept. */
  archived?: boolean;
  /** Reminder clock "HH:MM" (24h, local). Empty = no reminder. */
  reminderTime?: string;
};

/** habitId -> sorted list of completed days ("YYYY-MM-DD"). */
export type CheckIns = Record<string, string[]>;

/** Selectable habit accent colors (vibrant hex). */
export const HABIT_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#d946ef", // fuchsia
  "#f43f5e", // rose
  "#f97316", // orange
  "#f59e0b", // amber
  "#10b981", // emerald
  "#0ea5e9", // sky
  "#06b6d4", // cyan
  "#ef4444", // red
] as const;

/** Human label for a frequency. */
export function frequencyLabel(f: Frequency): string {
  return f.type === "daily" ? "Setiap hari" : `${f.timesPerWeek}x / minggu`;
}

/** Fixed category preset. A habit picks at most one. */
export const HABIT_CATEGORIES = [
  "Kesehatan",
  "Produktivitas",
  "Belajar",
  "Sosial",
  "Keuangan",
  "Lainnya",
] as const;

/** Label shown for a habit with no category. */
export const UNCATEGORIZED = "Tanpa kategori";

/** Normalize a tag: trim + lowercase. Empty string if nothing left. */
export function normalizeTag(s: string): string {
  return s.trim().toLowerCase();
}
