# 1. Foreground-only reminders

Date: 2026-06-25

## Status

Accepted

## Context

HabitTracker is a 100% client-side PWA — all state lives in `localStorage` and
there is no backend. We want per-habit reminders at a chosen time of day.

True background delivery (a notification fires when the app/tab is closed)
requires the **Web Push protocol**: a push service subscription, a server holding
VAPID keys, and a Service Worker `push` handler. That means standing up and
operating a backend — directly at odds with the project's no-server constraint.

Alternatives considered:

- **Web Push + VAPID server** — real background reminders, but needs a backend
  and key management. Rejected: breaks the no-backend constraint.
- **Periodic Background Sync API** — partial background capability, but
  Chromium-only, requires an installed PWA, no iOS/Firefox, and cadence is
  unreliable. Rejected: large complexity for partial, non-portable coverage.
- **Foreground `setTimeout` scheduling** — fires only while a tab is open.
  Simple, portable, no server.

## Decision

Reminders are **foreground-only**, scheduled with `setTimeout` in a client
component (`ReminderScheduler`). Timers are recomputed on mount, on
habits/check-ins change, and on window `focus` / `visibilitychange` so a slept or
background-throttled tab re-arms when it returns. A reminder fires only if the
habit is not checked-in that day and not archived.

## Consequences

- Reminders do **not** fire when the app is fully closed. This is documented in
  the README and surfaced in the UI.
- No backend, no push subscriptions, no VAPID keys to manage — the app stays
  fully static and offline-capable.
- Reliability depends on the tab being open; the re-arm hooks mitigate (but do
  not eliminate) missed fires from sleep/throttling.
- If background delivery becomes a requirement, this decision must be revisited
  and a push backend introduced — a meaningful, hard-to-reverse change.
