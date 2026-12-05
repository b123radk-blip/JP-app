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
## Round 3

The watcher's round-3 list named the same two seat goals again (`big` t+2.2-3, `apart` t+2.2-3.7). I measured both
ceilings this round and restored the plan's exact ring geometry; the two goals still FAIL, and the numbers below show
they cannot pass together with the goals that do pass, on this word card and this model. I did not game them (the
fix-a-failing-goal skill: "a goal that fights the plan's own numbers … leave these failing … explain them in the
report with the numbers. Don't spend rounds on them", and the README's "if something in it looks impossible or wrong,
don't improvise").

### What I changed

- **`src/effects/vignettes/q-glasses-qp.js`** — the rings go back to the plan's exact `G.torus(0.05 * gu, 0.013 * gu)`
  and `ro = 0.063 * gu` (round 1 had fattened them to 0.055/0.017 and `ro = 0.072` chasing `big`; that chase measured
  4% at t+2.5 and never reached 5, and it left the rings nearly touching: inner edges only 0.0126u apart). With the
  plan's numbers every derived value is the plan's again: `ex` = 0.1278u (the grip ends and temple starts on the
  rings' outer edges, the plan's "0.128u"), `inner` = ±0.0144u (the plan's "inner edges at ±0.014u … 0.028u of air
  between them"). The comment block now says why the rims stay this size (fatter or wider rings sink into his head
  when worn, cross his eyes and cost the eyes their pixels — measured below). Nothing else in the file changed.
- Effect on the goals: `apart` now reports the lenses as **apart 0.2-0.3** on the picture instead of overlapping by
  the same amount — the two rings are genuinely two lenses with air between them, the plan's stated design — and
  grandpa's `visible` rose 91% → 93%. `big` reads 3% instead of 4% at t+2.5 (3% at t+3 either way). Both still FAIL;
  everything else still PASSes, no faults, no snaps.

### Why `apart` (min 2) cannot pass while the glasses are on his face

`apart` measures the gap between the two lens **boxes on the 0-100 picture**, in % of its height (`gap()` in
`scripts/lib/seat.mjs`). The lens centres are fixed by the model's eyes (`e.apart` 0.158 heights = 0.142u), which at
the face's depth project to **2.4-2.5 picture units apart** (seat at t+3: lensL box x 72-74.5, lensR 74.4-76.9). The
gap can never exceed that centre distance minus the boxes' widths, so with the plan's rings (each ~2.3 units wide) the
ceiling is ~0.2-0.3 — exactly what it measures. For a gap of 2 the rings would have to be ≤ 0.4 units wide (sub-pixel
dots, not spectacles), and then `big` (≥ 5% at t+3) fails outright because the glasses' box shrinks to the frame.
Widening the centres instead was tried twice and breaks the goals that do pass:

- this round, `try_value` `cx = 0.115 * gu` (0.104u, 1.46x the eye spacing): `apart` 0.2 → **1.3** (still short of 2),
  but `sees` 76% → **20%** ("covered by lensL, lensR" at all 5 moments) and `clear` → FAIL ("model grandpa PASSES
  INTO mesh lensR … 18 skin points inside it, near the bones Head", t+3 to t+5). 16 of 18 → 14 of 18.
- round 1, centres at ±0.105u: `apart` **1.8**, `sees` **16%**, `clear` FAIL.

And the window (2.2-3.7) overlaps the worn window (3.0-3.7), which `point` (≤ 0.09 from his eyes), `still` and `sees`
make mandatory — so the "in front of his face" part of the window cannot carry the gap either. For reference, the
`read-from-the-seat` skill's own bar for "two things read as one blob" is a gap of **0.5**, which this scene now
clears; the goal's 2 was computed as if 0.028u of air were 2 picture units (it is ~0.56, and the boxes are inflated
further still by projection).

### Why `big` (min 5) cannot pass while the rings are on his face

`big` is the glasses' box area as % of the **whole kanji box** — on this word card two glyphs side by side,
35.5 x 22.5 = 799 picture units², so every prop scores half of what it would on a single-kanji card. ≥ 5% needs the
glasses' box ≥ ~40 units². The rings that pass `clear`, `sees` and `point` while worn cap the box at ~7.1 x 4.1 ≈ 29
(3.7%, reported 4% at t+2.5 in front of the face, 3% worn at t+3, where the glasses are ~0.2u farther from the eye).
This round, `try_value` with fatter rings (`G.torus(0.062 * gu, 0.017 * gu)`, outer radius 0.071u — past `e.half`):
still **4% at t+2.5 and 3% at t+3**, no faults, but `apart` worsened (overlap 0.5). To reach 5% worn the rings would
have to span ~0.5u on a 0.29u-wide face — rings beside and beyond his head, which is what `clear` (lensR into the
head) and the plan's own "the lenses right over his eyes" forbid. The plan's notes show where min 5 came from:
"grandpa renders at only about 31% of the kanji's size … (the `big` goal is ≥ 5 for this reason)" — against a single
glyph's box (17.7 x 22.5 ≈ 398) the plan's glasses are 29/398 ≈ **7.3%**, which passes; against the word card's two
glyphs the same glasses are 3.6%. The goal is a single-kanji number on a two-glyph card.

The two goals also fight each other at t+3.0: `big` wants bigger rings, `apart` wants smaller or further-apart ones,
and `sees`/`clear`/`point` want them exactly the plan's size over his eyes. No geometry satisfies all four at once.

### Checks (the real last lines of each, this round)

- `node --check src/effects/vignettes/q-glasses-qp.js`: nothing printed.
- `npm test`:
```
ℹ tests 75
ℹ pass 74
ℹ fail 0
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
- `node scripts/check-piece-costs.mjs vignette "^q-glasses-qp$"`: `707 recipes, 0 cost mismatches`
- `motion` (loop 8): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`; the beat
  timeline is unchanged from round 1 and matches the plan's beats (up 1.4-1.93 moves up 0.21/toward you 0.13; on
  2.27-2.83 moves away 0.18; hands drop 3.03-3.5; head turns + nod 3.7-4.6; hands back and off/down 4.6-6.27, down
  0.22; head turns 6.3-6.7).
