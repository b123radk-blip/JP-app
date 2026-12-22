# Report: 196b-light-weight-build.md

## What I changed
- `src/effects/vignettes/q-light-weight.js`: replaced the stub with the `q-light-weight` scene (loop 8):
  `gal2` at ADULT height, `iron-weight` (scale 1.55) on a plain-box step, `light-parcel` (scale 1.25), keyframed
  lifts, `bow` 1.0→0 over the weight lift, right-hand `grip` on the handle, left-hand `grip` on the parcel's side
  (r 0.035u), `alive` looks at the weight (0.4–2.4) then the parcel (3.6–6.8).
- `src/effects/vcat-qw.js`: real catalog line, `VM(pdc('gal2') + 5, ..., ['gal2'])`.
- Renders: `plans/qwen/renders/196b-light-weight-build.jpg` and the inspect folder.

## Where I left the plan, and why
- Woman at x 0.48 (plan 0.508), weight/step at x 0.15 (plan 0.184), parcel lifted to y 0.35 (plan 0.42), toss peak
  y 0.65 (plan 0.75), catch y 0.35 (plan 0.42), parcel z 0.28 while held (plan 0.22). The layout's reaches were
  beyond the arm: the hands stopped 0.17–0.36u short. The plan's own note invited moving things a little for the
  real objects; the weight also needed scale 1.55 to show ≥ 8% (it showed 6.1% at scale 1).
- Right grip ended at 2.9 instead of 3.2 so the hand clears the bell as it is set down; handle grip target y
  0.48 + (weight height − 0.15) so the fist stays above the bell dome.

## Checks
- `node --check src/effects/vignettes/q-light-weight.js` — no output.
- `npm test` — ends `recipe check ok`, `0 pair(s) at or above 0.72`, no FAILED.
- `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"` — `757 recipes, 0 cost mismatches`.
- `check_goals` (loop 8): **25 of 27** (all motion, seat and code checks pass; 8 of 10 plan goals).
- `node scripts/motion.mjs w1252560 --goals ...` — Snaps: `none`; all beat goals PASS (weight up 0.1u, parcel up
  0.35u, toss up 0.3u, float down 0.23u).
- `node scripts/inspect.mjs w1252560 --loop 8 --times 0.5,2.0,4.8,5.8,6.5,7.3 --goals ...` — Goals 8 of 10.
  POSSIBLE FAULTS: only the parcel's red ribbon mesh reported SUNK INTO the parcel box (its own part, drawn inside
  the box by design).

## What I see in the render
- front t+0.5: woman standing between the kettlebell on its step and the red-ribboned parcel — clear.
- front t+1.5: bowed forward, right hand on the kettlebell handle.
- right side t+0.5 / t+1.5: parcel and kettlebell read in profile; bow visible.
- top t+0.5 / t+1.5: positions correct (parcel right of her, weight left on the step).
- back-left t+0.5 / t+1.5: same, from behind; hair covers her head in the bow, as expected.
- front-right t+0.5 / t+1.5: kanji, kettlebell and parcel all in frame.
- low front t+0.5 / t+1.5: ground contact clean; the bow reaches the handle.

## Inspection
- `the iron weight rests on the step at first` — FAIL at t+1 only (of 3 moments): the inspecter's bounding-box
  test reports the weight "on" gal2 because her bowed body box (0.66u wide) grazes the weight's box at that one
  moment. Visually the weight sits on the step throughout; passes at t+0 and again from t+3.4 on.
- `nothing passes through her` — FAIL at t+5.8–6.0 only: 6–8 skin points of the left forearm graze the parcel's
  box as it floats down into her hand (the grip is in contact there; seat `touches` passes at the same moments).
- All other goals PASS, including both hand-holds, both looks, all four moves, visibility and size goals.
