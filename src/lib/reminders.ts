// Foreground-only habit reminders. Scheduling lives in ReminderScheduler and
// fires while a tab is open; true background push needs a server + VAPID and is
// out of scope (see docs/adr/0001-foreground-only-reminders.md).

export type ReminderTime = { h: number; m: number };

/** Parse "HH:MM" (24h) into {h,m}, or null if malformed / out of range. */
export function parseReminder(s: string): ReminderTime | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return { h, m: min };
}

/**
 * Milliseconds from `now` until the next occurrence of `h:m` local time.
 * If the time has already passed today (or is exactly now), returns the delay
 * to the same time tomorrow. Pure — no Date.now().
 */
export function nextFireDelayMs(now: Date, h: number, m: number): number {
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    h,
    m,
    0,
    0,
  );
  let delay = target.getTime() - now.getTime();
  if (delay <= 0) delay += 24 * 60 * 60 * 1000;
  return delay;
}

/** Ask the browser for notification permission. Safe if unsupported. */
export async function requestNotifyPermission(): Promise<NotificationPermission> {
  if (typeof Notification === "undefined") return "denied";
  if (Notification.permission !== "default") return Notification.permission;
  return Notification.requestPermission();
}

/** Show a reminder notification for a habit. No-op if not permitted. */
export function showHabitReminder(name: string): void {
  if (typeof Notification === "undefined") return;
  if (Notification.permission !== "granted") return;
  new Notification("Pengingat habit", {
    body: `Saatnya: ${name}`,
    icon: "/icon-192.png",
    tag: `habit-${name}`,
  });
}