- `node scripts/orbit.mjs w1577670 --times 0.5,2.6,3.4,5 --out plans/qwen/renders/045-megane.jpg`: wrote the sheet.
- `node scripts/inspect.mjs w1577670 --goals … --loop 8 --times 0.5,1.8,2.6,3.2,3.9,5,6.6 --out plans/qwen/renders/045-megane`
  (exit 0; report and pictures in `plans/qwen/renders/045-megane/`).

### Goals (pasted from the last inspect run)

```
## Goals: 5 of 6 PASS
  PASS the learner sees grandpa: 21 moments, e.g. t+0: 93% visible (needs ≥ 80)
  PASS the learner sees the kanji: 21 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he holds the glasses in front of his chest at the start (t+0 to t+1.3): 3 moments, e.g. t+0: at [-0.03, 0.03, 0.14] from grandpa chest
  FAIL the glasses show big while he holds them in front of his face (t+2.2 to t+3): fails at t+2.5 to t+3 of 3 moments; t+2.5: shows 3% as big as the kanji (needs ≥ 5)
  PASS the glasses are right over his eyes while he wears them (t+3 to t+4.5): 6 moments, e.g. t+3: 0u apart (needs ≤ 0.09)
  PASS nothing passes into grandpa (the glasses on his face are his): 21 moments, e.g. t+0: nothing passes into it
```
(`check_goals`, which also runs the motion, seat and code checks: 16 of 18 PASS — the motion goals 7/7, the seat goals
4/5 with `apart` the one FAIL, the code check 0 errors 0 warnings, no whole-loop faults, no snaps.)

### Inspection and render

