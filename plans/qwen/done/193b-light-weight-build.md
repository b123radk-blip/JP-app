# Report: 193b-light-weight-build.md

## What I changed
- `src/effects/vignettes/q-light-weight.js`: replaced the stub with the `q-light-weight` scene (loop 8 s).
  Girl (gal2, ADULT) at x 0.55, z 0.12; iron-weight at x 0.18, z 0.12 (scale 1.5); light-parcel at x 0.96,
  z 0.26 (scale 1.5), both from the object library. Beats as planned: right-hand grip on the weight handle
  (aimed at the handle top, W(0.18, 0.30+wY, 0.12)), bend `Abdomen 0.35 * inOut(v, 1.0, 0.4, 3.6, 0.4)`,
  weight rises 0.14u (2.6-3.4) and drops back (3.4-4.0); left hand grips the parcel's top edge (4.2-6.8),
  parcel keyed ground -> chest (bottom 0.40 at 5.2, x 0.89, z 0.26) -> ground again (6.8); leap 0.18u
  peaking at 5.5 with `gal.group.userData.flies` set only in 5.2-5.8, right hand up to (0.38, 0.80, 0.12),
  three gold star bursts at (0.30, 0.75, 0.35) / (0.85, 0.80, 0.35) / (0.55, 0.95, 0.35). Look target is
  blended over 0.4 s between weight / centre / parcel so the head never snaps.
- `src/effects/vcat-qw.js`: catalog line rewritten, `VM(pdc('gal2') + 7, ...)` with models `['gal2']`
  (built cost is 17 draw calls: person 6 + weight 4 + parcel 3 + 3 bursts + 1).

## Where I left the plan, and why
- Parcel hold: the plan's `grip` + `hold()` put the parcel's bottom at the palm, so the fist sank into the
  box and the parcel jumped 0.34u when hold started (snaps at 4.6 and 6.77). I set the parcel's position
  from the plan's keys every frame and use `grip` only to aim the left hand at its top edge (raised 0.03u,
  aimed 0.07u toward the girl in z, toward (0, 0.15, 1)). `clear` and `moves smoothly` then PASS.
- Two goals still FAIL, both object-internal (not fixable in the scene without editing the library object,
  which the plan forbids): "the parcel rests on the ground at rest" / "again" report
  `light-parcel (white #f7f5ef): SUNK INTO T4 mesh light-parcel (red #d92632) (gap -0.2u)` — the ribbon
  mesh spans the whole box height, so the checker sees the parcel's own two meshes inside each other.
  This was already flagged in the plan's "Notes from the real objects". The parcel sits exactly on the
  ground (bottom 0 in every inspect tile); naming every mesh `light-parcel` (as q-forget does) got the
  goal to find it, but the internal overlap remains. For Opus / the object owner: the ribbon's bounding
  box covering the whole parcel is what trips `rests`.
- Everything else matches the plan, including the intended leap (no FLOATS ABOVE fault: `flies` is set).

## Checks (paste the real last lines of each)
- `node --check` on both changed files: no output (OK).
- `npm test`: `content check ok: 855 cards`, `recipe check ok`, no FAILED.
- `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`: `757 recipes, 0 cost mismatches`.
- `check_goals` (card w1252560, plans/qwen/qplans/193-light-weight/goals.json, loop 8):
  `All checks: 24 of 26 PASS` — Goals 7 of 9 (only the two parcel `rests` above), Motion 12 of 12,
  Seat 5 of 5, code check 0 errors. Snaps: `none`.
- `node scripts/motion.mjs w1252560 --goals ... --loop 8`: Snaps `none`; timeline shows gal2 feet/hips
  up-and-back 0.18u at t+5.2-5.8, iron-weight up 0.13 at t+2.7-3.3 and down at t+3.47-3.93, parcel
  up 0.4 / left 0.07 at t+4.63-5.8 and back down at t+6.23-6.77 — all beats present.
- `node scripts/seat.mjs w1252560 --times 0.5,3.0,5.5`: girl 100%+ of kanji height, weight and parcel
  visible at all three moments; at t+5.5 the parcel is up at chest height with the girl.
- Full inspect (times 1.8, 3.0, 5.5, loop 8): Goals 7 of 9 (same two parcel `rests`), whole-loop faults
  only the two parcel mesh-vs-mesh lines; no body passes into anything; hands on the handle / parcel as
  planned.

