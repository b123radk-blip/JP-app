# Report: 182-165b-magaru-build-glimmer-mix-glimmer2.md

## What I changed
- Replaced the `q-bend` stub in `src/effects/vignettes/q-bend.js` with the plan's scene: a green reed (base at
  stage.box.maxX + 0.36u, stage.box.minY, 0.06u) bowing on an arc (TH = 1.4 rad) under one `k` bend value
  (idle sway, bow `out`, tremble hold, whip `back`, damped settle), a separate `reedTip`, five `reedLeaves`, a
  three-streak `gust` pool in front of the reed (z 0.16-0.20), and two loose `leaves` that leave from the tip at 2.7 s.
  Catalog line in `src/effects/vcat-qw.js` was already `VM(5, ...)` and matches the five draw calls, so it was left as is.
- Deviations from the plan's code notes (see below): the stalk is one `TubeGeometry` mesh rebuilt each frame along
  the arc (named `reed`) instead of a 9-segment `many()` pool, and `reedTip` carries `userData.flies = true`.
- Whip shifted 3.3 -> 3.45 s (dur 0.85, ends 4.3 s; settling branch now starts at 4.3) so the `moves` goal's
  3.4-4.3 window still starts in the full curve.

## Where I left the plan, and why (or "Nowhere")
- Stem as a tube mesh, not a `many()` pool: pools are not "solid" things in the inspector, so the `rests reed` goal
  reported "reed is not in the scene" for every moment. A single mesh named `reed` is measured and touches the ground
  line at every moment. The arc is continuous, so no segment gaps are possible.
- `reedTip` marked `flies`: it is the stalk's top, in the air whenever the reed bends (and above the ground even
  when straight), so the whole-loop scan flagged it `FLOATS ABOVE the ground line (gap 0.46u)` at t+2 to t+3.
  Same exemption the layout used for the tip.
- Whip timing shifted by 0.15 s: the `moves reedTip >= 0.3 left, t 3.4-4.3` goal measures start-to-end travel;
  with the whip starting at 3.3 the `back` ease was already ~30% through at 3.4 and the window measured only 0.24u.
  Starting at 3.45 it measures 0.39u. Overshoot, hold and loop-close behaviour are unchanged.
- Gust x positions are offset by `stage.box.maxX` (the plan's snippet used x-from-kanji-edge directly, which put
  the reed/gust at the wrong world x). `between` is imported from `helpers.js` (it is not exported from
  `timeline.js`), contrary to the plan's import line.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-bend.js`: no output.
- `npm test`: `0 pair(s) at or above 0.72` / `recipe check ok` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-bend$"`: `754 recipes, 0 cost mismatches`.
- `check_goals` (card w1239730, plan goals, loop 6.5): `All checks: 15 of 15 PASS` - goals 6 of 6 PASS
  (big 18.86% min, visible reed 86%, kanji 100%, rests touches ground line, straight at start/end 0u apart),
  motion goals 8 of 8 (bow right 0.39 / down 0.24, hold drift 0.01u, spring back left 0.39), seat goal PASS,
  `Snaps: none`, `no measured faults at any moment`, code check 0 errors.
- `node scripts/inspect.mjs w1239730 --loop 6.5 --times 0.5,2.9,5 --goals ...`: `Goals: 6 of 6 PASS`,
  whole loop `no measured faults at any moment`; t+2.9 reed bottom 0 top 0.61, tip at [0.78, 0.53, 0.35].
- `node scripts/motion.mjs w1239730 --loop 6.5`: `Snaps: none` (the motion tool's beat list only named `reed`
  as still in the last run; the motion goals in `check_goals` above measure the tip's beats directly).
- `seat` at 0.5, 2.9, 5: reed 84/83/84% shown in the learner's picture, reedTip 88/87/88%, kanji fully
  inside its box at x 32.8-65.7, reed right of it (x 69.4-78.2 when bent).

## What I see in the render
Orbit sheet (times 0.5 and 1.5 only, so the deep curve itself is not in this sheet - it is measured at t+2.9
in the inspection instead):
- front t+0.5: straight green reed with leaf stubs, sky only (kanji mostly cut by the review camera's framing).
- front t+1.5: reed straight, two pale gust streaks to its right.
- right side t+0.5: reed in profile, straight.
- right side t+1.5: reed with gust streaks beside it.
- top t+0.5 / t+1.5: reed as a small green cluster at the left edge, streaks beside it.
- back-left t+0.5: reed from behind, straight, leaf stubs visible.
- back-left t+1.5: reed with two gust streaks to its left.
- front-right t+0.5: kanji visible with the reed standing to its right.
- front-right t+1.5: kanji, reed to its right, gust streaks.
- low front t+0.5 / t+1.5: reed from below, straight, streaks at t+1.5.
No floating/sunk/passing-through faults seen; nothing left in the render.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
- Last inspect run: `## Goals: 6 of 6 PASS` and whole loop `no measured faults at any moment`; per-moment
  sections list `Bodies passing into things: none`, `No measured faults.` The only "in the air on purpose"
  entries are `reedTip` and the flying pools (`gust`, `leaves`, `reedLeaves`), which is intended - the tip is
  the top of a bending stalk and the streaks/leaves fly by design.
