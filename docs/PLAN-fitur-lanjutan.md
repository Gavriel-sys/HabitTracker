# Plan: Reminder, Kategori/Tag + Filter, Arsip + Urut Ulang

## Context

HabitTracker = PWA offline-first (Next.js 15 / React 19 / TS / Zustand). MVP inti sudah lengkap: CRUD habit, streak harian/mingguan, heatmap, statistik, tema gelap, 33 test lulus. Tak ada README.

Lanjutan repo dengan 3 fitur: **reminder/notifikasi**, **kategori/tag + filter**, **arsip + urut ulang**. Tujuan: bikin app lebih berguna untuk banyak habit (organisasi + pengingat) tanpa nambah backend — tetap 100% client-side di `localStorage`.

Semua perubahan ikut pola yang ada: tipe di `src/types/habit.ts`, state di Zustand store, UI komponen Tailwind dengan CSS variable, string UI bahasa Indonesia, logic murni dites pakai Vitest.

---

## Perubahan data model — `src/types/habit.ts`

Tambah field opsional ke `Habit` (semua opsional supaya backward-compatible):

```ts
export type Habit = {
  // ...existing...
  /** Tag/kategori bebas, mis. ["kesehatan","pagi"]. */
  tags?: string[];
  /** Disembunyikan dari list aktif tanpa hapus data. */
  archived?: boolean;
  /** Waktu pengingat "HH:MM" (24 jam), lokal. Kosong = tak ada reminder. */
  reminderTime?: string;
};
```

Tambah helper kecil bila perlu (mis. `normalizeTag(s)` lowercase+trim).

## Store — `src/store/habit-store.ts`

- `NewHabit`: tambah `tags`, `reminderTime` (archived tak diset saat create).
- `addHabit`: default `tags: []`, `archived: false`. `editHabit` sudah `Partial<NewHabit>` — perluas `NewHabit` agar tag/reminder bisa diedit.
- Action baru:
  - `setArchived(id, archived)` — toggle arsip.
  - `reorderHabits(orderedIds: string[])` — susun ulang array `habits` sesuai urutan id (dipakai tombol naik/turun di UI).
- Bump `version: 2 → 3`, tambah cabang `migrate` untuk `from < 3`: default `tags: []`, `archived: false` pada habit lama. Pertahankan migrasi v1→v2 yang sudah ada.

## Reminder/notifikasi

**Lingkup (jujur soal batasan):** Notifikasi pakai **Web Notifications API**, dijadwalkan **selama app/tab terbuka** (foreground). Push background saat app tertutup butuh server Push + VAPID — di luar lingkup karena app tanpa backend. Ini didokumentasikan di README.

- Baru: `src/lib/reminders.ts` — fungsi murni + util:
  - `parseReminder("HH:MM"): {h,m} | null`, validasi.
  - `nextFireDelayMs(now: Date, h, m): number` — ms sampai jadwal berikutnya (hari ini bila belum lewat, kalau lewat besok). **Murni & dites.**
  - `requestNotifyPermission()`, `showHabitReminder(name)` (bungkus `new Notification`).
- Baru: `src/components/pwa/ReminderScheduler.tsx` (`"use client"`) — komponen tanpa render:
  - Baca `habits` dari store (gate `hydrated`).
  - Untuk tiap habit punya `reminderTime` & belum selesai hari ini, set `setTimeout` ke jadwal berikut; saat fire → `showHabitReminder` lalu jadwalkan ulang untuk besok. Bersihkan timer di cleanup/saat list berubah.
  - Cuma jalan kalau `Notification.permission === "granted"`.
- Mount `<ReminderScheduler />` di `src/app/layout.tsx` (dekat `RegisterSW`).
- UI di `HabitForm`: input waktu (`<input type="time">` dibungkus gaya `Input`) + tombol "Aktifkan notifikasi" yang panggil `requestNotifyPermission()` saat izin belum diberikan.

## Kategori/Tag + filter

- `HabitForm`: editor tag — input teks + Enter untuk tambah chip, klik chip untuk hapus. Simpan ke `data.tags`.
- Baru: `src/components/habit/HabitFilters.tsx` — bar di atas list:
  - Chip semua tag unik (dikumpulkan dari `habits`); klik untuk filter (multi). Chip "Semua".
  - Dropdown/segment sortir: Manual (urutan tersimpan) | Nama A-Z | Streak terpanjang.
- `HabitCard`: tampilkan chip tag kecil di bawah nama (kalau ada).

## Arsip + urut ulang — `src/components/habit/HabitList.tsx`

- Pisah `habits` jadi `active` (`!archived`) dan `archived`.
- Terapkan filter tag + sortir (dari `HabitFilters`) ke daftar aktif. Mode "Manual" pakai urutan array store.
- **Urut ulang (zero-dep):** mode sortir "Manual" tampilkan tombol naik/turun (`ChevronUp`/`ChevronDown` dari lucide) per kartu → panggil `reorderHabits`. Touch-friendly & aksesibel; hindari drag HTML5 yang payah di mobile. (Drag-and-drop bisa jadi peningkatan lanjutan kalau mau, butuh dep `@dnd-kit`.)
- Bagian "Arsip" yang bisa dibuka-tutup di bawah; kartu arsip tampil redup dengan tombol "Pulihkan" (`setArchived(id,false)`).
- `HabitCard`: tambah tombol Arsip (`Archive`)/Pulihkan di kelompok aksi; teruskan callback dari list. Sembunyikan tombol naik/turun kecuali mode Manual.

## File baru
- `src/lib/reminders.ts`
- `src/lib/reminders.test.ts`
- `src/components/pwa/ReminderScheduler.tsx`
- `src/components/habit/HabitFilters.tsx`
- `README.md` (deskripsi app, fitur, cara jalan, batasan reminder background)

## File diubah
- `src/types/habit.ts`
- `src/store/habit-store.ts`
- `src/components/habit/HabitForm.tsx`
- `src/components/habit/HabitList.tsx`
- `src/components/habit/HabitCard.tsx`
- `src/app/layout.tsx`

## Test
- `src/lib/reminders.test.ts`: `parseReminder` (valid/invalid), `nextFireDelayMs` (sebelum jadwal hari ini, setelah jadwal → besok, tepat jam).
- Tambah test store di file baru `src/store/habit-store.test.ts` atau perluas yang ada: `reorderHabits` susun ulang benar, `setArchived` toggle, `addHabit` default `tags/archived`, migrasi v2→v3 isi default.

## Verifikasi (end-to-end)
1. `npm run typecheck` — bebas error TS.
2. `npm run test` — semua test lama + baru lulus.
3. `npm run dev`, buka `localhost:3000`:
   - Buat habit dengan tag + waktu reminder; cek chip tag muncul di kartu.
   - Filter berdasarkan tag; sortir Nama/Streak/Manual; di Manual naik/turunkan kartu → urutan bertahan setelah refresh.
   - Arsipkan habit → pindah ke bagian Arsip; Pulihkan → balik ke aktif; data check-in tetap utuh.
   - Aktifkan notifikasi, set reminder ~1 menit ke depan, biarkan tab terbuka → notifikasi muncul; habit yang sudah selesai hari ini tak diingatkan.
4. Reload halaman → verifikasi semua state (tag, urutan, arsip, reminder) persist dari `localStorage`.
