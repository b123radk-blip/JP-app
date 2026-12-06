# Plan 055: 池 "pond" (card w1421700), new scene `q-pond`

Card: w1421700
Model: basalt
Reviewer: local
Inspect: --loop 8

A word card (池 いけ, "pond"), no people. The layout is already checked with the real models
(`plans/qwen/qplans/055-ike/layout.json`, run through `scripts/plan-check.mjs w1421700` with
`--goals plans/qwen/qplans/055-ike/goals.json`: 14 of 14 goals PASS, no snaps), and the goals are that same
`goals.json`. You write the code; the plan gives the numbers. Read `plans/qwen/CHEATSHEET.md` and use your tools
(`check_goals`, `measure`, `motion`, `seat`, `try_value`).

**The idea a child should get:** a round pond of water, tilted towards you so you can see into it: a duck floats on
the surface, an orange fish swims under the water, then shoots out of it in an arc and splashes back in, and rings of
ripples spread over the water. What is on screen *is* the meaning — water you can see the top of, a duck on it, a fish
in it: a pond. There is no verb template here (池 is a noun), so no `Verb:` line.

## Code

- `src/effects/vignettes/q-pond.js` is a stub: replace it with the scene `q-pond`, exported as `SCENES`. Start the file
  with a comment describing the scene beat by beat (below). Register it in `vignettes/index.js` if the stub is not
  already registered.
- Its catalog line already exists in `src/effects/vcat-qw.js` (`'q-pond': VM(pdc('fishOrange') + 12, ...)`): keep the
  description and the models `['fishOrange', 'duck']`; set the number so `check-piece-costs` passes (fishOrange 3 dc +
  duck 1 dc + the props below, about 8 dc).
- The card `content/cards/w1421700.json` plays `q-pond-qp` today; its vignette becomes `{ "type": "q-pond" }`.
- Example of a fish in see-through water: `fishSwim` in `src/effects/vignettes/q-animals3.js` (transparent water
  material, `fish.pose('Swim', t)`, the fish driven along a path). Read it first.
- Imports the scene needs:
  `import { acts, timeline, between } from './timeline.js';`
  `import { createModel } from '../models.js';`
  `import { solidProp } from '../pieces/kit-rig.js';`
  `import { G } from '../pieces/shape-kit.js';`
  `import { burst } from '../pieces/kit-things.js';`
  `import { pop } from './q-common.js';`

## The things (lengths in u: x from the kanji's right edge, y above the ground, z toward the learner)

| Thing | Name | What and where |
|---|---|---|
| the pond | `pond` | a round pond, one `solidProp` of two pieces: the water disc `G.cyl(0.40*u, 0.40*u, 0.05*u, 0, 0.055*u, 0, 0, 0, 0, 28)` blue `#2f6fa8`, and the dirt rim `G.torus(0.43*u, 0.05*u, Math.PI*2, 0, 0, 0).rotateX(Math.PI/2).translate(0, 0.05*u, 0)` brown `#8a6a48` — turn the torus flat *first*, then lift it, never the other way round (a translate before `rotateX` turns the lift into a sideways shift and sinks the rim). Its group sits at `(B.maxX + 0.62*u, floor + 0.225*u, 0)` and turns `rotation.x = 28°` (the top tips towards the learner; the near rim then just touches the ground, y 0, and the far rim lifts to y ≈ 0.48). Every mesh of it is named `pond`. The water piece alone is see-through: `water.material.transparent = true; water.material.opacity = 0.8; water.material.depthWrite = false;` (the rim stays solid) |
| the duck | `duck` | `createModel('duck', { height: 0.24 * u })`, `duck.group.name = 'duck'`; it floats at the front-left of the water, feet at (0.30, 0.245, 0.13), turned 15° (turn 0 faces the learner), and bobs. The duck model has no animation (a static one): place its group every frame, no `pose` call needed |
| the fish | `fish` | `createModel('fishOrange', { height: 0.14 * u })`, `fish.group.name = 'fish'`; `fish.pose('Swim', t)` every frame; it swims under the water at the right of the pond and leaps (below) |
| the splash | `splash` | `burst(u, { s: 0.05, color: 0xe8f4ff })` at the entry point (0.48, 0.30, 0.05), shown only 2.25 to 3.0 with `pop` (below); `burst` already carries `userData.flies` |
| the rings | `ringA`, `ringB`, `ringC` | three thin tori on the water at the entry point (0.48, 0.291, 0.05), each its own `solidProp([[G.torus(r*u, 0.012*u, Math.PI*2, 0, 0, 0).rotateX(Math.PI/2), 0xcfe8ff]])` with r = 0.05, 0.08, 0.11, each group turned `rotation.x = 28°` like the pond, each named, each `userData.flies = true` (rings on water are in the air on purpose) |
| the reeds | `reed1`, `reed2` | two green cylinders standing on the ground right of the pond: `G.cyl(0.022*u, 0.022*u, 0.5*u)` `#5f8f3a` at x 1.17, z −0.05, and `G.cyl(0.018*u, 0.018*u, 0.38*u)` `#6fa048` at x 1.24, z 0.09 |

