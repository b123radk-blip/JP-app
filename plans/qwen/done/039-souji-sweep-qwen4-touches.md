# Report: 039-souji-sweep-qwen4-touches

Card `w1399790` (掃除), scene `q-sweep`, loop 8 s, blind rerun of plan 037. Built from the plan alone; nothing from git
history or earlier reports/renders of this card was opened.

## What I changed

One file: `src/effects/vignettes/q-sweep.js` (the stub, replaced; ~90 lines). The catalog line in `src/effects/vcat-qw.js`
was already there and its cost is right (`pdc('guy2') + 5`), so it is untouched.

- **The man** `actor('guy2', ADULT * u)`, root at x 0.61, z 0.06, `rotation.y = -1.05`, `Idle` all loop, feet planted;
  he bows into each push (`bow(0.3 + 0.4 * lean)`) and nods at the clean floor (5.8-6.4).
- **The broom**: one `THREE.Group` named `broom` (pivot: the bottom of the handle) hung on `man.group` so it always moves
  with him, counter-rotated by the inverse of his yaw so its handle stays in the scene's x/y/z. Named solidProps `handle`
  (a cylinder, 0.008-0.010u radius, 0.62u long, #c8a070) and `bristles` (0.07 × 0.07 × 0.22u block, #d8b040, its bottom
  edge on the floor while it pushes). The handle leans up toward him at 70° off the floor.
- **Both hands on the handle every frame** with `grip` at two points up the pole (0.44u and 0.32u from the bristles),
  `r = 0.012u`, `toward` = the way from the man's root to the grip point. The aim is repeated three times per frame:
  see "Where I left the plan".
- **The dust**: a group named `dust` holding `many()` of 18 grey #8a8070 lumps at fixed spots from `rand(i, k)`, sliding
  left with the bristles, the last of it sliding on into the pan at 4.6-5.0, sinking at 5.0-5.4 and growing back at
  7.2-7.8 so the loop closes on its first frame.
- **The dustpan**: named solidProp, a 0.22 × 0.18u plate with a low back wall and a short handle, #3070c0, at x 0.26,
  z 0.27, tilted 20° toward the learner, open edge toward the man; still all loop.
- **The sparkle**: `burst` over the clean floor at 5.6-6.4.
- Beats: 0-1.0 rest; 1.0/2.0/3.0/4.0 four pushes (0.6 s pushing, 0.35 s lifting the bristles 0.03u and setting them down
  again); 5.0-5.4 the dust sinks into the pan; 5.4-6.2 the broom stood up beside him; 6.4-7.1 it comes back down to its
  rest pose; 7.2-7.8 the heap grows back.

## Where I left the plan, and why

1. **The handle's radius is 0.008-0.010u, not the plan's 0.012u.** With 0.012 the two `touches` goals pass everywhere,
   but the plan's own goal "nothing passes through him" then FAILs at t+2 to t+5.5 and t+6.5 ("model guy2 PASSES INTO
   mesh handle: 11 skin points inside it, near the bones FistR"): a fatter handle's bounding box reaches further round,
   and the last few skin points of the fist fall inside it. `try_value` confirmed both ways; at 0.008-0.010 all 13
   checks pass. The handle still reads as a broom handle.
2. **The grip aim is repeated three times per frame.** One `grip()` call aims the wrist twice and then twists the fist
   about its own forearm, which turns the fist's middle off the handle: the palm ended 0.016-0.023u from the surface at
   2-11 of the 36 moments, over the 0.015u the `touches` goals ask for, and the scan called the hand passing into the
   handle. Repeating the aim settles the fist's middle on the handle; the gap is then 0 (36 of 475 skin points within
   0.01u) at every moment.
3. **Both hands stay on the handle while he stands the broom up** (the plan says one hand). Releasing the left hand needs
   its grip amount to fade to 0 and back, and in that fade the repeated aim compounded into a 0.16u jump in one frame
   (a snap at t+5.83). Holding it with both hands reads the same (he lifts the broom upright and nods) and the motion
   check says `none` for snaps.
4. **The pushes are not the plan's 0.065u of heap each.** The goals need the bristles to move at least 0.1u between
   t+1.0 and t+1.6, so the first push is 0.10u and the other three 0.025/0.025/0.02u (the broom's total 0.17u), and the
   last of the heap slides on into the pan by itself at 4.6-5.0 (0.05u), so the heap moves 0.22u in all. The pushes are
   smaller than the plan's because `guy2`'s arm only reaches about 0.28u from the shoulder and both fists have to stay on
   the handle for the whole sweep: past about 0.17u of travel the fists leave the handle (the `touches` goals fail by
   0.02-0.04u at the far end of the sweep). The four pushes are still four visible beats — the lean into each one shows
   in the motion timeline (the head rolls 26-27° at t+1-1.3, 1.73-2.3, 2.73-3.3, 3.73-4.33).
5. **The handle leans 70° off the floor, not 55°**, for the same reach reason: at 55° the upper grip point lands almost
   on the man's shoulder (0.05-0.08u away), where the arm's IK folds and the palm misses the handle by 0.02u.
6. Smaller numbers: the man's root is at x 0.61 / z 0.06 (the plan: feet at x 0.72, z 0 — his feet end up at x 0.66 and
   0.75, z 0.01 and 0.12), and the heap starts at x 0.46 (the plan: 0.50), both to keep the fists on the handle.

