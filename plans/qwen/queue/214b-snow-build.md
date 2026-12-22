> **Build from Qwen's own plan** (planning task 214-plan-snow.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `snow-ring` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['snow-ring'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/214b-snow-build.layout.json
Wait: 214b-snow-build-obj-snow-ring.md
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!214)\d+b?-(?:plan-)?snow
Reviewer: local
Model: glimmer-basalt-mix
Card: w1386500
# Plan 214: 雪 "snow; snowfall" (card w1386500), scene `q-snow` built new

Inspect: --loop 8

The word card is there. Write the body of the stub `src/effects/vignettes/q-snow.js` (it is registered already).
Its line in `src/effects/vcat-qw.js` (`'q-snow': VM(...)`): new description, models `['shiba']`, and the cost so
`check-piece-costs` passes (the shiba is 6 draw calls; the snow patches, rings and flakes are kit shapes, one
draw call each pool). Goals: `plans/qwen/qplans/214-snow/goals.json`; the checked layout:
`plans/qwen/qplans/214-snow/layout.json` (the scene is this layout, alive). Read `plans/qwen/CHEATSHEET.md` first.
The card's recipe already gives `backdrop: "sky:snow"`: keep it, so the falling snow reads against a snowy sky.

**The idea a child should get:** a shiba dog trots through falling snow. White snow builds up on its back, head
and tail while it waits. Then it shakes hard and sends the snow flying in rings, and trots back, dusted again.
The whole scene is white flakes falling all around it: that is snowfall.

## Ideas
1. A fox bounds into a deep white field and sinks to its chest, sending white puffs up around it. It wriggles free, shakes hard, and bursts of white fly off its back and tail. The fox stands coated in white as white flakes keep falling around it. Scores: instant 3, story 3, life 3, new 3, sense 3 = 15
2. A shiba dog trots across a bare field while white flakes fall all around it. Flakes land on its back, head and tail, and it stops, shakes hard, and sends them flying in a ring. It trots on and is dusted white again from head to tail as flakes keep falling. Scores: instant 3, story 2, life 3, new 3, sense 3 = 14
3. A tall cone-shaped tree stands alone in the middle as white flakes fall and begin to stick to its top edges. The white layer thickens on every branch until the branches sag under the weight and flakes slide off in sheets. The tree is coated in white again as flakes keep falling and settling on it. Scores: instant 3, story 3, life 2, new 3, sense 3 = 14

**Pick: idea 2**

Settled: idea 2 (tested on a fresh model before the plan)

Payoff: 4.3: the shake reaches its widest ring (snowRingLarge) and the dog stands clear of the white it shook off; from
4.3 to 5.0 the shake settles and the dog is back upright, while flakes keep falling around it.

**Child test:** white flakes fall everywhere and a dog gets coated in white, then shakes it off: it is snowing.

Verb: none

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the dog | `shiba` model, height 0.5u | feet on the ground (y 0), z 0.05, trotting along x (see Timing) |
| snow on its back | `snowBack` (white ball, r 0.065u) | on its back, y 0.36, tracking the dog's x (see Timing) |
| snow on its head | `snowHead` (white ball, r 0.05u) | on the forehead, ahead of the ears, bottom y 0.45, tracking the dog's x |
| snow on its tail | `snowTail` (white ball, r 0.04u) | at its tail tip, bottom y 0.34, tracking the dog's x; `flies` |
| the shake rings | `snowRingSmall` (r 0.20), `snowRingMid` (r 0.32), `snowRingLarge` (r 0.44): 12 white spheres each, r 0.03u, in a flat ring in the xy plane | centred on the dog at (0.95, 0.30, 0.28) during the shake only |
| the falling flakes | `flake0` to `flake7` (white balls, r 0.022-0.032u) | fall from y 1.35 to y 0.04 at their own x and z, on staggered cycles (see Timing) |

No people, no ground markers, nothing in front of the kanji. The dog is the biggest thing on screen.

## Timing (loop 8 s, `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

The dog's keys (t, x, y, z, turn in degrees, pitch, roll; turn 90 faces +x, -90 faces -x):

- 0.0 to 0.3: `Idle` at x 0.25 (the loop opens on Idle, as it closes). 0.3 to 2.0: `Walk`, trotting from x 0.25
  to x 0.95 (turn 90). Flakes fall all loop.
- 1.1 to 3.6: `snowBack` grows in on the dog (hidden before 1.1); `snowHead` from 1.7; `snowTail` from 2.3.
  The patches sit on the dog's surface, never sunk into it, and track its x every frame (back: dog x, bottom y 0.36,
  z 0.05; head: dog x + 0.34 while facing +x, dog x - 0.34 while facing -x, bottom y 0.45, z 0.05, on the forehead
  ahead of the ears, so no ear skin is inside it and it touches the forehead; tail: dog x - 0.38 while facing +x, dog x + 0.38 while facing -x
  (0.63 at t+7.2, while it trots back facing -x), bottom y 0.34, z 0.05, clear of the tail fur). `snowTail` is
  `flies` (it rides the raised tail tip in the air).