## What I see in the render
Orbit sheet (front / right / top / back-left / front-right / low front, t+0.5 and t+1.5):
- front t+0.5: girl upright, black kettlebell and white/red-ribbon parcel on the ground beside her. Clear.
- front t+1.5: right arm reaching down to the weight's handle, body leaning in. Clear.
- right side t+0.5: parcel and weight on the ground, girl standing. Clear (kanji cropped by review camera only).
- right side t+1.5: hand on the handle, girl bent toward the weight. Clear.
- top t+0.5 / t+1.5: positions read correctly from above; girl, weight, parcel distinct. Clear.
- back-left t+0.5 / t+1.5: girl from behind, weight and parcel visible, hand reaching at t+1.5. Clear.
- front-right t+0.5 / t+1.5: kanji, girl, weight and parcel all readable; grip on handle at t+1.5. Clear.
- low front t+0.5 / t+1.5: girl, weight, parcel at ground level; grip reads at t+1.5. Clear.
No floating, sinking or pass-through visible in any view. (Orbit only covers the first 1.5 s; the leap
was verified numerically: gal2 up 0.18u at 5.2-5.5, parcel bottom 0.58 at the peak.)

## Inspection (POSSIBLE FAULTS lines of the last run)
- `T3 mesh light-parcel (white #f7f5ef): SUNK INTO T4 mesh light-parcel (red #d92632) (gap -0.2u)` and the
  reverse — T3 and T4 are the two meshes of the same library parcel (box and full-height ribbon); left as
  reported above, for the object owner. The parcel's bottom is 0 in every tile.
- No other POSSIBLE FAULTS lines. No FLOATS ABOVE at the leap (flies set 5.2-5.8).

## Round 2

### What I changed
- `src/effects/vignettes/q-light-weight.js`: the two failing `rests` goals were not a position error —
  inspect measures each mesh of the library parcel on its own, and the ribbon wraps the box (only 0.001u
  proud, full height), so the white box's support ray hit the ribbon's top and reported
  `SUNK INTO ... (gap -0.2u)`, and vice versa. I dropped the round-1 rename of every parcel mesh to
  `light-parcel` and instead merge the object's three meshes into one mesh at setup
  (`mergeGeometries` from the vendored BufferGeometryUtils, first mesh's material — all three are
  `solidProp` vertex-colour meshes, so the white box, red ribbon and feather render unchanged). The
  merged mesh is named `light-parcel` and sits in the existing holder group, which is still moved by
  `L(...)` every frame. No object file, goal or plan touched.
- `src/effects/vcat-qw.js`: `q-light-weight` cost `pdc('gal2') + 7` -> `+ 5` (the parcel is now 1 draw
  call, not 3). `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"` reports 0 cost mismatches.

### Checks
- `node --check` on both changed files: clean.
- `npm test`: 98 pass, 0 fail (1 skipped), content check ok, recipe check ok, 0 pairs >= 0.72.
- `node scripts/motion.mjs w1252560 --loop 8`: snaps `none`; beats match the plan (iron-weight up
  t+2.7-3.3, down t+3.47-3.93; light-parcel up t+4.63-5.8, down t+6.23-6.77; gal2 up 0.18u t+5.2-5.8).
- Full inspect (`--times 0,1.5,3,5.5 --loop 8 --goals ...`): `## Goals: 9 of 9 PASS`, whole loop
  `no measured faults at any moment`, no POSSIBLE FAULTS. Orbit render re-done; overview sheet checked:
  parcel with red ribbon cross intact, girl grips the kettlebell handle, leap at t+5.5 holding the parcel.

### Goals (real lines, last check_goals run)
```
All checks: 26 of 26 PASS (with motion, seat and code checks)

## Goals: 9 of 9 PASS
  PASS the iron weight shows big: 17 moments, minimum at t+3: shows 13.32% as big as the kanji (needs ≥ 8) [85/638 pixels]
  PASS the light parcel shows big: 17 moments, minimum at t+0: shows 21.32% as big as the kanji (needs ≥ 8) [136/638 pixels]
  PASS the learner sees the girl: 17 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the girl: 17 moments, e.g. t+0: nothing passes into it
  PASS the weight rests on the ground at rest (t+0 to t+1): 3 moments, e.g. t+0: iron-weight (dark brown/black #4d4d4d/#0d0d0d): touches the ground line (bottom of the kanji)
  PASS the weight rests on the ground again (t+4.5 to t+5.2): 2 moments, e.g. t+4.5: iron-weight (dark brown/black #4d4d4d/#0d0d0d): touches the ground line (bottom of the kanji)
  PASS the parcel rests on the ground at rest (t+0 to t+4.2): 9 moments, e.g. t+0: light-parcel (white/skin #fdf3c9/#e8d28a): touches the ground line (bottom of the kanji)
  PASS the parcel rests on the ground again (t+7.6 to t+8): 1 moments, e.g. t+7.8: light-parcel (white/skin #fdf3c9/#e8d28a): touches the ground line (bottom of the kanji)
```
- Motion goals 12 of 12 PASS, seat goals 5 of 5 PASS, code check 0 errors / 0 warnings, snaps `none`.