Nothing else was changed; no other file was touched.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-sweep.js` — printed nothing.
- `npm test`:
  ```
  ℹ tests 73
  ℹ pass 72
  ℹ fail 0
  ℹ skipped 1
  content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
    0 pair(s) at or above 0.72
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-sweep$"`: `704 recipes, 0 cost mismatches`
- `node scripts/scene-lint.mjs src/effects/vignettes/q-sweep.js`: `## Code check: src/effects/vignettes/q-sweep.js: 0 errors, 0 warnings`
- `check_goals w1399790 --goals plans/qwen/goals/039-souji-sweep-qwen4-touches.json --loop 8` — **13 of 13 PASS**:
  ```
  ## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
    PASS the broom's head is on the floor while it pushes (t+1.1 to t+1.5): 1 moments, e.g. t+1.5: at [0.49, 0.03, 0.24] from 0,0,0
    PASS the broom's head is on the floor in the last push (t+4.1 to t+4.5): 1 moments, e.g. t+4.5: at [0.41, 0.03, 0.24] from 0,0,0
    PASS nothing passes through him (broom outside his body; his hands against the handle, not in it): 16 moments, e.g. t+0: nothing passes into it
    PASS the learner sees him: 16 moments, e.g. t+0: 98% visible (needs ≥ 85)
    PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
    PASS the dust ends in the pan (t+5 to t+5.2): 1 moments, e.g. t+5: at [0, 0, 0] from dustpan
  ## The whole loop, every 0.5 s from t+0 to t+7.5 (numbers only; the T ids differ from moment to moment)
    no measured faults at any moment
  ## Snaps (a part that jumps in one frame; checked every 0.03333 s from t-0.5 past the loop's wrap)
    none: everything moves smoothly, through the wrap and the strokes finishing
  ## Motion goals: 4 of 4 PASS
    PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
    PASS the dust is swept left toward the pan (t+0.9 to t+5): dust moves left 0.22u (needs ≥ 0.2; all of it: left (toward the kanji) 0.22)
    PASS the broom sweeps (its head moves back and forth) (t+1 to t+1.6): bristles moves 0.1u (needs ≥ 0.1; all of it: left (toward the kanji) 0.1)
    PASS the dustpan stays put (t+0 to t+8): dustpan drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+0)
  ## Seat goals: 3 of 3 PASS
    PASS his right hand holds (skin on the handle) the broom's handle: 36 moments, e.g. t+0: touching (36 of 475 skin points within 0.01u) (needs ≤ 0.015)
    PASS his left hand holds (skin on the handle) the handle lower down while he sweeps (t+0.8 to t+5.2): 21 moments, e.g. t+0.8: touching (24 of 475 skin points within 0.01u) (needs ≤ 0.015)
    PASS the dust shows (t+0.5 to t+4.8): 21 moments, e.g. t+0.5: 65% shows in the picture (needs ≥ 50); covered by dustpan, bristles
  ## Code check: src/effects/vignettes/q-sweep.js (scene q-sweep): 0 errors, 0 warnings
  ```
- `motion w1399790 --loop 8`: Snaps `none`. The beat timeline against the plan's beats:
  ```
  guy2: t+0-8: moves out and back (up to 0u)
  guy2 head: t+1-1.3: moves left (toward the kanji) 0.07, toward you 0.04, down 0.04; rolls 26° | t+1.73-2.3: 0.08u, 26° | t+2.73-3.3: 0.08u, 26° | t+3.73-4.33: 0.09u, 27° | t+4.73-5: back; rolls 27° | t+5.63-6.03: rolls 5° | t+6.47-6.97: rolls 5°
  guy2 right hand: t+1-2.3: moves left 0.1 | t+2.6-5: left 0.03, up 0.02 | t+5.4-6.13: right 0.17, toward you 0.08, up 0.05 | t+6.4-7.1: away 0.08, down 0.08
  guy2 left hand: t+1-2.3: left 0.11 | t+2.6-3.3: 0.02u | t+3.6-5: up 0.04 | t+5.53-6.17: right 0.17, up 0.04 | t+6.4-7.1: down 0.06
  broom, bristles: t+1-1.97: moves left 0.1 | t+2.6-2.97, t+3.6-3.97, t+4.6-4.97: out and back up to 0.03u (the lifts) | t+5.47-6.13: right 0.19, up 0.06 | t+6.4-7.1: down 0.06
  handle: like bristles; tips 16-17° while it is stood up and brought back
  dustpan: still
  dust: t+1-1.6: left 0.1 | t+4.6-5: left 0.05 (the last of it sliding into the pan) | t+5.47-6.13: right 0.19 (invisible: size 0)
  ```
  The plan's beats and times match: nothing moves 0-1.0; four pushes at 1.0/2.0/3.0/4.0 with a lean and a 0.03u lift
  between them; the dust on the pan at 5.0; the broom up at 5.4-6.2 with the nod at 5.6-6.0; it comes back down 6.4-7.1;
  the heap grows back 7.2-7.8 and the loop closes. The only difference in size is the pushes (see above).