The water surface plane (for anything that floats on it): through (0.62, 0.296, 0.0375), tilted 28°, so its height at
z is `y = 0.296 - 0.532 * (z - 0.0375)`. The duck's feet sit 0.002u below it (a floating thing rests slightly in the
water). Keep the duck inside the water disc: its middle stays within 0.40u of (0.62, z 0.0375) measured in the water
plane, and clear of the rings' boxes (the rings reach x 0.42 at the most).

## Timing (loop 8 s; nothing moves while the strokes draw, `pre`)

- **0.0 to 1.2 — calm.** The duck bobs on the water at (0.30, 0.245, 0.13): its y rides `0.01 * Math.sin(Math.PI * v)`
  on top of its base height (a 2 s period, so it is back where it started at v = 8). The fish swims under the water at
  the right of the pond (0.76, y 0.14, z 0.0, turned −90°, facing −x) and rises slowly towards the surface (y 0.14 →
  0.26 by 1.2), about to leap. The splash and the rings are hidden (scale 0).
- **1.2 to 2.3 — the leap.** The fish bursts out of the water at (0.76, 0.26, 0.0) at 1.2 and arcs up and left:
  (0.70, 0.55, 0.02) at 1.55, apex (0.60, 0.64, 0.03) at 1.85, then nose-down (pitch 40° about its own x from 1.9):
  (0.50, 0.45, 0.04) at 2.15, and it enters the water at (0.48, 0.29, 0.05) at 2.3. Keep the leap about 0.3u above
  the water at the top and nothing faster than this.
- **2.25 to 3.0 — the splash.** `pop(splash, k, B.maxX + 0.48*u, floor + 0.30*u, 0.05*u)` with
  `k = between(v, 2.25, 2.5) * (1 - between(v, 2.8, 3.0))`: the white burst grows at the entry point and is gone by
  3.0. It covers the fish going out of sight at 2.35 (the fish shrinks to nothing under it — a thing that cannot come
  back shrinks and grows back during the rest).
- **2.3 to 5.0 — the rings.** ringA starts at 2.3, ringB at 2.6, ringC at 2.9. Each: shown from its start, scale grows
  `0.4 → 1.5` of its built radius and its opacity fades `0.9 → 0` over 1.7 s (`k = between(v, start, start + 1.7)`),
  gone by 4.7 at the latest, and hidden (scale 0) from 5.0 on. They lie on the water plane at the entry point and
  spread over it: this is what says "water".
- **2.4 to 3.2 — the duck startles.** It paddles back and left along the water to (0.26, 0.218, 0.18) (still bobbing,
  still inside the water disc), and holds there until 5.0.
