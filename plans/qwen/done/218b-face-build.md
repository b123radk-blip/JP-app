# Report: 218b-face-build.md
## What I changed
- Wrote the body of `src/effects/vignettes/q-face.js` exactly from the plan's code notes: seven library objects (`face-ball`, `face-eye` x2, `face-nose`, `face-mouth`, `face-ear` x2), all `userData.flies = true`, `timeline` beats 1.0/1.8/2.6/3.4/4.2/4.8 with 0.4 s `out` flights, hidden windows copied exactly, mouth widening via `inOut(v, 6.0, 0.2, 7.5, 0.2)`.
- `src/effects/vcat-qw.js`: `q-face` line set to `VM(9, ...)` with the real description, models `[]`.
- One deviation from scale 1 (see below): `nose.scale.setScalar(1.15)`.
## Where I left the plan, and why (or "Nowhere")
- Nose only: the plan's "Notes from the real objects" predicted the nose `big` goal would miss with the real object (7.69% vs >= 8). Confirmed by `check_goals` (30 of 31). `try_value` showed `nose.scale.setScalar(1.15)` flips it to PASS (10.51% min) with no other goal or fault changing, so I kept it. All positions, timings and windows are exactly as planned.
## Checks (paste the real last lines of each)
- `node --check` on both changed files: printed nothing.
- `npm test`: `content check ok: 855 cards ...`, `0 pair(s) at or above 0.72`, `recipe check ok` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-face$"`: `764 recipes, 0 cost mismatches`.
- `motion` (loop 8, with goals): `Snaps: none`; beat timeline shows eyeL appearing t+1, moving right 0.37, disappearing t+6.2/7.7; eyeR appearing t+1.8, moving left 0.37, blink t+6.2 and wink t+6.9; all 10 motion goals PASS (nose up 0.42 at 2.6-3.0, mouth down 0.73 at 3.4-3.8, ears at 4.2-4.6 / 4.8-5.2).
- `inspect.mjs w1217730 --loop 8 --times 0.5,1.2,2,2.8,3.6,4.4,5,6.1,6.3,6.9,7.2 --goals ...`: `## Goals: 11 of 11 PASS`; `no measured faults at any moment`.
- `seat` at 0.5/1.2/3/6.5: ball at x 61.9-77.5, y 22.1-40.7 (89.9% of kanji height), eyes/nose in front of it from the learner's seat, nothing under the meaning label.
## What I see in the render (each of the six views, one line each, and any fault left)
- The orbit sheet only renders t+0.5 and t+1.5 (before most features arrive), so it shows the staged blank yellow ball in every view — that is correct for those moments, and features were verified by the goal/seat numbers instead.
- Front / front-right / low front: plain yellow ball to the right of the kanji, no features yet at t+0.5; left eye mid-flight at t+1.5.
- Right side: ball seen from the side with a small stem-like mark underneath (the ball object's underside from this angle).
- Top: ball from above; thin dark lines extend from it (the hidden parts' start positions seen edge-on at these early times — they are `visible = false` before their flights, but the top view still shows stray thin geometry at the ball's edge; no goal or fault flagged it).
- Back-left: plain ball from behind, as expected (features are on the +z front).
- No fault left that the numbers flag; the top-view thin lines are the only visual oddity seen.
## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
- Report contains no POSSIBLE FAULTS section: `(no fault close-ups: no measured faults)` and `no measured faults at any moment` over the whole loop. Nothing left.
