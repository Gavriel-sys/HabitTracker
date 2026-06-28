"use client";

import { useMemo, useState } from "react";
import { ChevronDown, GripVertical, Plus, Sparkles } from "lucide-react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Habit } from "@/types/habit";
import { useHabitStore } from "@/store/habit-store";
import { habitProgress } from "@/lib/progress";
import { todayStr } from "@/utils/date";
import { cn } from "@/utils/cn";
import { Button } from "@/components/ui/Button";
import { HabitCard } from "@/components/habit/HabitCard";
import { HabitForm, type HabitFormData } from "@/components/habit/HabitForm";
import {
  HabitFilters,
  type FilterChip,
  type SortMode,
} from "@/components/habit/HabitFilters";

const catKey = (c: string) => `cat:${c}`;
const tagKey = (t: string) => `tag:${t}`;

/** Sortable wrapper used only in Manual mode. */
function SortableCard({
  habit,
  onEdit,
  onArchiveToggle,
}: {
  habit: Habit;
  onEdit: (h: Habit) => void;
  onArchiveToggle: (h: Habit) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: habit.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.85 : undefined,
  };

  const handle = (
    <button
      type="button"
      aria-label="Geser untuk urut ulang"
      className="cursor-grab touch-none rounded-lg p-1 text-[color:var(--muted)] active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <GripVertical size={18} />
    </button>
  );

  return (
    <div ref={setNodeRef} style={style}>
      <HabitCard habit={habit} onEdit={onEdit} onArchiveToggle={onArchiveToggle} dragHandle={handle} />
    </div>
  );
}

export function HabitList() {
  const habits = useHabitStore((s) => s.habits);
  const checkIns = useHabitStore((s) => s.checkIns);
  const hydrated = useHabitStore((s) => s.hydrated);
  const addHabit = useHabitStore((s) => s.addHabit);
  const editHabit = useHabitStore((s) => s.editHabit);
  const setArchived = useHabitStore((s) => s.setArchived);
  const reorderHabits = useHabitStore((s) => s.reorderHabits);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [sort, setSort] = useState<SortMode>("manual");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showArchive, setShowArchive] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (habit: Habit) => {
    setEditing(habit);
    setFormOpen(true);
  };
  const submit = (data: HabitFormData) => {
    if (editing) editHabit(editing.id, data);
    else addHabit(data);
  };

  const active = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const archived = useMemo(() => habits.filter((h) => h.archived), [habits]);

  // Filter chips: categories + tags from active habits only.
  const chips = useMemo<FilterChip[]>(() => {
    const cats = new Set<string>();
    const tags = new Set<string>();
    for (const h of active) {
      if (h.category) cats.add(h.category);
      for (const t of h.tags ?? []) tags.add(t);
    }
    return [
      ...[...cats].map((c) => ({ key: catKey(c), kind: "category" as const, label: c })),
      ...[...tags].map((t) => ({ key: tagKey(t), kind: "tag" as const, label: `#${t}` })),
    ];
  }, [active]);

  const toggleChip = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // Apply OR filter, then sort.
  const visible = useMemo(() => {
    const today = todayStr();
    const filtered =
      selected.size === 0
        ? active
        : active.filter((h) => {
            if (h.category && selected.has(catKey(h.category))) return true;
            return (h.tags ?? []).some((t) => selected.has(tagKey(t)));
          });

    if (sort === "name") {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name, "id"));
    }
    if (sort === "streak") {
      return [...filtered].sort(
        (a, b) =>
          habitProgress(b, checkIns[b.id] ?? [], today).longest -
          habitProgress(a, checkIns[a.id] ?? [], today).longest,
      );
    }
    return filtered; // manual = store order
  }, [active, selected, sort, checkIns]);

  const onDragEnd = (e: DragEndEvent) => {
    const { active: a, over } = e;
    if (!over || a.id === over.id) return;
    const ids = visible.map((h) => h.id);
    const from = ids.indexOf(String(a.id));
    const to = ids.indexOf(String(over.id));
    if (from === -1 || to === -1) return;
    // Reorder the active habits, then persist together with archived appended.
    const newActiveOrder = arrayMove(active.map((h) => h.id), from, to);
    reorderHabits([...newActiveOrder, ...archived.map((h) => h.id)]);
  };

  // Avoid hydration mismatch: localStorage state only resolves on the client.
  if (!hydrated) {
    return (
      <p className="py-10 text-center text-sm text-[color:var(--muted)]">
        Memuat…
      </p>
    );
  }

  const canDrag = sort === "manual" && selected.size === 0;

  return (
    <div className="flex flex-col gap-4">
      {habits.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-[color:var(--border)] bg-[color:var(--surface)] py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--accent2)] text-white">
            <Sparkles size={26} />
          </div>
          <p className="text-lg font-semibold">Belum ada habit</p>
          <p className="max-w-xs text-sm text-[color:var(--muted)]">
            Tambah kebiasaan pertama. Tandai selesai tiap hari untuk bangun
            streak.
          </p>
          <Button variant="gradient" size="lg" onClick={openAdd}>
            <Plus size={18} /> Tambah Habit
          </Button>
        </div>
      ) : (
        <>
          <HabitFilters
            chips={chips}
            selected={selected}
            onToggle={toggleChip}
            sort={sort}
            onSort={setSort}
          />

          {visible.length === 0 ? (
            <p className="py-8 text-center text-sm text-[color:var(--muted)]">
              Tak ada habit cocok dengan filter.
            </p>
          ) : canDrag ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
            >
              <SortableContext
                items={visible.map((h) => h.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex flex-col gap-3">
                  {visible.map((h) => (
                    <SortableCard
                      key={h.id}
                      habit={h}
                      onEdit={openEdit}
                      onArchiveToggle={(x) => setArchived(x.id, true)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="flex flex-col gap-3">
              {visible.map((h) => (
                <HabitCard
                  key={h.id}
                  habit={h}
                  onEdit={openEdit}
                  onArchiveToggle={(x) => setArchived(x.id, true)}
                />
              ))}
            </div>
          )}

          {/* Archive section */}
          {archived.length > 0 && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setShowArchive((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2 text-sm text-[color:var(--muted)]"
              >
                <span>Arsip ({archived.length})</span>
                <ChevronDown
                  size={16}
                  className={cn("transition-transform", showArchive && "rotate-180")}
                />
              </button>
              {showArchive && (
                <div className="mt-3 flex flex-col gap-3">
                  {archived.map((h) => (
                    <HabitCard
                      key={h.id}
                      habit={h}
                      onEdit={openEdit}
                      onArchiveToggle={(x) => setArchived(x.id, false)}
                      dimmed
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Floating add button (sits above the bottom tab bar) */}
      {habits.length > 0 && (
        <button
          onClick={openAdd}
          aria-label="Tambah habit"
          className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--accent2)] text-white shadow-xl shadow-[color:var(--ring)] transition-transform active:scale-90"
        >
          <Plus size={26} />
        </button>
      )}

      <HabitForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        habit={editing}
        onSubmit={submit}
      />
    </div>
  );
}
