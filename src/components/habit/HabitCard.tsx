"use client";

import { useState, type ReactNode } from "react";
import {
  Archive,
  ArchiveRestore,
  Check,
  Flame,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Habit } from "@/types/habit";
import { frequencyLabel } from "@/types/habit";
import { useHabitStore } from "@/store/habit-store";
import { habitProgress } from "@/lib/progress";
import { todayStr } from "@/utils/date";
import { cn } from "@/utils/cn";
import { HabitIcon } from "@/components/habit/HabitIcon";
import { HabitHeatmap } from "@/components/habit/HabitHeatmap";
import { ProgressRing } from "@/components/ui/ProgressRing";

type Props = {
  habit: Habit;
  onEdit: (habit: Habit) => void;
  /** Archive when active, restore when archived. */
  onArchiveToggle?: (habit: Habit) => void;
  /** Drag handle node (Manual sort mode only). */
  dragHandle?: ReactNode;
  /** Dim styling for archived cards. */
  dimmed?: boolean;
};

export function HabitCard({
  habit,
  onEdit,
  onArchiveToggle,
  dragHandle,
  dimmed,
}: Props) {
  const dates = useHabitStore((s) => s.checkIns[habit.id] ?? []);
  const toggleCheckIn = useHabitStore((s) => s.toggleCheckIn);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);

  const [confirming, setConfirming] = useState(false);
  const today = todayStr();
  const doneToday = dates.includes(today);
  const p = habitProgress(habit, dates, today);
  const isWeekly = habit.frequency.type === "weekly";

  return (
    <div
      className={cn(
        "rounded-2xl border p-4 shadow-sm transition-shadow hover:shadow-md",
        dimmed && "opacity-60",
      )}
      style={{
        background: `color-mix(in srgb, ${habit.color} 10%, var(--surface))`,
        borderColor: `color-mix(in srgb, ${habit.color} 24%, var(--border))`,
      }}
    >
      <div className="flex items-center gap-3">
        {dragHandle}
        {/* Check toggle */}
        <button
          aria-label={doneToday ? "Batalkan hari ini" : "Tandai selesai"}
          onClick={() => toggleCheckIn(habit.id, today)}
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 transition-all active:scale-90",
            doneToday ? "text-white shadow-md" : "text-transparent",
          )}
          style={{
            background: doneToday ? habit.color : "transparent",
            borderColor: habit.color,
            boxShadow: doneToday
              ? `0 6px 16px color-mix(in srgb, ${habit.color} 45%, transparent)`
              : undefined,
          }}
        >
          <Check size={24} strokeWidth={3} />
        </button>

        {/* Icon bubble */}
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
          style={{ background: habit.color }}
        >
          <HabitIcon name={habit.icon} size={20} />
        </div>

        {/* Title + meta */}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{habit.name}</p>
          <p className="flex items-center gap-1.5 text-sm text-[color:var(--muted)]">
            <Flame
              size={14}
              className={p.streak > 0 ? "text-[color:var(--warn)]" : ""}
            />
            {p.streak > 0
              ? `${p.streak} ${p.streakUnit} beruntun`
              : frequencyLabel(habit.frequency)}
          </p>
          {(habit.category || (habit.tags && habit.tags.length > 0)) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              {habit.category && (
                <span className="rounded-full bg-[color:var(--surface-strong)] px-2 py-0.5 text-[11px] text-[color:var(--foreground)]">
                  {habit.category}
                </span>
              )}
              {(habit.tags ?? []).map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-[color:var(--surface-strong)] px-2 py-0.5 text-[11px] text-[color:var(--muted)]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Weekly ring */}
        {isWeekly && (
          <ProgressRing
            value={p.period.target ? p.period.done / p.period.target : 0}
            size={44}
            color={habit.color}
          >
            <span style={{ color: habit.color }}>
              {p.period.done}/{p.period.target}
            </span>
          </ProgressRing>
        )}

        {/* Actions */}
        <div className="flex shrink-0 flex-col gap-1">
          <button
            aria-label="Edit"
            onClick={() => onEdit(habit)}
            className="rounded-lg p-1.5 text-[color:var(--muted)] hover:bg-[color:var(--surface-strong)]"
          >
            <Pencil size={15} />
          </button>
          {onArchiveToggle && (
            <button
              aria-label={habit.archived ? "Pulihkan" : "Arsipkan"}
              onClick={() => onArchiveToggle(habit)}
              className="rounded-lg p-1.5 text-[color:var(--muted)] hover:bg-[color:var(--surface-strong)]"
            >
              {habit.archived ? (
                <ArchiveRestore size={15} />
              ) : (
                <Archive size={15} />
              )}
            </button>
          )}
          <button
            aria-label="Hapus"
            onClick={() => setConfirming(true)}
            className="rounded-lg p-1.5 text-[color:var(--muted)] hover:bg-[color:var(--surface-strong)] hover:text-[color:var(--danger)]"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="mt-3">
        <HabitHeatmap dates={dates} color={habit.color} />
      </div>

      {confirming && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3 text-sm">
          <span>Hapus &quot;{habit.name}&quot;?</span>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirming(false)}
              className="rounded-lg px-3 py-1 hover:bg-[color:var(--surface-strong)]"
            >
              Batal
            </button>
            <button
              onClick={() => deleteHabit(habit.id)}
              className="rounded-lg bg-[color:var(--danger)] px-3 py-1 text-white"
            >
              Hapus
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
