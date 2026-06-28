"use client";

import { Tag as TagIcon, Folder } from "lucide-react";
import { cn } from "@/utils/cn";

export type SortMode = "manual" | "name" | "streak";

/** A filterable chip: a category or a tag. `key` is unique across both kinds. */
export type FilterChip = {
  key: string;
  kind: "category" | "tag";
  label: string;
};

const SORT_LABELS: Record<SortMode, string> = {
  manual: "Manual",
  name: "Nama A-Z",
  streak: "Streak terpanjang",
};

type Props = {
  chips: FilterChip[];
  selected: Set<string>;
  onToggle: (key: string) => void;
  sort: SortMode;
  onSort: (mode: SortMode) => void;
};

export function HabitFilters({ chips, selected, onToggle, sort, onSort }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {/* Sort */}
      <div className="flex gap-2">
        {(Object.keys(SORT_LABELS) as SortMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onSort(m)}
            className={cn(
              "flex-1 rounded-xl border py-1.5 text-xs font-medium transition-colors",
              sort === m
                ? "border-transparent bg-[color:var(--primary)] text-white"
                : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--muted)]",
            )}
          >
            {SORT_LABELS[m]}
          </button>
        ))}
      </div>

      {/* Combined category + tag chip row (OR filter) */}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => {
            const on = selected.has(c.key);
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => onToggle(c.key)}
                className={cn(
                  "flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors",
                  on
                    ? "border-transparent bg-[color:var(--primary)] text-white"
                    : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--muted)]",
                )}
              >
                {c.kind === "category" ? (
                  <Folder size={12} />
                ) : (
                  <TagIcon size={12} />
                )}
                {c.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
