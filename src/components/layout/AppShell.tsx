"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ListChecks, Moon, Sun } from "lucide-react";
import { cn } from "@/utils/cn";
import { useTheme } from "@/components/layout/ClientProviders";
import { useHabitStore } from "@/store/habit-store";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { formatDate, todayStr } from "@/utils/date";

const NAV = [
  { href: "/", label: "Habit", icon: ListChecks },
  { href: "/stats", label: "Statistik", icon: BarChart3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggle, mounted } = useTheme();

  const habits = useHabitStore((s) => s.habits);
  const checkIns = useHabitStore((s) => s.checkIns);
  const hydrated = useHabitStore((s) => s.hydrated);

  const today = todayStr();
  // "Active today" = daily habits + weekly habits not yet at target this week
  // are all candidates; for the hero ring we keep it simple: habits done today.
  const total = habits.length;
  const doneToday = habits.filter((h) =>
    (checkIns[h.id] ?? []).includes(today),
  ).length;
  const ratio = total > 0 ? doneToday / total : 0;

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      {/* Gradient hero */}
      <header className="relative isolate overflow-hidden px-5 pb-6 pt-7 text-white">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[color:var(--primary)] via-[color:var(--primary-strong)] to-[color:var(--accent2)]" />
        <div className="absolute -right-10 -top-16 -z-10 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        <div className="flex items-center justify-between">
          <div>
            <Link href="/" className="text-2xl font-extrabold tracking-tight">
              HabitTracker
            </Link>
            <p className="mt-0.5 text-sm text-white/80">{formatDate(today)}</p>
          </div>
          <button
            onClick={toggle}
            aria-label="Ganti tema"
            className="rounded-xl bg-white/15 p-2.5 text-white backdrop-blur transition-colors hover:bg-white/25"
          >
            {mounted && theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {hydrated && total > 0 && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/15 p-3 backdrop-blur">
            <ProgressRing
              value={ratio}
              size={52}
              stroke={6}
              color="#ffffff"
              trackColor="rgba(255,255,255,0.25)"
            >
              <span className="text-white">{Math.round(ratio * 100)}%</span>
            </ProgressRing>
            <div>
              <p className="font-semibold">
                {doneToday}/{total} selesai hari ini
              </p>
              <p className="text-sm text-white/80">
                {doneToday === total
                  ? "Mantap, semua kelar! 🎉"
                  : "Ayo lanjut, kamu bisa!"}
              </p>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 px-4 pb-28 pt-5">{children}</main>

      {/* Bottom tab bar */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto max-w-xl px-4 pb-3">
        <div className="glass flex gap-1 rounded-2xl border border-[color:var(--border)] p-1.5 shadow-xl">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all",
                  active
                    ? "bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--accent2)] text-white shadow-md"
                    : "text-[color:var(--muted)] hover:bg-[color:var(--surface-strong)]",
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