### Left as before
- The merged parcel's `colours()` label now reads `white/skin #fdf3c9/#e8d28a` (the feather's cream is the
  most frequent vertex colour) instead of the white box's `#f7f5ef`; purely a label, all goals find it by name.
  The library object itself still returns three meshes — merging in the scene works around it, so the object
  file was not changed.

## Round 3

### What I changed
- `src/effects/vignettes/q-light-weight.js` only (F1): the `look` chain's parcel ramp at v 3.9-4.3 used raw
  `between(v, 3.9, 4.3)`, so gal2's head turned 33.4° in one frame at the first frame of that ramp (a `--loop 8`
  scan stops before the second wrap and missed it; the default scan / real playback showed it). Added
  `import { smooth } from '../pieces/util.js';` and eased only that ramp:
  `.lerp(W(px, py + 0.1, pz), smooth(between(v, 3.9, 4.3)))`. No other ramp, goal, plan or catalog touched.
  `try_value` first: 26 of 26 PASS before and after, 0 faults both ways (that scan does not catch the wrap
  snap, so the `motion` run below is the evidence); then the same edit kept with the edit tool.

### Checks
- `node --check src/effects/vignettes/q-light-weight.js`: no output.
- `npm test`: 98 pass, 0 fail (1 skipped); content check ok: 855 cards; recipe check ok.
- `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`: `757 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1252560 --loop 8`: Snaps `none` (checked every 0.03333 s from t-0.5 past the loop's
  wrap); head now turns over t+3.37-4.27 in the timeline, no single-frame jump; motion goals 6 of 6 PASS.
- `node scripts/orbit.mjs w1252560`: re-rendered, same as round 2 (girl, black kettlebell, white/red parcel
  read in all six views; only the look easing changed).
- Full inspect (`--times 0,1.5,3,5.5 --loop 8 --goals plans/qwen/goals/193b-light-weight-build.json`):
  `## Goals: 9 of 9 PASS`, whole loop `no measured faults at any moment`, no POSSIBLE FAULTS.

### Goals (real lines, last inspect / check_goals run)
```
All checks: 26 of 26 PASS (with motion, seat and code checks)

## Goals: 9 of 9 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the iron weight shows big: 17 moments, minimum at t+3: shows 13.32% as big as the kanji (needs ≥ 8) [85/638 pixels]
  PASS the light parcel shows big: 17 moments, minimum at t+0: shows 21.32% as big as the kanji (needs ≥ 8) [136/638 pixels]
  PASS the learner sees the girl: 17 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the girl: 17 moments, e.g. t+0: nothing passes into it
  PASS the weight rests on the ground at rest (t+0 to t+1): 3 moments, e.g. t+0: iron-weight (dark brown/black #4d4d4d/#0d0d0d): touches the ground line (bottom of the kanji)
  PASS the weight rests on the ground again (t+4.5 to t+5.2): 2 moments, e.g. t+4.5: iron-weight (dark brown/black #4d4d4d/#0d0d0d): touches the ground line (bottom of the kanji)
  PASS the parcel rests on the ground at rest (t+0 to t+4.2): 9 moments, e.g. t+0: light-parcel (white/skin #fdf3c9/#e8d28a): touches the ground line (bottom of the kanji)
  PASS the parcel rests on the ground again (t+7.6 to t+8): 1 moments, e.g. t+7.8: light-parcel (white/skin #fdf3c9/#e8d28a): touches the ground line (bottom of the kanji)
```
- Motion goals 12 of 12 PASS, seat goals 5 of 5 PASS, code check 0 errors / 0 warnings, snaps `none`.
  Whole loop: `no measured faults at any moment`.

## Round 4

