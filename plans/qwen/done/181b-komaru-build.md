# Report: 181b-komaru-build.md

## What I changed
- Built `src/effects/vignettes/q-troubled.js` from the stub: guy2 (h 0.88, Idle, turn 15) steps in 1.0–1.3 to
  (1.28, 0, 0.20), left hand to the library `door` knob at (1.6075, 0.55, -0.06) with three pull bumps
  (1.4–1.9, 2.0–2.5, 2.6–3.1, door never moves), steps back 3.4–4.4, "?" (0.12×0.12×0.02 box, #ffd94d,
  `flies: true`) pops 3.2–6.6, right hand scratches his head 4.4–5.6, shrug with both hands out 5.6–6.8,
  back to rest by 8.0. `a.alive` with a look at the knob, faded out from 3.4 so his eyes stay visible in the
  give-up beats. Catalog line in `src/effects/vcat-qw.js`: `VM(pdc('guy2') + 3 + 1, ..., ['guy2'])`
  (guy2 6 dc + door 3 dc + "?" 1 dc).
- Fixes while building (all measured with `try_value` first): `handTo`/`alive` need world coordinates, so
  targets go through `group.localToWorld`; the fist aim was moved 0.045u toward the learner (z -0.015) so
  the fist does not sink into the door leaf, and the pull offset was kept small (0.01u in -x) so the
  `touches` goal holds through all three pulls; `knobK` held to 3.3 so the hand is still on the knob at
  t+3.2; the `lookK` fade is `1 - inOut(v, 3.4, 0.4, 6.4, 1.6)` so the loop closes with no wrap snap.

## Where I left the plan, and why
The pull is 0.01u toward him rather than the plan's 0.07u toward the chest: a 0.07u pull moved the fist
skin 0.03–0.05u off the door surface and failed the plan's own `touches` goal (≤ 0.015u) at every pull
peak, while 0.01u passes all 10 sampled moments. The three pulls are still visible as a hand/torso
movement on the knob, and the door stays still. Nothing else was changed from the layout (positions,
turn 15, door at (1.47, 0, -0.08), `open: 0`).

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-troubled.js`: no output.
- `npm test`: `ℹ pass 118 / fail 0`, `content check ok: 855 cards`, `recipe check ok` (0 pairs ≥ 0.72).
- `node scripts/check-piece-costs.mjs vignette "^q-troubled$"`: `754 recipes, 0 cost mismatches`.
- `check_goals` (w1289590, plans/qwen/goals/181b-komaru-build.json, loop 8): `All checks: 17 of 17 PASS` —
  Goals 5 of 5, motion 8 of 8, seat 4 of 4, code check 0 errors. Snaps: `none`.
- `node scripts/motion.mjs w1289590 --goals ...`: Snaps `none`. Timeline against the plan: step in
  t+1–1.3 ✓, step back t+3.6–4.2 (plan 3.4–4.4) ✓, right hand up (scratch) t+4.4–4.8 ✓, shrug hands out
  t+5.6–6.1 ✓, back to rest t+6.67–7.33 ✓, `door, leaf: still` ✓. The individual pulls do not appear as
  separate timeline lines because the pull offset is 0.01u (see above); the hand stays on the knob
  t+1–4.2 in the timeline.
- `node scripts/inspect.mjs w1289590 --times 0.5,1.5,2.25,5,6.2 --goals ... --loop 8`: `Goals: 5 of 5 PASS`;
  at t+6.2 the shrug hands are exactly at the plan's (0.85, 0.40, 0.24) / (1.31, 0.40, 0.06), guy2 100%
  visible, door 75% visible, kanji 100% visible.
- `node scripts/seat.mjs w1289590 --times 0.5,2.25,5,6.2`: door 109% of the kanji's height; "?" shows
  above his head at t+5 and t+6.2; during the pull (t+2.25) he naturally covers most of the door box,
  as the plan predicted.
- `node scripts/orbit.mjs w1289590 --out plans/qwen/renders/181b-komaru-build.jpg`: rendered, looked at it.

## What I see in the render (each of the six views, one line each, and any fault left)
- front: man standing left of the door, at t+1.5 his left arm is out to the knob; door shut.
- right side: man in profile beside the door frame, arm reaching across at t+1.5.
- top: man and door from above, arm extended toward the door at t+1.5.
- back-left: man from behind, door shut beside him at both moments.
- front-right: kanji, man and door all visible; hand on the knob at t+1.5.
- low front: man and door large, hand on the knob at t+1.5.
No fault seen: feet on the ground, no floating or sinking, door never opens. The orbit sheet only shows
t+0.5/t+1.5 (pull phase); scratch/shrug/"?" were verified by inspect/seat numbers, not by eye.

## Inspection (POSSIBLE FAULTS lines of the last run, and why each is fine)
- `T2 mesh skin #f1e4c8: SUNK INTO T3 mesh orange/dark brown #cf8a42/#5f3a14 (gap -1u)` — the door's own
  frame sub-mesh measuring its own leaf; the plan says these two faults are the door object's own
  sub-meshes measuring each other (it passes `object-check door` alone). Not a real fault.
- `T4 mesh yellow/dark brown #f4c445/#3a362e: SUNK INTO T3 ... (gap -0.87u)` — same, the door's fittings
  sub-mesh inside its leaf. Not a real fault.
No other faults; `Bodies passing into things: none` at every inspected moment.
