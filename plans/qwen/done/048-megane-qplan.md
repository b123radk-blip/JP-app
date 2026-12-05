# Report: 048-megane-qplan.md (眼鏡, word card w1577670, scene `q-glasses-qp`)

## What I changed

- **`src/effects/vignettes/q-glasses-qp.js`** — replaced the stub with the scene, exactly as the plan describes it:
  - grandpa (`actor('grandpa', ADULT * u)`) at `B.maxX + 0.45u, floor, 0.05u`, `rotation.y = 0`, never walks; the beat
    comment block is at the top of the file.
  - the glasses: a `THREE.Group` named `glasses`, pivot in the middle between the lenses; two `G.torus(0.05 * gu,
    0.013 * gu)` rings at x ±`e.apart / 2 * gu` (= 0.071u), no rotation, no panes, named `lensL` (−x) and `lensR` (+x),
    separate meshes; ONE `frame` mesh (`mesh(merge([bridge, templeL, templeR]), solid(0x20242c, 0.25))`) of `G.poly`
    tubes of radius `0.011 * gu`: the bridge between the rings' inner edges (±0.014u) and two temples from the rings'
    outer edges (`e.half * gu` = 0.128u) back to about (±0.15u, +0.015u, −0.13u).
  - placement: `grandpa.onEyes(glasses, group, { out: 0.22 })` copied into the scratch pose **F** every frame after
    `pose` and the head moves, then either the direct `lerp(CHEST, F, T.up)` / slerp (t < 2.2 and t ≥ 5.6, CHEST =
    (0.441, 0.42, 0.17) with an identity quaternion) or `onEyes(glasses, group, { out })` with
    `out = 0.22 * (1 - T.on + T.off)`; `grandpa.hold` is never called — the hands follow the glasses with `grip` on
    each frame's outer end (`glasses.localToWorld(±ex, 0, 0)`, `ex = cx + ro`), `toward` from the hand to the pivot,
    r `0.01 * u`, amount `hk`.
  - beats exactly as written: `timeline(v, { up: [1.4, 0.8, 'out'], on: [2.2, 0.7], off: [5.0, 0.6], down: [5.6, 0.7] })`,
    `clear`, `hk`, `look`, `nod`; the head order `turn('Head', 0.12 * look, -0.3 * look, 0)` then
    `turn('Head', 0.25 * nod)` (no `grandpa.nod`); two `burst(u, { s: 0.035, color: 0xffffff })` popped with
    `bump(v, 3.1, 0.5)` at the upper-outer rim of each ring; the glyph wobble
    `stage.glyph.rotation.z = 0.055 * (1 - clear) * Math.sin(Math.PI * v / 2)`; `const v = A.u < 0 ? 0 : A.v`.
  - Nothing else in the scene code was changed; no new files, no new imports beyond the list the plan gave.
- **`src/effects/vcat-qw.js`** — the `q-glasses-qp` line: description rewritten to the scene I built, and the cost
  `pdc('grandpa') + 4` → `+ 5` (the cost check said the scene builds 17 dc, 16 were declared).

## Where I left the plan, and why

Nowhere in the code: every position, size, name and beat is the plan's. Two seat goals still FAIL and I did not
"fix" them by changing the art, because both are unattainable for spectacles that sit on this model's face (numbers
below). I did make one measurement-driven deviation of notation only: the ring's outer edge is `ex = cx + ro` (the
plan's `0.128u`) and the temples start there, instead of the literal `0.128 * u` / `e.half * gu`, so the grip ends and
the frame stay on the ring whichever way `cx`/`ro` are tuned. With the plan's values `ex` is 0.1278u, the plan's number.

**`big` (≥ 5% of the kanji's box area, t 2.2-3): 3% — cannot be reached with the rings over his eyes.**
- On this word card the kanji's picture box is two glyphs wide (35.5 x 22.4 of the 100 x 100 picture), so the
  denominator is about twice what it is on a single-kanji card: the same prop scores half of `min` here.
- The plan's glasses (0.256 x 0.113u) show 6.8 x 3.7 = **3.1-3.3% box area** (16.5% of the kanji's *height*).
- `try_value` with fatter/bigger rings (`G.torus(0.065 * gu, 0.016 * gu)`, ro 0.081) raised it to **4%** at t+2.5 and
  left it at 3% at t+3 (while worn), and it made `apart` worse (the two ring boxes overlap by 0.6 instead of 0.2). To
  reach 5% while worn the rings would have to be about 1.6x the plan's area, i.e. ~0.33u wide on a 0.26u-wide face with
  a very fat wire — sunglasses, not spectacles. I kept the plan's proportions.