- **5.0 to 6.8 — the duck settles.** It drifts back to its starting place (0.30, 0.245, 0.13).
- **6.8 to 7.4 — still.** Everything at rest but the bobbing; the rings are gone, the splash gone.
- **7.4 to 7.8 — the fish grows back.** Under the water at its starting place (0.76, 0.14, 0.0, turned −90°) its scale
  grows 0 → 1 (`between(v, 7.4, 7.8)`, so it holds at 1 until the loop ends), swimming in place; faint through the water.
- **7.8 to 8.0 — calm.** The scene is exactly what it was at t = 0 (the duck at its place mid-bob-phase 0, the fish at
  its place full size), so the loop closes on itself.

The duck's base position over the loop is a straight-line key list (the blockout's): (0.30, 0.245, 0.13) until 2.4,
(0.26, 0.218, 0.18) from 3.2 to 5.0, back at (0.30, 0.245, 0.13) from 6.8; ease each leg with `timeline` beats
(`paddle: [2.4, 0.8, 'smooth']`, `home: [5.0, 1.8, 'smooth']`) and lerp between the key points. The fish's path is the
same keys as the layout's `fish` (piecewise straight between them is fine; the leap is 0.35 s legs).

## What the inspection will list, and why it is what the plan wants

The whole-loop scan lists these at the moments given; they are the plan wanting them — say so in your report and
never "fix" them by lifting the fish out of the water or grounding the leap:

- the fish SUNK INTO and PASSES INTO the pond at t+1.25 and t+2.25 (and 47% visible there): the fish is in the water,
  breaking the surface on the way out and on the way in. See-through water, a fish belongs under it.
- the fish FLOATS ABOVE the pond at t+1.5 to t+2.0 (gap ~0.24u): the leap's arc over the water.
- the rings and the splash are in the air on purpose (`userData.flies`), like stars and bursts. The rings lie **on**
  the water surface with their thin tube half in the water — that is what a ripple is: if the scan lists ringA/B/C
  PASSES INTO the pond, that is the plan wanting it, keep them where they are.
- the goals name the fish by `fish` (the model is `fishOrange`); the seat watcher matches the same entry, so the
  fish's `visible` goal is checked under both names. The duck has no `visible` goal for the reason above.

The duck is a static model: the seat watcher has no entry for it by name, so its reading is checked by the offset goal
(it floats on the water at the pond's left) and by eye in the render, not by a `visible` goal.

## Goals and checks

- After every change: `check_goals` with card w1421700, goals `plans/qwen/qplans/055-ike/goals.json`, loop 8.
- The goals want: the pond big (≥ 15) and its water turned at least 20° towards the learner; the kanji visible; the
  duck's middle on the water at the pond's left (offset from the water's middle); the fish visible during its leap;
  the fish rising ≥ 0.25u and dropping ≥ 0.2u (the arc); the startled duck drifting ≥ 0.04u; the duck still (bobbing
  only, ≤ 0.03u) at the start and at the end.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-pond$"`. Then one full inspect run:
  `node scripts/inspect.mjs w1421700 --goals plans/qwen/qplans/055-ike/goals.json --loop 8 --times 0.5,1.6,2.0,2.6,3.5,5.5,7.7 --out plans/qwen/renders/055-ike`.
  Then the orbit render: `node scripts/orbit.mjs w1421700 --times 0.5,1.85,2.6,4.0 --out plans/qwen/renders/055-ike.jpg`.
  Ask yourself: would a child see a pond — water with a duck on it and a fish in it — without being told?

Skills: `animate-beats` (the beats above, the loop closing), `pose-a-person` (the two animal models and their clips:
fish `Swim`, duck static), `read-from-the-seat` (the big / faces / visible / offset goals), `fix-a-failing-goal`
(any FAIL).

## Commit

`池: a fish leaps from the tilted pond and the startled duck settles (plan 055)`, then the report as the README says.