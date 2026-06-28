# HabitTracker

Pelacak kebiasaan offline-first. PWA, 100% client-side — semua data di
`localStorage`, tanpa backend.

## Fitur

- **CRUD habit** — harian atau X kali per minggu.
- **Streak & progres** — streak harian/mingguan, completion rate, heatmap.
- **Statistik** — ringkasan + grafik 14 hari (habit terarsip dikecualikan).
- **Kategori & tag** — satu kategori (preset) + tag bebas per habit.
- **Filter & sortir** — filter gabungan kategori/tag (OR), sortir Manual / Nama
  / Streak terpanjang.
- **Urut ulang** — drag-and-drop di mode Manual (urutan tersimpan).
- **Arsip** — sembunyikan habit tanpa hapus data; pulihkan kapan saja.
- **Pengingat** — notifikasi per habit pada jam tertentu (lihat batasan).
- **Tema gelap**, **dapat dipasang (PWA)**, **jalan offline**.

## Jalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run test     # unit test (Vitest)
npm run typecheck
npm run build
```

## Batasan pengingat

Pengingat memakai **Web Notifications API** dan dijadwalkan **selama tab/app
terbuka** (foreground). Timer dihitung ulang saat tab kembali fokus/terlihat,
jadi tahan terhadap sleep/throttle selama app masih terbuka.

Push **latar belakang saat app tertutup tidak didukung** — itu butuh server Push
+ VAPID, yang di luar lingkup app tanpa backend. Lihat
[`docs/adr/0001-foreground-only-reminders.md`](docs/adr/0001-foreground-only-reminders.md).

## Stack

Next.js 15 · React 19 · TypeScript · Zustand (persist) · Tailwind ·
@dnd-kit · lucide-react · Vitest.

Glosarium domain: [`CONTEXT.md`](CONTEXT.md).