**`apart` (`lensL`/`lensR` ≥ 2 apart on the picture, t 2.2-3.7): 0.2 — impossible while the rings are over his eyes.**
- The rings' inner edges are 0.028u apart by the plan's own arithmetic, which is 0.2 of the picture's 100 units here
  (each ring is 2.2-2.3 units wide, so they are plainly two rings on the picture, not a blob — but the gap number is
  small because the whole prop occupies only 6.8 x 3.7 of 100 x 100).
- The gap is bounded by the eye spacing: `e.apart / 2 * gu` puts the lens centres on his eyes at ±0.071u, and any
  widening of the gap needs the centres further out, which puts the wire across his eyes.
  `try_value` with the centres at ±0.105u: `apart` 0.2 → **1.8** (still short of 2, needing ~±0.109u), but
  `sees grandpa eyes` collapsed **76% → 16%** ("covered by lensL, frame, lensR") and `clear grandpa` started failing
  ("model grandpa PASSES INTO mesh lensR … near the bones Head", t+3 to t+5). So `sees`, `apart` and `big` cannot all
  pass; I kept the two the plan and the `wear-on-head-or-face` skill call decisive (the eyes must show through the
  rings, nothing may pass into him) and left `apart` failing.
- For reference, `read-from-the-seat`'s own default for two things that must not read as one blob is a gap of **0.5**,
  not 2; at 0.5 this scene would pass. I did not edit the goals file.

## Checks (the real last lines of each)

- `node --check src/effects/vignettes/q-glasses-qp.js` and `node --check src/effects/vcat-qw.js`: nothing printed.
- `npm test`:
```
ℹ tests 75
ℹ pass 74
ℹ fail 0
ℹ skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
- `node scripts/check-piece-costs.mjs vignette "^q-glasses-qp$"`:
```
707 recipes, 0 cost mismatches
```
- `motion` / `check_goals` — Snaps: `none: everything moves smoothly, through the wrap and the strokes finishing`.
  Beat timeline against the plan's beat list, line by line:
  - 0-1.4 still, head turned to the kanji (a static pose, so no motion line) — `grandpa: still` ✓
  - 1.5-1.8 head turns back to the learner 18° (`look` falls 1.5-1.8) ✓
  - 1.4-2.2 up: `glasses … t+1.4-1.93: moves up 0.21, toward you 0.13, right 0.06; turns 10°`, both hands up 0.17 ✓
  - 2.2-2.9 on: `glasses … t+2.27-2.83: moves away 0.18` (out 0.22 → 0, onto the nose) ✓
  - 2.9-3.5 he lets go: both hands `t+3.03-3.5: moves down 0.37 / 0.34` ✓
  - 3.0-3.6 the flash: the two bursts are not in the timeline (they are unnamed `flies`); measured at t+3.3 both white
    meshes are there, 0.03 x 0.04u, at [0.38, 0.68, 0.14] and [0.57, 0.66, 0.11] — the upper-outer rim of each ring,
    outside his eyes (eyes at x 0.47) ✓
  - 3.6-4.5 he sees it: `grandpa head … t+3.7-4.6: moves out and back (up to 0.01u, 27°)` (the turn to the kanji plus
    the nod, and the glasses carried with it) ✓
  - 4.6-5.0 hands back, 5.0-5.6 off, 5.6-6.3 down: both hands `t+4.6-6.27: moves toward you 0.16-0.17, up 0.15`,
    `glasses … t+5.03-6.27: moves down 0.22, toward you 0.07` ✓
  - 6.3-8 back to the start: `grandpa head … t+6.3-6.7: turns 19°`; `look`, `hk`, `clear` are all back to their t 0
    values at t 8 and the wrap has no snap ✓
- `node scripts/orbit.mjs w1577670 --times 0.5,2.6,3.4,5 --out plans/qwen/renders/045-megane.jpg` → wrote the sheet.
- `node scripts/inspect.mjs w1577670 --goals … --loop 8 --times 0.5,1.8,2.6,3.2,3.9,5,6.6 --out plans/qwen/renders/045-megane`
  (report and pictures in `plans/qwen/renders/045-megane/`).

### Goals (pasted from the last run)

```
## Goals: 5 of 6 PASS
  PASS the learner sees grandpa: 21 moments, e.g. t+0: 93% visible (needs ≥ 80)
  PASS the learner sees the kanji: 21 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he holds the glasses in front of his chest at the start (t+0 to t+1.3): 3 moments, e.g. t+0: at [-0.03, 0.03, 0.14] from grandpa chest
  FAIL the glasses show big while he holds them in front of his face (t+2.2 to t+3): fails at t+2.5 to t+3 of 3 moments; t+2.5: shows 3% as big as the kanji (needs ≥ 5)
  PASS the glasses are right over his eyes while he wears them (t+3 to t+4.5): 6 moments, e.g. t+3: 0u apart (needs ≤ 0.09)
  PASS nothing passes into grandpa (the glasses on his face are his): 21 moments, e.g. t+0: nothing passes into it

