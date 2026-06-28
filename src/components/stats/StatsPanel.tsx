"use client";

import { CheckCircle2, Target, TrendingUp } from "lucide-react";
import { useHabitStore } from "@/store/habit-store";
import { habitProgress } from "@/lib/progress";
import { HabitIcon } from "@/components/habit/HabitIcon";
import { lastNDays, todayStr } from "@/utils/date";

export function StatsPanel() {
  const allHabits = useHabitStore((s) => s.habits);
  const checkIns = useHabitStore((s) => s.checkIns);
  const hydrated = useHabitStore((s) => s.hydrated);

  // Stats reflect active habits only; archived data stays in localStorage.
  const habits = allHabits.filter((h) => !h.archived);

  if (!hydrated) {
    return (
      <p className="py-10 text-center text-sm text-[color:var(--muted)]">
        Memuat…
      </p>
    );
  }

  if (habits.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-[color:var(--muted)]">
        Belum ada data. Tambah habit dulu di halaman utama.
      </p>
    );
  }

  const today = todayStr();

  // Per-day completion across all habits, last 14 days.
  const recent = lastNDays(today, 14);
  const perDay = recent.map((date) => ({
    date,
    done: habits.filter((h) => (checkIns[h.id] ?? []).includes(date)).length,
    total: habits.length,
  }));
  const maxDone = Math.max(1, ...perDay.map((d) => d.done));

  const rows = habits.map((h) => ({
    habit: h,
    p: habitProgress(h, checkIns[h.id] ?? [], today),
  }));

  const doneToday = perDay[perDay.length - 1]?.done ?? 0;
  const avgRate = Math.round(
    (rows.reduce((a, r) => a + r.p.rate, 0) / rows.length) * 100,
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3">
        <SummaryCard
          icon={<Target size={16} />}
          label="Total habit"
          value={String(habits.length)}
          from="var(--primary)"
          to="var(--accent2)"
        />
        <SummaryCard
          icon={<TrendingUp size={16} />}
          label="Rata-rata 30h"
          value={`${avgRate}%`}
          from="var(--accent3)"
          to="var(--primary)"
        />
        <SummaryCard
          icon={<CheckCircle2 size={16} />}
          label="Selesai hari ini"
          value={`${doneToday}/${habits.length}`}
          from="var(--warn)"
          to="var(--accent2)"
        />
      </div>

      <section className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
        <h2 className="mb-3 text-sm font-medium text-[color:var(--muted)]">
          14 hari terakhir
        </h2>
        <div className="flex h-28 items-end gap-1">
          {perDay.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.done}/${d.total}`}
              className="flex-1 rounded-t bg-gradient-to-t from-[color:var(--primary)] to-[color:var(--accent2)]"
              style={{
                height: `${(d.done / maxDone) * 100}%`,
                minHeight: d.done > 0 ? "4px" : "2px",
                opacity: d.done > 0 ? 1 : 0.2,
              }}
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-[color:var(--muted)]">
          Per habit
        </h2>
        {rows.map(({ habit, p }) => (
          <div
            key={habit.id}
            className="flex items-center gap-3 rounded-xl border p-3"
            style={{
              background: `color-mix(in srgb, ${habit.color} 8%, var(--surface))`,
              borderColor: `color-mix(in srgb, ${habit.color} 22%, var(--border))`,
            }}
          >
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
              style={{ background: habit.color }}
            >
              <HabitIcon name={habit.icon} size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{habit.name}</p>
              {/* Progress bar */}
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round(p.rate * 100)}%`,
                    background: habit.color,
                  }}
                />
              </div>
            </div>
            <span className="shrink-0 text-right text-sm text-[color:var(--muted)]">
              {Math.round(p.rate * 100)}%
              <br />
              🔥{p.streak} · max {p.longest}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  from,
  to,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  from: string;
  to: string;
}) {
  return (
    <div
      className="rounded-2xl p-3 text-white shadow-sm"
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      <div className="mb-1 flex items-center gap-1 text-white/85">{icon}</div>
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-white/85">{label}</p>
    </div>
  );
}
