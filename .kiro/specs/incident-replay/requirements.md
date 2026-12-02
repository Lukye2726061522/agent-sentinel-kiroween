# Incident Replay — Feature Requirements

## Overview

Incident Replay steps through flagged ledger rows one at a time, animating each
row's ghost-themed reveal so an operator can review flags in sequence without
leaving the existing Agent Sentinel page. All interaction is keyboard-operable,
all data stays on-device, and the existing `assess()` engine rules govern which
rows are replayed.

---

## Background

`engine.js` flags a ledger row when either flag rule fires:

| Rule | Condition |
|---|---|
| **Status failure** | `run.status === "failed"` |
| **Budget exceeded** | `run.costCents > 0` (zero-cost policy) |

Both rules can apply to one row simultaneously; the row counts as one flagged
entry regardless of the number of reasons. The existing UI already marks these
rows with `.risk` and announces changes via `aria-live="polite"`. Incident
Replay builds on that surface without altering `engine.js` or the import
pipeline.

---

## Scope

- **In scope**: a replay panel inside the existing HTML page, keyboard controls,
  ghost-themed CSS animation, focus management, and ARIA labelling.
- **Out of scope**: server communication, persistent storage, audio, and any
  change to `engine.js` validation or flag logic.

---

## Data Handling Constraints

Replay inherits the project's local-only guarantee:

1. No `fetch`, `XMLHttpRequest`, or WebSocket calls are introduced.
2. No `localStorage`, `sessionStorage`, or cookies are written.
3. The source of truth remains the same in-memory array that `assess()` already
   receives — the replay reads from that array's filtered subset; it does not
   copy, serialise, or transmit it.

---

## Functional Requirements

### FR-1 — Trigger and scope

When a loaded ledger contains at least one flagged row (i.e. `count > 0` from
`assess()`), a **"Replay flagged"** button appears in the results section.
Activating it opens the replay panel and begins the sequence. If `count === 0`
the button is absent.

### FR-2 — Step sequence

The panel presents flagged rows in the same order they appear in `entries[]`.
Only rows whose `reasons` array is non-empty are included. Each step shows:

- the row's `id` (at most 80 characters, matching `engine.js` validation),
- its full reasons string (reasons joined with ` · `, matching the existing
  render format), and
- a step counter, e.g. `"2 of 4 flagged"`.

### FR-3 — Ghost animation

Each new step fades the row in over 300 ms using a CSS keyframe animation
(`opacity 0 → 1`). The animation is suppressed when the user has enabled
`prefers-reduced-motion`. No JavaScript timing is used for pacing; the
animation is purely CSS.

### FR-4 — Keyboard operation

| Key | Action |
|---|---|
| `→` or `Space` | Advance to the next flagged row (or close panel if on the last row) |
| `←` | Return to the previous flagged row |
| `Escape` | Close the panel immediately |

The panel element receives focus when it opens. Focus returns to the "Replay
flagged" button when the panel closes.

### FR-5 — Accessibility

- The panel has `role="dialog"` and `aria-label="Incident replay"`.
- The current row content is wrapped in a live region (`aria-live="assertive"`)
  so each step is announced immediately by screen readers.
- All interactive controls are native `<button>` elements and are reachable
  by Tab within the panel.

### FR-6 — Reset on new ledger

Loading a new ledger (button click or file import) closes any open replay panel
and removes the "Replay flagged" button. The generation-counter guard already
in `index.html` governs when `render()` fires; replay teardown hooks into the
same `render()` call.

---

## Acceptance Criteria

### AC-1 — Keyboard-only full traversal

**Given** the incident sample is loaded (2 flagged rows: Nightwatch and Wisp),
**when** the user activates "Replay flagged" with the keyboard and then presses
`→` once,
**then** the panel displays Wisp's entry (`"Wisp — run failed · exceeded budget
by $1.25"`) with the step counter reading `"2 of 2 flagged"`, and the panel
closes automatically on the next `→` keypress, returning focus to the "Replay
flagged" button — achievable without mouse interaction.

### AC-2 — Zero network requests during replay

**Given** the page has been loaded and an incident ledger rendered,
**when** the replay panel is opened, stepped through fully, and closed,
**then** no HTTP request of any kind is made (verifiable by asserting that the
Playwright / `verify.py` request listener records zero additional requests
during the replay sequence, consistent with the existing
`assert not remote` check).

### AC-3 — Reduced-motion compliance

**Given** a browser or OS setting of `prefers-reduced-motion: reduce`,
**when** any replay step transition occurs,
**then** the ghost fade animation does not run (the row is visible immediately
at full opacity), confirmed by asserting that the computed
`animation-duration` on the step element is `"0s"` or that the
`prefers-reduced-motion` media-query override sets `animation: none`.
