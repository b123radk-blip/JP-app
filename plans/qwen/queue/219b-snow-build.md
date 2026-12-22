> **Build from Qwen's own plan** (planning task 219-plan-snow.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `broom` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['broom'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/219b-snow-build.layout.json
Wait: 219b-snow-build-obj-broom.md
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!219)\d+b?-(?:plan-)?snow
Reviewer: local
Model: glimmer-basalt-mix
Card: w1386500
# Plan 219: 雪 "snow; snowfall" (card w1386500), scene `q-snow` built new

Inspect: --loop 8

The word card is there. Write the body of the stub `src/effects/vignettes/q-snow.js` (it is registered
already; its line in `src/effects/vcat-qw.js` gets a real description, models `['grandpa']` and the cost
so `check-piece-costs` passes). Goals: `plans/qwen/qplans/219-snow/goals.json`; the checked layout:
`plans/qwen/qplans/219-snow/layout.json` (the scene is this layout, alive). Read `plans/qwen/CHEATSHEET.md`
first.

**The idea a child should get:** an old man sweeps a white layer across a path, push after push, into a
pile that ends up tall, while white flakes fall thick over the whole scene. Sweeping snow into a pile
under falling snow: that is snow.

## Ideas
1. A shiba dog runs through an open field and stops to shake, sending white flakes off its back. It stands still, already dusted white, in a field completely covered in white with flakes falling thick all around it. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. A fox bounds across a bare field, leaving dark footprints behind it. The prints fill in white one by one as flakes thicken, ending with the fox standing in a wholly white field under falling flakes everywhere. Scores: instant 2, story 3, life 3, new 3, sense 3 = 14
3. An old man with a broom sweeps a white layer from a path into a growing pile, pausing to look up as flakes keep coming. He stands beside the tall white pile while flakes fall thick across the entire path, hill, and sky. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13

**Pick: idea 3**

Settled: idea 3 (tested on a fresh model before the plan)

Payoff: 5.0: the pile stands tall beside him and he stops sweeping, looking at it while the snow keeps falling thick.

**Child test:** a man sweeping white into a tall white pile while white falls everywhere: snow.

Verb: sweep

Skills: animate-beats, hold-a-prop, pose-a-person, read-from-the-seat

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the old man | `grandpa`, h 0.9 | feet z 0.14 all loop; x 0.27, gliding right with the work during the pushes to 0.68 by 5.0; Idle all loop with a bow (k 0.5) inside each push; turn 45 toward the pile 5.5-7.2; back to x 0.27 at 7.5-7.75 |
| the broom | `broom` (new object, `OBJECTS['broom'](u)`, layout box [0.159, 0.40, 0.048] = the grip zone), `broom.name = 'broom'` | x and z keys in Timing, grip-zone bottom y 0.236; handle leans 40° from vertical toward +x (50° above the floor), head flat on the floor |
| the snow layer | `snowLayer`, white box [0.65, 0.12, 0.28] | at y 0.02, z 0.01; x keys in Timing; moves only during the pushes (it stays put on the pulls), hidden 5.0-8.0, and rides back to x 0.73 while hidden so the wrap matches |
| the small pile | `pileSmall`, white cone r 0.2, h 0.28 | at (1.14, 0.02, -0.05), hidden all loop (anchor only: the layer ends over it) |
| the tall pile | `pileTall`, white cone r 0.3, h 0.58 | at (1.14, 0.02, -0.05), hidden 0-5.0 |
| the path | `path`, dark slate box [1.5, 0.02, 0.8] | at (0.5, -0.01, -0.12) |
| the hill | `hill`, pale dome r 0.55, h 0.32 (scale 1.1, 1, 0.4) | at (0.85, 0, -0.6), behind the path |
| the falling snow | `snow`, `weather('snow', u, { loop: 8, amount: 1.3 })` | at (0.65, 0, 0), falling all loop; ground cover rises 0.5-3.5 and melts away by 8.0 |

The broom's parts are named in the object: `handle.name = 'handle'` (the long wooden shaft, its own y
along its length), `bristles.name = 'bristles'` (the straw head, wider than tall, flat on the floor).
Nothing stands in front of his face; the pile is to his right, the hill behind the path.

## Timing (loop 8 s, `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

- All loop: snow falls (`snow.step(v, { on: 1, cover: inOut(v, 0.5, 3.5, 7.4, 0.6) })`); his right hand
  stays on the broom's grip zone, following it.
- 0.0-0.4: rest. He stands at x 0.27 with the broom at x 0.44, z 0.19, the layer at x 0.73.
- Four pushes, each 0.7 s, with 0.6 s holds between them. He glides right with the work (Idle, bowing
  k 0.5 inside each push); the broom stays 0.14-0.17 to his right at z 0.19 and the layer 0.46 to his
  right at z 0.01, so the broom head is always inside the layer's left edge. The layer moves ONLY during
  a push, never on a hold:
  - Push 1: 0.4-1.1, he 0.27 -> 0.39, broom 0.44 -> 0.56, layer 0.73 -> 0.85.
  - Hold: 1.1-1.7, all three hold.
  - Push 2: 1.7-2.4, he 0.39 -> 0.51, broom 0.56 -> 0.68, layer 0.85 -> 0.97.
  - Hold: 2.4-3.0, all three hold.
  - Push 3: 3.0-3.7, he 0.51 -> 0.61, broom 0.68 -> 0.78, layer 0.97 -> 1.07.
  - Hold: 3.7-4.3, all three hold.
  - Push 4: 4.3-5.0, he 0.61 -> 0.68, broom 0.78 -> 0.85, layer 1.07 -> 1.14 (its middle is over the
    small pile). The layer hides at 5.0 and the tall pile is there instead. Payoff from 5.0.
