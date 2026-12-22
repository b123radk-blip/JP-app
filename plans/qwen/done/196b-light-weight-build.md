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

## Round 2

What I changed (only `src/effects/vignettes/q-light-weight.js`, plus re-rendered pictures):
- `the iron weight rests on the step at first` (FAIL at t+1: weight reported "on" gal2). `measure` at t+1: the weight's
  box spans x 0.04–0.26 and gal2's box starts at x 0.245 — a 0.015u graze. Moved the weight and its step from x 0.15 to
  x 0.11, and made the right-hand grip follow `wp[0]` instead of a hardcoded 0.15. The grip and look already followed the
  weight's y; now they follow its x too.
- `nothing passes through her` (FAIL at t+6: 6 skin points of LowerArmL inside the parcel). `measure` at t+6: the left
  hand sat at the parcel's left face, with the forearm crossing the face as it came forward from her shoulder. Moving the
  grip centre 0.03u further left only shaved it to 5 points and broke both parcel hold goals (gap 0.026–0.038u), so
  instead I moved the held parcel's z from 0.28 to 0.34 (keys at 4.6, 5.2, 6.2, 6.6; the ground rests at 0.198 are
  unchanged). The forearm now meets the parcel more squarely: the clip is gone and both hold goals still pass
  (0.01u / 0.005u gaps). Tried both changes separately with `try_value` first (26/27 each), then kept the combination.

Checks (real last lines):
- `node --check src/effects/vignettes/q-light-weight.js` — no output.
- `npm test` — `recipe check ok`, `0 pair(s) at or above 0.72`, no FAILED.
- `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"` — `757 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1252560 --goals ...` — Motion goals 12 of 12 PASS, snaps: none.
- `node scripts/inspect.mjs w1252560 --loop 8 --times 0.5,2.0,4.8,5.8,6.5,7.3 --goals ...` — Goals: 10 of 10 PASS.
- `check_goals` — All checks: 27 of 27 PASS.

Goals lines of the last inspect run:
  PASS the learner sees the woman: 24 moments, minimum at t+5.5: 97% visible (needs ≥ 85)
  PASS the learner sees the kanji: 24 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the iron weight shows (t+0 to t+3.2): 9 moments, minimum at t+1.6: shows 13.17% as big as the kanji (needs ≥ 8) [84/638 pixels]
  PASS the light parcel shows big at the payoff (t+4.2 to t+6.8): 9 moments, minimum at t+4.2: shows 18.97% as big as the kanji (needs ≥ 15) [121/638 pixels]
  PASS the light parcel is in view at the payoff (t+4.2 to t+6.8): 9 moments, minimum at t+4.5: 98% visible (needs ≥ 70)
  PASS the iron weight rests on the step at first (t+0 to t+1): 3 moments, e.g. t+0: iron-weight (beige/dark brown #c2ccd6/#4c545e): touches T6 mesh step (brown #8a6a44)
  PASS the iron weight rests on the step again (t+3.4 to t+8): 15 moments, e.g. t+3.5: iron-weight (beige/dark brown #c2ccd6/#4c545e): touches T6 mesh step (brown #8a6a44)
  PASS the parcel rests on the ground at first (t+0 to t+3.2): 9 moments, e.g. t+0: light-parcel (orange/red #c99a5e/#b8894e): touches the ground line (bottom of the kanji)
  PASS the parcel rests on the ground again (t+7.6 to t+8): 1 moments, e.g. t+7.8: light-parcel (orange/red #c99a5e/#b8894e): touches the ground line (bottom of the kanji)
  PASS nothing passes through her: 24 moments, e.g. t+0: nothing passes into it

Left as-is (whole-loop notes, not goal FAILs): the parcel's red ribbon mesh is drawn inside its own box by design
("SUNK INTO" itself), the pale label plate floats 0.45u above the ground line while the parcel is held (it is a front
plate, not a ground rest), and at t+3 the weight is 0.05u above the step mid set-down (the rests goals pass on both
sides of that moment). The orbit sheet still reads: kettlebell on its step, bowed lift at t+1.5, red-ribboned parcel at her side.