### What I changed
- `src/effects/vignettes/q-light-weight.js` only (the one FAIL was the probe "reads as a heavy iron weight",
  t+2: the model answered "a small parcel" on the shuffled re-ask). Diagnosis from `seat` at t+0.5-3: the
  weight was a narrow 4.8x7.6 screen box overlapping the girl 19-58% and the kanji box 12%, while the bright
  white parcel was a clean isolated 6x6 box in front of her (z 0.26 vs 0.12) — the parcel, not the weight,
  read as "the thing on the ground in front of her". Two levers tried with `try_value`: (a) weight scale
  1.5 -> 2.0 / 1.8 and z 0.12 -> 0.20-0.22 with grip/look following — grips improved but the fist sank into
  the handle (clear FAIL at t+1.5-3.5) and the weight "rested on gal2" at rest; rejected. (b) Kept: parcel
  scale 1.5 -> 1.1 (width 0.24u -> 0.176u, height 0.195u -> 0.143u) and its left-hand grip point from
  `py + 0.225` to `py + 0.173` (0.03u above its new top, same rule as before). The weight now stands
  clearly taller than the parcel and dominates the t+2 frame; positions, beats, loop and catalog untouched.
- No goals file, plan or library object touched.

### Checks
- `node --check src/effects/vignettes/q-light-weight.js`: no output.
- `npm test`: content check ok: 855 cards; recipe check ok; 0 pairs >= 0.72; no FAILED.
- `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`: `757 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1252560 --loop 8 --goals ...`: Snaps `none`; beats match (iron-weight up
  t+2.7-3.3, down t+3.47-3.93; light-parcel up t+4.63-5.8, down t+6.23-6.77; gal2 up 0.18u t+5.2-5.8);
  Motion goals 12 of 12 PASS.
- Live probe could NOT be re-asked here: `node scripts/probe.mjs ...` -> `ERROR: the model server is not
  answering (start the model server)` (it spawns a local `pi` model server that is not up in this session).
  Instead `node scripts/probe.mjs ... --dry` regenerated `.cache/probe/w1252560/probe-1.png` and
  `probe-2.png`, and I looked at both: probe-1 (t+2) now shows the black kettlebell with her hand on its
  handle clearly larger/taller than the small white parcel at her side; probe-2 strip still reads
  strain -> lift parcel -> leap holding it. The watcher must re-ask the probe to confirm the second pass.
- Full inspect (`--times 0,1.5,3,5.5 --loop 8 --goals ...`): `## Goals: 9 of 9 PASS`, whole loop
  `no measured faults at any moment`, no POSSIBLE FAULTS; orbit re-rendered.
- Final `check_goals` (loop 8): `All checks: 26 of 26 PASS` (motion 12/12, seat 5/5, code check 0 errors).

### Goals (real lines, last check_goals run)
```
All checks: 26 of 26 PASS (with motion, seat and code checks)

## Goals: 9 of 9 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the iron weight shows big: 17 moments, minimum at t+3: shows 13.32% as big as the kanji (needs ≥ 8) [85/638 pixels]
  PASS the light parcel shows big: 17 moments, minimum at t+6: shows 11.29% as big as the kanji (needs ≥ 8) [72/638 pixels]
  PASS the learner sees the girl: 17 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the girl: 17 moments, e.g. t+0: nothing passes into it
  PASS the weight rests on the ground at rest (t+0 to t+1): 3 moments, e.g. t+0: iron-weight (dark brown/black #4d4d4d/#0d0d0d): touches the ground line (bottom of the kanji)
  PASS the weight rests on the ground again (t+4.5 to t+5.2): 2 moments, e.g. t+4.5: iron-weight (dark brown/black #4d4d4d/#0d0d0d): touches the ground line (bottom of the kanji)
  PASS the parcel rests on the ground at rest (t+0 to t+4.2): 9 moments, e.g. t+0: light-parcel (white/skin #fdf3c9/#e8d28a): touches the ground line (bottom of the kanji)
  PASS the parcel rests on the ground again (t+7.6 to t+8): 1 moments, e.g. t+7.8: light-parcel (white/skin #fdf3c9/#e8d28a): touches the ground line (bottom of the kanji)
```
- Seat goals 5 of 5 PASS, including `her left hand holds the parcel (t+5.3 to t+6.2)` at 0.013u
  (needs ≤ 0.025) and both weight-handle grips touching; snaps `none`. The two probe goals are not in
  this run (no model server); probe-1 was regenerated and visually confirmed as above.
