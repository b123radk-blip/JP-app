# Report: 220b-everyone-build.md

## What I changed
- Wrote `src/effects/vignettes/q-everyone.js` from the stub, exactly as the plan's staging/code notes: six actors
  (guy KID, guy2 ADULT, gal TEEN, guy3 ADULT, gal2 TEEN, gal3 KID) at the measured positions, `Idle` + `alive`,
  right hand `handTo` swinging between the two measured x extremes (1.1 s period, `inOut` up over 0.4 s from each
  start 1.0/1.8/2.6/3.4/4.2/5.0, down 7.0–7.4), loop 8 s.
- Replaced the stub catalog line for `q-everyone` in `src/effects/vcat-qw.js` with
  `VM(pdc('guy','guy2','gal','guy3','gal2','gal3'), ...)` (initially `+ 1`; cost check showed built 40 vs declared
  41, so the `+ 1` came out).

## Where I left the plan, and why
Two small deviations, both found with `try_value` (which first showed 36/38 PASS):
- `lookK: inOut(v, 0.4, 0.4, 7.6, 0.4)` -> `lookK: 0`. The look glances covered the first child's eyes at t+2
  (38%, needs 60) and the second man's at t+4.75–4.8 (58%/50%). With `lookK: 0` the first child's eyes pass
  (79% at t+1.4) and the second man is left at 57% at t+4.8.
- guy2's wave-hand y 0.740 -> 0.780. With both changes all 38 checks pass (second man's eyes 78% at t+2.2).

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-everyone.js` and `.../vcat-qw.js`: no output.
- `npm test`: exit 0; `ℹ pass 112`, `ℹ fail 0`; `content check ok: 855 cards`; `recipe check ok`.
  (An earlier run hit a timeout in the browser-based cost script only because I had dropped the `inOut` import
  that the hand's `inOut` still uses; restored, then all below passed.)
- `node scripts/check-piece-costs.mjs vignette "^q-everyone$"`: `764 recipes, 0 cost mismatches`.
- `motion` tool (card w1202150, loop 8): `Snaps: none`; `Motion goals: 7 of 7 PASS`. Beat timeline: guy right hand
  up t+1–2.27, gal t+2.6–5, gal2 t+4.2–6.6, gal3 t+5–6.3, all hands down by t+7.4 (guy2/guy3 hands are tracked
  coarsely as a 0.02u drift over the whole wave, but their hand-up goals pass at every moment).
- `check_goals`: `All checks: 38 of 38 PASS` — Goals 25/25, Motion 7/7, Seat 6/6, code check 0 errors.
- `seat` at t+1.5/3.5/6.2: all six people on the right of the kanji, each 79–162% of the kanji's height;
  gal3 at x 89–96 (right edge, as the plan's 75% visible goal expects).
- `inspect` (--times 1.5,3.5,6.2 --goals ...): `Goals: 25 of 25 PASS`, `No measured faults`, `Bodies passing into
  things: none`, all six touch the ground line, kanji 100% visible.

## What I see in the render (each of the six views, one line each, and any fault left)
Orbit sheet renders only t+0.5 and t+1.5 (the script's default moments), so the later ripple is not pictured:
- front: six people in an arc, arms down at t+0.5; at t+1.5 the first child waves, the rest still arms down. Good.
- right side: the six in depth, z-staggered, no one hidden behind another. Good.
- top: heads spread in a shallow arc, kids/teen/adult sizes distinct. Good.
- back-left: all facing away from camera (toward learner); at t+1.5 the first child's arm is up. Good.
- front-right: guy3/gal2/gal3 close up, facing the learner; left edge people cut by the tile frame only.
- low front: the arc reads as a crowd of different ages against the kanji. Good.
No fault left that the numbers don't already clear.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
```
POSSIBLE FAULTS (each has close-ups on the faults sheet, at its worst moment):
  - T5 model gal2: 81% visible (19% behind T4 model guy3); shows 76% as big as the kanji
```
Fine: 81% is above gal2's `visible` goal of 75, and its seat/`big`/`sees` goals all PASS at every moment
(81% minimum visible at t+4.6). The arc staging means guy3 (z 0.28) partly occludes gal2 (z 0.18) from the seat,
as the plan's layout intended; nothing is hidden that a goal requires.
