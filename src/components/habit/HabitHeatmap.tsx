"use client";

import { buildHeatGrid } from "@/lib/heatmap";
import { formatDate } from "@/utils/date";

type Props = {
  dates: string[];
  color: string;
  days?: number;
};

export function HabitHeatmap({ dates, color, days = 60 }: Props) {
  const grid = buildHeatGrid(dates, days);

  return (
    <div className="flex gap-[3px] overflow-x-auto py-1">
      {grid.weeks.map((week, ci) => (
        <div key={ci} className="flex flex-col gap-[3px]">
          {week.map((cell, ri) =>
            cell === null ? (
              <div key={ri} className="h-3 w-3" />
            ) : (
              <div
                key={ri}
                title={`${formatDate(cell.date)}${cell.done ? " ✓" : ""}`}
                className="h-3 w-3 rounded-[3px] border"
                style={{
                  background: cell.done ? color : "var(--surface-strong)",
                  borderColor: cell.done
                    ? color
                    : "color-mix(in srgb, var(--muted) 45%, transparent)",
                }}
              />
            ),
          )}
        </div>
      ))}
    </div>
  );
}
