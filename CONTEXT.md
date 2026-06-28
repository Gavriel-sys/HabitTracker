# Context — HabitTracker

Glossary of the domain language. Definitions only — no implementation detail.

## Terms

### Habit
A recurring behavior the user wants to build. Has a **Frequency** (daily, or N
times per week), a name, color, and icon. The unit everything else attaches to.

### Check-in
A record that a Habit was done on a given day. The history of check-ins drives
**Streak** and completion stats. Check-ins are never deleted by archiving.

### Frequency
How often a Habit should be done: `daily`, or `weekly` with a target count
(timesPerWeek, 1–7).

### Streak
Consecutive run of meeting a Habit's Frequency — counted in days for daily
habits, in weeks for weekly habits.

### Category
A **single** classification chosen for a Habit from a fixed preset
(Kesehatan, Produktivitas, Belajar, Sosial, Keuangan, Lainnya). Optional; a Habit
with none is shown as "Tanpa kategori". A Habit has **at most one** Category.
Distinct from **Tag**.

### Tag
A **free-form** label the user types (normalized to lowercase). A Habit can have
**many** Tags. Used for ad-hoc grouping. Distinct from **Category**: Category is
a fixed, single pick; Tag is open and multi-valued.

### Filter
Narrowing the active Habit list by selecting Category and/or Tag chips. Matching
is **OR** — a Habit shows if it matches any selected chip. No selection = all
shown. Filter selection is not persisted across reloads.

### Archived
State where a Habit is hidden from the active list and excluded from filters,
sort, reminders, and statistics — but its data and check-ins are kept. Reversible
("Pulihkan"). An archived Habit is fully dormant.

### Reminder
A daily clock time ("HH:MM") on a Habit at which a notification fires if the
Habit is not yet checked-in that day and not Archived. Foreground-only (fires
while the app is open).

### Manual order
The user-defined ordering of active Habits, set by drag-and-drop and persisted.
Only in effect under the "Manual" sort; other sorts (Nama, Streak) are derived
and not persisted.