## Motion goals: 7 of 7 PASS
  PASS moves smoothly: no snaps, the loop ends where it starts
  PASS nothing slides by itself / the body works with the hands / tools go and come back
  PASS the glasses come up from his chest to his face (t+1.4 to t+2.2): moves up 0.22u (needs ≥ 0.15)
  PASS the glasses stay on his face while he looks at the learner (t+3 to t+3.6): drifts 0.01u, turns 1° (needs ≤ 0.05u, ≤ 5°)
  PASS the glasses go back down to his hands (t+5.6 to t+6.3): moves down 0.23u (needs ≥ 0.15)

## Seat goals: 4 of 5 PASS
  PASS his right hand holds the glasses' end while he lifts them and puts them on (t+0.2 to t+2.9): touching
  PASS his left hand holds the other end too (t+0.2 to t+2.9): 0.009u from skin to surface
  PASS his right hand holds them again while they come off (t+5.1 to t+6.3): touching
  PASS his eyes show through the two lenses (t+3 to t+3.7): 76% shows in the picture (needs ≥ 60)
  FAIL two separate lenses, not one blob (t+2.2 to t+3.7): fails at 11 of 11 moments; t+2.2: 0.2 apart on the picture (needs ≥ 2)

## Code check: 0 errors, 0 warnings
```

## What I see in the render (`plans/qwen/renders/045-megane.jpg`, six angles)

- **front, t+0.5**: grandpa stands right of the big 眼鏡, both fists at his chest holding the spectacles by their ends,
  the two rings facing you; his head is turned toward the writing. No fault.
- **right side, t+0.5**: he is in profile at his chest hold; the temples run back from the rings; nothing floats and
  his feet are on the ground line.
- **top / back-left, t+2.6**: he wears the spectacles, the temples ending at his ears; the head is over the shoulders,
  no part inside another.
- **front-right, t+3.4**: hands down at his sides, the spectacles on his nose, the eyes showing through both rings.
- **low front, t+5**: his hands are back on the ends and the glasses have just left his face, still squared to you.
- The orbit sheet's framing cuts the kanji in some tiles (review camera only, not a fault). The learner's view in
  `overview.jpg` / `overview-2.jpg` is the one that matters: at t+1.8 you see two round rings held up in front of his
  face, at t+2.6-3.9 they are on his face, at t+6.6 they are back at his chest. It reads as 眼鏡.
- The kanji's wobble (±3°, which `motion` does not track) is visible as a slow tilt between the t+0.5 and t+6.6
  learners' views; the two lens flashes at t+3.1-3.6 are small white stars on the rings' upper-outer rims (measured
  0.03-0.04u across; the plan's `s: 0.035`).

## Inspection (the last run)

`No measured faults.` — the whole-loop scan (every 0.5 s from t+0 to t+7.5) lists none, and `faults.jpg` has no tiles
("no fault close-ups: no measured faults"). Concretely, from `report.txt`:

- `T1 model grandpa: touches the ground line`; `T2 frame`, `T3 lensL`, `T4 lensR: is on T1 model grandpa (worn or held)`
  — nothing floats and nothing is sunk.
- `Bodies passing into things: none` (the plan's known blockout faults, `grandpa PASSES INTO glasses` near the fists
  and the head, do not occur: the built glasses are three thin wires with air between them, and the hands grip the
  frame's outer ends, not their middle).
- Hands: at t+0.5 the right hand is 0.02u from `frame` and the left 0.04u; `seat` says the right palm is *touching*
  (102 of 475 skin points within 0.01u) and the left 0.009u from the surface — the glasses rest against the palms, not
  inside the fists (`held.jpg` tiles 1-9 confirm it from three sides).
- From the learner's seat: `grandpa 93% visible` (the plan's blockout worry about 5.6-5.75, 79%, does not happen with
  three wires: he never drops below 91%), `the kanji 100% visible`, the glasses 94% visible.
- One number worth flagging, not a fault: at t+2.6, while the glasses are still sliding onto his nose, only 2% of his
  eyes show (the wire crosses them for a moment); from t+3.0 (worn) it is 76%, which is what the `sees` goal window
  measures.