- 2.0 to 3.6: `Idle`, standing still at x 0.95 while the white builds up.
- 3.6 to 5.0: the shake. `Idle` clip, roll alternates 0 to -12 to +12 degrees every 0.2 s (keys at 3.8, 4.0, 4.2,
  4.4, 4.6, 4.8), back to 0 at 5.0. The snow patches hide at 3.6 (they are shaken off). The rings show in
  sequence: `snowRingSmall` 3.6-4.35, `snowRingMid` 3.85-4.65, `snowRingLarge` 4.15-4.95, each growing from its
  small radius to its full radius while it shows (all three `userData.flies = true`).
- 5.0 to 5.8: `Idle`, standing clear, upright.
- 5.0 to 6.6: the patches grow back on it (`snowBack` and `snowHead` back by 6.3, `snowTail` by 6.6) as flakes
  keep falling: dusted again.
- 5.8 to 7.2: `Walk` back from x 0.95 to x 0.25 (turn -90).
- 7.2 to 8.0: `Idle` at x 0.25, patches hide again from 7.15, then the dog turns back to 90 at 8.0 so the loop
  closes exactly where it started.

Flakes: each `flakeN` falls straight down from y 1.35 to y 0.04 in about 1.2 s at its fixed x/z (flake0 x 0.38
z 0.22; flake1 x 0.55 z 0.32; flake2 x 0.72 z 0.14; flake3 x 0.88 z 0.28; flake4 x 1.04 z 0.18; flake5 x 1.18
z 0.34; flake6 x 0.47 z 0.30; flake7 x 0.95 z 0.24), then hides for about 0.8 s and falls again. All flakes
`userData.flies = true`. The built scene should use one `many()` pool per fall cycle if easier, but the positions,
radii and stagger above are what the layout checks.

## Code notes

- One animal only: `const dog = createModel('shiba', { height: 0.5 * u })`. Every frame: `dog.pose(clip, t)` with
  the clip from Timing (Idle 0-0.3, Walk 0.3-2.0, Idle 2.0-5.8, Walk 5.8-7.2, Idle 7.2-8.0), then set position and
  turn from the dog's key table, then apply the shake roll (3.6-5.0 only) as a roll on the dog's group.
- Snow patches: white spheres (`G.sphere(r * u)`, colour 0xffffff) named with `snowBack.name = 'snowBack'`,
  `snowHead.name = 'snowHead'`, `snowTail.name = 'snowTail'`. Place them from the dog's current x every frame
  (offsets in Timing), scale them 0 to 1 over 0.4 s as they appear and back to 0 over 0.15 s as they hide, and
  set `visible = false` while hidden. They sit on the surface: do not let them sink into the body (head patch
  on the forehead ahead of the ears, bottom y 0.45; tail patch `userData.flies = true`). During the shake they are hidden.
- Rings: build each as a Group of 12 white spheres (r 0.03u) at angles i/12 * 2π on a circle of its radius in the
  xy plane, named with `snowRingSmall.name = 'snowRingSmall'`, `snowRingMid.name = 'snowRingMid'`,
  `snowRingLarge.name = 'snowRingLarge'`, `userData.flies = true` on the group and every sphere. Centre
  (0.95, 0.30, 0.28). Scale the group 0.3 to 1 over its shown window.
- Flakes: white spheres as above, named with `flake0.name = 'flake0'` through `flake7.name = 'flake7'`,
  `userData.flies = true`, hidden (`visible = false`) in their gaps. Fall is linear in y (ease in slightly if it
  helps, but keep the 1.2 s fall).
- Write every frame as a pure function of `v` (no state, no random): same `v`, same scene, so `seek(t)` is
  deterministic. End the action where it started: at 8.0 the dog is at x 0.25, turn 90, Idle, patches hidden.

## Goals and checks

`check_goals` with card w1386500, goals `plans/qwen/qplans/214-snow/goals.json`, loop 8, after every change.
The rules for every card count too: the dog stays in the learner's view, the kanji stays clear, the shake stays
within the loop and comes back to upright.

## Lint notes

- big: snowBack and snowHead are small patches on the dog (min 3 and 2, not 8); the shiba itself carries the big goal (min 15).
- flies: flakes and rings are in the air on purpose (falling snow, shaken-off snow).
- passes-into: no patch is sunk into the dog: the head patch sits on the forehead ahead of the ears (offset ±0.34, bottom y 0.45) and touches the forehead; the back patch (bottom y 0.36) clears the back; the tail patch (offset ±0.38) clears the tail fur. plan-check reports no PASSES INTO, FLOATS ABOVE or FITS BADLY for any patch.
- floats / flies: `snowTail` is `flies: true` in the layout (and `userData.flies = true` built) because it rides the raised tail tip in the air, bottom y 0.34; the flakes and rings are `flies` too. It is attached to the dog, not a free prop.
- flies: snowTail's box overlaps snowBack's at t+5.4 only while both are hidden (snowBack hidden 3.6-6.6, snowTail hidden 3.6-6.9); they never show together, and plan-check reports no PASSES INTO between them.

## Commit

`雪: a shiba trotting through falling snow, dusted, then shaking it off (plan 214)`
