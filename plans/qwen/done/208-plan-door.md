# NOT DONE (written by qwen-watch)

pi ended (0) after 12.4 min without a report. Last lines of its output:

```
Done. Plan 208 for 戸 "door" (card `w1266970`) is written and committed (`946d2cff`, not pushed):

- `plans/qwen/qplans/208-door/plan.md` — settled idea 2 kept (cat in the rain, a gust swings the door open by itself, cat slips through into the warm light and shakes off). Full beats, layout, code notes, and checks.
- `goals.json` (23 goals), `layout.json` (loop 8), `objects.json` (library `window`).

Key decisions:
- **Hinged kit leaf, not the library `door`** — its `opts.open` bakes in at build time, so it can't swing in the loop. Leaf is a 0.46 × 1.0 box on a hinge at x 0.55, swinging 75° inward; the gold knob is a child of the hinge group (never keyed separately).
- **Cat on a two-leg path** (across to x 0.88, then in to z −0.32) — a diagonal cuts the wall corner and the swung leaf. No shrink-reset: the cat walks back out through the still-open door, and the door shuts after it (7.0–7.6).
- Rain is a 24-drop `many()` pool outside the door; gust is three staggered white streaks.

Checks:
- `plan_lint`: **0 errors, 0 warnings**
- `plan_check`: **25 of 25 PASS**, no snaps, no TOO FAR reaches. Two fault lines remain, both documented mounting artefacts: the knob's bounding-box overlap at t+2.5 (impossible when hinge-mounted) and the window "floating" at 0.5u (its back half is embedded in `wallL`'s front face).

Left for the builder: the `q-door-to` scene itself (stub exists, catalog line needs the real cost: 5 kit shapes + the window's draw calls), then `check_goals` / `motion` / inspect / orbit. The two `probe` goals can only be asked once it's built.

```