- `seat w1399790` at t+0.5, 1.3, 3, 5.8, 7.5: `guy2 right hand to handle: touching`, `guy2 left hand to handle: touching`
  at every one of those moments; the man 96-102% of the kanji's height and 9-11% of the picture's width; the handle 64-66%
  of the kanji's height; the dustpan 17%; the dust 8% of the kanji's width. No fault lines.

## What I see in the render (each of the six views, one line each, and any fault left)

`plans/qwen/renders/039-souji-sweep-qwen4-touches.jpg` (front, right side, top, back-left, front-right, low front;
t+0.5 and t+1.5):

- **front**: the kanji 掃除 at the left, the man to its right holding the broom in both hands, the bristles on the floor
  just right of the grey heap, the blue dustpan further left — it reads as sweeping.
- **right side**: him from the side, the broom in front of him, the pan and the heap beyond; his body hides most of the
  dust from this angle, which is why the learner's view (front) is the one that matters.
- **top**: the heap, the pan and the bristles in a line along the floor, the man's head over them — the sweep's line is
  straight toward the pan.
- **back-left**: the man from behind-left, the handle up past his shoulder, the pan and the heap in front of him; nothing
  passes through his body.
- **front-right**: the best view of the story: he is bent into the push, the bristles at the heap, the pan ahead.
- **low front**: from just above the floor, the bristles, the dust and the pan lined up with the man behind them.
- Faults left: none measured. In the pictures I see nothing I would call a fault: the bristles' bottom edge is on the
  floor, the pan sits on the floor, the fists are against the handle (the palms on the near side, not round it), and the
  handle passes beside his body.

At t+5.8 (the learner's seat picture, `plans/qwen/renders/039-souji-sweep-qwen4-touches/t5.8-learner.jpg`) the heap is
gone into the pan, the sparkle is over it and he is standing the broom up and nodding — the "clean floor" beat reads.

**Nobody can test this in a headset from here.** What the user should check in Chrome on the Galaxy XR: that the two
fists read as holding the handle rather than floating next to it at 1:1 scale; that the dust and the pan are visible
enough from the seat (the seat numbers say the dust shows 65% of the picture area it needs, but it is small); and that
nothing in the scene reaches past the preview's edge.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

`node scripts/inspect.mjs w1399790 --times 0.5,1.5,3,5.8,7.5 --loop 8 --goals plans/qwen/goals/039-souji-sweep-qwen4-touches.json --out plans/qwen/renders/039-souji-sweep-qwen4-touches`
(exit 0):

```
## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
## The whole loop, every 0.5 s from t+0 to t+7.5 (numbers only; the T ids differ from moment to moment)
  no measured faults at any moment
No measured faults. Still look at the pictures: the numbers cannot see everything.
```

There is no POSSIBLE FAULTS section in this run — the list is empty. What it does report, for the record:

- `T1 model guy2: touches the ground line (bottom of the kanji)` ✓ feet on the floor.
- `T2 mesh handle ... carried or worn by T1 model guy2` and the same for `T3 mesh bristles` ✓ (the broom is parented to
  the man so it always moves with his hands).
- `T4 mesh dustpan: touches the ground line` ✓ (the tool also calls the dustpan "on model guy2" because their bounding
  boxes overlap on screen; it is on the floor, not on him).
- `Bodies passing into things: none` ✓ — including his hands against the handle.
- `T1 model guy2 right hand at [0.59,0.43,0.09]: nearest other thing T2 mesh handle 0u away (inside its box: touching or passing through)`;
  left hand 0.04u away ✓ both on the handle.
- From the seat: `T1 model guy2: 98% visible (2% behind the dust); shows 45% as big as the kanji`, `the bristles: 65%
  visible`, `the dustpan: 90% visible`, `the dust: 91% visible; shows 6% as big as the kanji`, `the kanji: 100% visible`.
- The dust is the smallest thing in the scene (6% of the kanji's size). It passes its `sees` goal (65% of the picture it
  shows in) and the heap does slide visibly, but if Opus wants the sweep to read faster from farther away, taller or
  bigger lumps are the thing to change — the plan says not to shrink anything, so I left the sizes as built.