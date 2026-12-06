# NOT DONE (written by qwen-watch)

pi ended (0) after 6.1 min without a report. Last lines of its output:

```
Done. Plan task 094 is written and committed (not pushed).

## What's in `plans/qwen/qplans/094-matsu/`

**`plan.md`** — 待つ (まつ, "to wait"), model basalt, new scene `q-wait3`.
- Three ideas scored, one `- [no person]` (cat at a gate, 9), picked **bus stop (13)**, rejected red light (12).
- Story: a woman stands still at a stop sign watching the empty road, checks her watch, and at **Payoff: 4.7 s** the bus pulls up and stops and her whole body turns to it. The loop closes 7.1–8.0 where it began.
- Cast: `gal2` ADULT at (0.28, 0, −0.08), turn 18° → 42°, clip `Idle` + `a.alive()`; `bus2` library prop at 0.72; road strip + tilted stop sign.
- Beat table, the recipe the builder must set (`ivory` / `sky:dusk` / `q-wait3`), Lint notes, Skills, commit line.

**`layout.json`** — blockout, loop 8, ramp 0.4: road/post/sign boxes, the bus's keys (1.85 → 1.05 ease-out, hidden 0–3.39 and 7.2–8, `flies: true`), her keys/looks/hands.

**`goals.json`** — 19 goals: `big`, `visible` ×2, `looks` ×2, `offset` ×3, `moves`, `still`, `turns`, `clear`, and 2 `probe` questions.

**`objects.json`** — one library entry, `bus2`.

## Final check state
- `plan_lint`: **0 errors** (1 answered kit WARN about the sine head-shake gesture the plan deliberately doesn't use).
- `plan_check` (times 1.8/3.5/4.2/5.6/7.0): **19 of 19 PASS**, all three reaches OK (0.27/0.26/0.26 vs arm 0.28), **no snaps**, **no measured faults**.
- inspect over the whole loop (`--scan 0`): no faults; seat at t+1.8/t+5.6: she is 100% visible at ~0.8× the kanji, the bus 51% at the stop.

Fixes made along the way: post shortened so the sign sits on it (was SUNK INTO), bus marked `flies` (was FLOATS ABOVE road; the `rests` goal was dropped as unmeasurable), the watch hand pulled inside the arm twice, her body turn lowered from 30°/55° to 18°/42° because at 30° her own hair and hand hid her face from the seat, and the looks/turn goal windows retuned to the measured 37°/24°/24°.

Commit `7eb4fba8` on `claude/project-thread-qtx77d`; nothing pushed. The builder hand-off `094b-matsu-build.md` is queued.

```
