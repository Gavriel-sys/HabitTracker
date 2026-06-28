"use client";

import { useEffect, useState } from "react";
import { Bell, Minus, Plus, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import {
  HABIT_CATEGORIES,
  HABIT_COLORS,
  normalizeTag,
  type Frequency,
  type Habit,
} from "@/types/habit";
import { HABIT_ICON_NAMES } from "@/lib/icons";
import { HabitIcon } from "@/components/habit/HabitIcon";
import { requestNotifyPermission } from "@/lib/reminders";

export type HabitFormData = {
  name: string;
  color: string;
  icon: string;
  frequency: Frequency;
  category?: string;
  tags: string[];
  reminderTime?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  habit?: Habit | null;
  onSubmit: (data: HabitFormData) => void;
};

export function HabitForm({ open, onClose, habit, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(HABIT_COLORS[0]);
  const [icon, setIcon] = useState<string>(HABIT_ICON_NAMES[0]);
  const [freqType, setFreqType] = useState<"daily" | "weekly">("daily");
  const [timesPerWeek, setTimesPerWeek] = useState(3);
  const [category, setCategory] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | "unsupported">(
    "default",
  );

  // Reset fields whenever the modal opens (add) or target habit changes (edit).
  useEffect(() => {
    if (!open) return;
    setName(habit?.name ?? "");
    setColor(habit?.color ?? HABIT_COLORS[0]);
    setIcon(habit?.icon ?? HABIT_ICON_NAMES[0]);
    setCategory(habit?.category ?? "");
    setTags(habit?.tags ?? []);
    setTagInput("");
    setReminderTime(habit?.reminderTime ?? "");
    if (habit?.frequency.type === "weekly") {
      setFreqType("weekly");
      setTimesPerWeek(habit.frequency.timesPerWeek);
    } else {
      setFreqType("daily");
      setTimesPerWeek(3);
    }
    setNotifPerm(
      typeof Notification === "undefined" ? "unsupported" : Notification.permission,
    );
  }, [open, habit]);

  const addTag = () => {
    const t = normalizeTag(tagInput);
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t]);
    setTagInput("");
  };
  const removeTag = (t: string) => setTags((prev) => prev.filter((x) => x !== t));

  const enableNotif = async () => {
    const perm = await requestNotifyPermission();
    setNotifPerm(perm);
  };

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const frequency: Frequency =
      freqType === "weekly"
        ? { type: "weekly", timesPerWeek }
        : { type: "daily" };
    onSubmit({
      name: trimmed,
      color,
      icon,
      frequency,
      category: category || undefined,
      tags,
      reminderTime: reminderTime || undefined,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={habit ? "Edit Habit" : "Habit Baru"}
    >
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm text-[color:var(--muted)]">
            Nama
          </label>
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="mis. Minum air, Olahraga, Baca buku"
          />
        </div>

        {/* Frequency */}
        <div>
          <label className="mb-2 block text-sm text-[color:var(--muted)]">
            Frekuensi
          </label>
          <div className="flex gap-2">
            {(["daily", "weekly"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFreqType(t)}
                className={cn(
                  "flex-1 rounded-xl border py-2 text-sm font-medium transition-colors",
                  freqType === t
                    ? "border-transparent bg-[color:var(--primary)] text-white"
                    : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--muted)]",
                )}
              >
                {t === "daily" ? "Setiap hari" : "Per minggu"}
              </button>
            ))}
          </div>
          {freqType === "weekly" && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2">
              <span className="text-sm text-[color:var(--muted)]">
                Target per minggu
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Kurangi"
                  onClick={() => setTimesPerWeek((n) => Math.max(1, n - 1))}
                  className="rounded-lg border border-[color:var(--border)] p-1 hover:bg-[color:var(--surface-strong)]"
                >
                  <Minus size={16} />
                </button>
                <span className="w-6 text-center font-semibold">
                  {timesPerWeek}x
                </span>
                <button
                  type="button"
                  aria-label="Tambah"
                  onClick={() => setTimesPerWeek((n) => Math.min(7, n + 1))}
                  className="rounded-lg border border-[color:var(--border)] p-1 hover:bg-[color:var(--surface-strong)]"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="mb-2 block text-sm text-[color:var(--muted)]">
            Kategori
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-sm transition-colors",
                category === ""
                  ? "border-transparent bg-[color:var(--primary)] text-white"
                  : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--muted)]",
              )}
            >
              Tanpa kategori
            </button>
            {HABIT_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-sm transition-colors",
                  category === c
                    ? "border-transparent bg-[color:var(--primary)] text-white"
                    : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--muted)]",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="mb-2 block text-sm text-[color:var(--muted)]">
            Tag
          </label>
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Ketik tag, tekan Enter"
          />
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => removeTag(t)}
                  className="flex items-center gap-1 rounded-full bg-[color:var(--surface-strong)] px-3 py-1 text-xs text-[color:var(--foreground)]"
                >
                  #{t}
                  <X size={12} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Reminder */}
        <div>
          <label className="mb-2 block text-sm text-[color:var(--muted)]">
            Pengingat
          </label>
          <div className="flex items-center gap-2">
            <Input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="flex-1"
            />
            {reminderTime && (
              <Button
                variant="ghost"
                onClick={() => setReminderTime("")}
                aria-label="Hapus pengingat"
              >
                <X size={16} />
              </Button>
            )}
          </div>
          {reminderTime &&
            notifPerm !== "granted" &&
            notifPerm !== "unsupported" && (
              <button
                type="button"
                onClick={enableNotif}
                className="mt-2 flex items-center gap-1.5 text-sm text-[color:var(--primary)]"
              >
                <Bell size={14} /> Aktifkan notifikasi
              </button>
            )}
          {notifPerm === "denied" && (
            <p className="mt-2 text-xs text-[color:var(--muted)]">
              Notifikasi diblokir di browser. Pengingat hanya jalan saat tab
              terbuka.
            </p>
          )}
          {notifPerm === "unsupported" && reminderTime && (
            <p className="mt-2 text-xs text-[color:var(--muted)]">
              Browser ini tak mendukung notifikasi.
            </p>
          )}
        </div>

        {/* Color */}
        <div>
          <label className="mb-2 block text-sm text-[color:var(--muted)]">
            Warna
          </label>
          <div className="flex flex-wrap gap-2">
            {HABIT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Warna ${c}`}
                onClick={() => setColor(c)}
                className={cn(
                  "h-8 w-8 rounded-full border-2 transition-transform",
                  color === c
                    ? "scale-110 border-[color:var(--foreground)]"
                    : "border-transparent",
                )}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Icon */}
        <div>
          <label className="mb-2 block text-sm text-[color:var(--muted)]">
            Icon
          </label>
          <div className="grid max-h-40 grid-cols-8 gap-1.5 overflow-y-auto rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-2">
            {HABIT_ICON_NAMES.map((n) => (
              <button
                key={n}
                type="button"
                aria-label={n}
                onClick={() => setIcon(n)}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-lg transition-colors",
                  icon === n
                    ? "text-white"
                    : "text-[color:var(--muted)] hover:bg-[color:var(--surface-strong)]",
                )}
                style={icon === n ? { background: color } : undefined}
              >
                <HabitIcon name={n} size={18} />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-1 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button variant="gradient" onClick={submit} disabled={!name.trim()}>
            {habit ? "Simpan" : "Tambah"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
