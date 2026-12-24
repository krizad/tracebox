# Keep the Flight Recorder Rolling Buffer in the ISOLATED Content Script with `pagehide` Flush

Status: accepted

Chrome MV3 terminates idle Background Service Workers after roughly 30 seconds, which would wipe an in-memory buffer stored there. We keep each tab's hot Flight Recorder buffer inside its `ISOLATED` Content Script to avoid per-event IPC overhead and survive worker sleep, while flushing recent events to `chrome.storage.session` on `pagehide` so hard reloads and redirects after an error preserve pre-navigation evidence.

## Consequences

- Each tab maintains an isolated buffer with zero cross-tab interference.
- The Background Service Worker remains stateless and coordinates badges, shortcuts, and session-scoped Captures.