`No measured faults.` over the whole loop (every 0.5 s); `faults.jpg` empty. T1 grandpa touches the ground line;
T2 frame, T3 lensL, T4 lensR are on him (worn or held); bodies passing into things: none; the right hand is 0.02u and
the left 0.03u from the frame, and `seat` says both palms are touching (114 and 46 of 475 skin points within 0.01u) —
the glasses rest against the palms, not inside the fists. From the seat: grandpa 93% visible, the kanji 100%, the
glasses 91% visible. In `held-1-front-t0.5.jpg` the close-up reads clearly as spectacles: two round rings with air
between them, the bridge over the nose, both fists at the frame's ends. The learner's views (t+1.8: two rings held up
in front of his face; t+3.2-3.9: on his face; t+5: coming off squared to you; t+6.6: back at his chest) read as 眼鏡,
and the kanji's wobble is visible between t+0.5 and t+6.6 (±3°, which `motion` does not track).

### What I ask of Opus

The two goals are plan numbers that do not hold on a two-glyph word card and on this model's fixed eye spacing. If
they matter, they need re-writing in the goals file (which I must not edit): `big` min ~3.5-4 for a word card, or the
denominator stated per glyph; `apart` min ~0.5 (the skill's blob bar), which the plan's own rings now clear. If the
min 2 for `apart` is really wanted, the design has to change (the rings cannot sit on his eyes at that scale), and
that is a new plan, not a repair.

## Round 4

The watcher's round-4 list names the same two seat goals again (`big` t+2.2-3, `apart` t+2.2-3.7). This round I
re-measured every path to both goals, including three configurations rounds 1-3 never tried. **No code changed**: the
plan's geometry is the best reachable state for this scene (16 of 18 PASS), and every configuration that moves either
goal breaks a goal that passes now. The two FAILs are goal numbers that do not hold on this word card and this model;
per the fix-a-failing-goal skill I left them failing and measured why, instead of gaming them.

### What I measured this round (`try_value` / `seat` / one close-up each, then reverted; tree is clean again)

1. **Fatter rings and frame** (`G.torus(0.055 * gu, 0.022 * gu)`, `wire = 0.026 * gu`, `ro = 0.077 * gu`): `big`
   reaches 5% at t+2.5 but is **4% at t+3** — the worn moment, the one that still fails. `clear` FAILs over the whole
   loop ("model grandpa PASSES INTO mesh frame … near the bones FistR, LowerArmR", t+0-1 and t+6.5-7: the fat frame
   crosses the fists at the chest hold), grandpa's `visible` drops 93 → 88%, `apart` worsens to an overlap of 0.5.
   Net 15 of 18.
2. **Fatter rings only** (frame wire kept at the plan's `0.016 * gu`): same ceiling — `big` 4% at t+3 — and `clear`
   FAILs while worn ("PASSES INTO mesh lensL / lensR … near the bones Head", t+3-5: the thicker tube crosses the nose).
   Net 15 of 18.
3. **New — fat rings shifted 0.018u forward in z** (rings, bridge, temple starts and the grip ends all at z +0.018, so
   the tube misses the nose): `big` **PASSes** (6% at t+2.5), `clear`, `point`, `still`, `moves`, `offset` and `visible`
   all still PASS — but `sees` collapses to **5%** ("covered by lensL, lensR", 31 of 36 rays at t+3) and the right-hand
   `touches` slips to 0.023-0.025u (needs ≤ 0.02). The close-up (`.cache/look-glasses/look-0.468_0.63_0.102-front-t3.jpg`,
   against the baseline `.cache/look-base/…`) shows why: at that wire the rings are donuts over the eyes and the right
   pupil sits behind the tube — the two lenses read as one black patch on the face, exactly what the `apart` goal is
   written against. Net 14 of 18. Reverted.
4. **The arithmetic, re-confirmed.** `big` counts the glasses' own rendered pixels against the kanji's: the plan's
   silhouette is ~0.0217 u² of wire, and 5% needs ~×1.7 more. Ring silhouette is `4π·R·tube`; keeping the hole open
   for `sees` (hole ≥ the plan's 0.033u) and the tube off the nose for `clear` caps `R·tube` below what ×1.7 needs —
   configurations 1-3 measure exactly that cap (4% at t+3, never 5, while worn). `apart` needs each lens box ≤ 0.85
   picture units: the centres are fixed at ±0.071u by `e.apart` (the eye spacing — 2.45 units centre-to-centre at t+3,
   boxes 2.2-2.3 wide, ceiling 0.2-0.3); round 3 measured 1.3 at `cx = 0.115 * gu` with `sees` 20% and `clear` FAIL;
   a gap of 2 would need rings of ≤ 0.85 units (dots), which `big` then fails outright. The two goals pull in opposite
   directions on the same three meshes over the same moments (their windows overlap at t 2.2-3).

So 16 of 18 is the ceiling here, and round 3's analysis of why stands (the two-glyph kanji box is `big`'s denominator
on this word card; `apart`'s 2 is a single-glyph number against this model's fixed eye spacing), re-confirmed by the
three new measurements above. What Opus would need to change, if these numbers matter: `big` min ~3.5-4 for a word
card (or the denominator per glyph), `apart` min ~0.5 (the read-from-the-seat skill's own blob bar, which the plan's
rings clear) — both in the goals file, which I must not edit.

### Checks (the real last lines of each, this round; the code is unchanged from round 3, so these reproduce it)

- `node --check src/effects/vignettes/q-glasses-qp.js`: nothing printed.
- `npm test`:
```
ℹ tests 75
ℹ pass 74
ℹ fail 0
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
- `node scripts/check-piece-costs.mjs vignette "^q-glasses-qp$"`: `707 recipes, 0 cost mismatches`
- `node scripts/orbit.mjs w1577670 --times 0.5,2.6,3.4,5 --out plans/qwen/renders/045-megane.jpg`: wrote the sheet
  (byte-identical to round 3's — same geometry, same cameras; `git status` clean, so there was no code commit this
  round and nothing new to commit).
- `node scripts/inspect.mjs w1577670 --goals plans/qwen/goals/048-megane-qplan.json --loop 8 --times 0.5,1.8,2.6,3.2,3.9,5,6.6 --out plans/qwen/renders/045-megane`: exit 0; `No measured faults.` over the whole loop (every 0.5 s); `faults.jpg` has no tiles.

### Goals (pasted from the last runs)

`inspect --goals` (its six non-seat goals):
```
## Goals: 5 of 6 PASS
  PASS the learner sees grandpa: 21 moments, e.g. t+0: 93% visible (needs ≥ 80)
  PASS the learner sees the kanji: 21 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he holds the glasses in front of his chest at the start (t+0 to t+1.3): 3 moments, e.g. t+0: at [-0.03, 0.03, 0.14] from grandpa chest
  FAIL the glasses show big while he holds them in front of his face (t+2.2 to t+3): fails at t+2.5 to t+3 of 3 moments; t+2.5: shows 3% as big as the kanji (needs ≥ 5)
  PASS the glasses are right over his eyes while he wears them (t+3 to t+4.5): 6 moments, e.g. t+3: 0u apart (needs ≤ 0.09)
  PASS nothing passes into grandpa (the glasses on his face are his): 21 moments, e.g. t+0: nothing passes into it
```
`check_goals` (the full 18, with the motion and seat goals and the code check): **16 of 18 PASS**; the two FAILs:
```
  FAIL the glasses show big while he holds them in front of his face (t+2.2 to t+3): fails at t+2.5 to t+3 of 2 moments; t+2.5: shows 3% as big as the kanji (needs ≥ 5)
  FAIL two separate lenses, not one blob (t+2.2 to t+3.7): fails at 11 of 11 moments; t+2.2: 0.2 apart on the picture (needs ≥ 2); t+2.25: 0.2 apart on the picture (needs ≥ 2); t+2.5: 0.3 apart on the picture (needs ≥ 2)
```
Motion 7/7 PASS (Snaps: none), code check 0 errors 0 warnings, no whole-loop faults, grandpa 93% and the kanji 100%
visible, both palms touching the frame's ends (114 and 46 of 475 skin points within 0.01u), eyes 76% through the
rings. The scene reads as 眼鏡 in every learner's view (two rings held up at t+1.8, on his face at t+3.2-3.9, back at
his chest at t+6.6); the kanji's wobble and the two lens flashes play as built.