- 5.0-5.5: the broom goes right and behind him (5.25: x 0.92, z -0.08, clear of his body and of the
  pile's base), then left behind him (5.5: x 0.55, z -0.08), so it never crosses his legs or torso.
  He turns 45 toward the pile from 5.5, looking at `pileTall` (5.4-7.0, easing in and out over 0.4 s).
  Snow keeps falling thick.
- 7.2-7.75: he turns back and steps to x 0.27; the broom holds at (0.55, z -0.08).
- 7.75-8.0: the broom comes back to (0.44, z 0.19): the loop ends where it began.

## Code notes

Imports: `const { L, W, toWorld } = places(stage, group)` from `./helpers.js`; `weather` from
`./kit-weather.js`; `OBJECTS` from `../pieces/objects/index.js`; `inOut`, `between` from
`./timeline.js`; `actor` from `./model-kit.js`.

```js
const who = actor('grandpa', 0.9 * u);
const broom = OBJECTS['broom'](u); broom.name = 'broom'; group.add(broom);
const snow = weather('snow', u, { loop: 8, amount: 1.3 }); snow.position.copy(L(0.65, 0, 0)); group.add(snow);
// every frame, after pose('Idle', ...) and who.alive(v, { loop, look, lookK }):
who.grip('R', broomHandlePoint, new THREE.Vector3(Math.sin(40 * D), Math.cos(40 * D), 0), 0.03 * u, 1);
```

- Order every frame: `who.pose('Idle', clipTime)`; then the bows (k 0.5 inside each push window);
  then `who.alive(v, { loop, look, lookK })` with `look: toWorld(1.14, 0.29, -0.05)` (the middle of
  `pileTall`), `lookK` easing in and out over 0.4 s inside 5.4-7.0, else no look; then he, the broom,
  layer and piles from their key tables; then `group.updateWorldMatrix(true, true)`; then the grip.
- The broom is placed every frame from the key table above (x and z; the layout's y 0.236 is the
  grip-zone bottom, not the object's origin), with `inOut` easing between keys. The object itself is
  built leaning: head flat on the floor, handle rising 40° from vertical toward +x, so `handle` is
  50° above the floor at every moment. The built broom is bigger than the layout box (see
  `objects.json` `scaleWhy`): grip the handle where the layout's grip zone sits.
- `broomHandlePoint`: the live point on the handle that the layout's grip zone is centred on,
  recomputed every frame from the broom's key position, never a fixed point while the broom moves.
  `a.grip` brings the palm against the handle, palm facing along the handle's direction; do not use
  `a.hold` (it would centre the whole broom on the palm).
- The snow layer: `snowLayer.position.copy(L(layerX, 0.02, 0.01))`, `visible = v < 5.0`; it rides back
  to x 0.73 at 7.5-8.0 while hidden so the wrap matches. The piles: `pileSmall` always hidden,
  `pileTall` `visible = v >= 5.0`. Path and hill are static.
- `snow.step(v, { on: 1, cover: inOut(v, 0.5, 3.5, 7.4, 0.6) })` every frame. The cover is the
  weather's own ground bed; do not draw snow balls of your own.
- The broom head touches the layer only while pushing (head on the layer's left, pushing right);
  during pulls the layer does not move.

## Goals and checks

`check_goals` with card w1386500, goals `plans/qwen/qplans/219-snow/goals.json`, loop 8, after every
change. The rules for every card count too: hand on the handle, nothing through him, the layer only
moves while the head pushes it, the loop ends where it began.

## Lint notes

- big: the broom is a thin thing beside him; its `big` goal asks 8, the pile asks 15.
- flies: the falling snow is in the air on purpose (`weather` sets `userData.flies` itself).
- loop: the snow layer rides back to x 0.73 at 7.5-8.0 while hidden, so it ends where it starts;
  the broom and he come back to their start keys too. Nothing visible jumps at the wrap.

## Commit

`雪: old man sweeps snow into a tall pile under falling snow (plan 219)`

## Notes from the real objects

The plan was measured with plain boxes. With the real objects in their places these goals miss; move, turn or scale
things a little so the built scene meets them:

- the broom shows (t+0.5 to t+5): fails at t+0.5 to t+3.5, t+4.5 to t+5 of 20 moments; t+0.5: shows 7.24% as big as the kanji (needs ≥ 8) [33/456 pixels]; t+0.75: shows 6.80% as big as the kanji (needs ≥ 8) [31/456 pixels]; t+2.25: shows 7.02% as big as the kanji (needs ≥ 8) [32/456 pixels]
