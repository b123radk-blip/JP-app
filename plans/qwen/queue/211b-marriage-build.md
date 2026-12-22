> **Build from Qwen's own plan** (planning task 211-plan-marriage.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `ring` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['ring'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/211b-marriage-build.layout.json
Wait: 211b-marriage-build-obj-ring.md
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!211)\d+b?-(?:plan-)?marriage
Reviewer: local
Model: glimmer-basalt-mix
Card: w1254790
# Plan 211: 結婚 "marriage" (card w1254790), scene `q-marriage`

Inspect: --loop 8.4

Write the body of the stub `src/effects/vignettes/q-marriage.js` (registered already, used by the card). Its line in
`src/effects/vcat-qw.js` (`'q-marriage': VM(...)`): new description, models `['suitMan', 'suitWoman']`, and the cost
so `check-piece-costs` passes. Goals: `plans/qwen/qplans/211-marriage/goals.json`; the checked layout:
`plans/qwen/qplans/211-marriage/layout.json` (the scene is this layout, alive). The rings are a new object:
`plans/qwen/qplans/211-marriage/objects.json` (`ring`, made by its own object task before the build; place it with
`OBJECTS['ring'](u)`, `scale.setScalar(30)`). Read `plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a man and a woman in suits stand facing each other, each holding a big gold ring
out toward the other. They step closer, and the woman's ring tilts and links through the man's ring. At the end the
linked pair hangs big between them. Two people, two rings, linked: marriage.

## Ideas
1. A man and a woman in suits stand facing each other, each holding a large ring out toward the other. They step closer and slide the rings together until the two rings link through each other in the centre. At the end, the linked pair of rings hangs big between them. Scores: instant 2, story 2, life 1, new 2, sense 2 = 9
2. A man and a woman in kimono face each other and bow low, then rise slowly. They reach across, take each other's hands, and turn to face forward together. At the end, their joined hands are held up in the centre. Scores: instant 1, story 2, life 1, new 1, sense 3 = 8
3. A man walks in from the left and a woman walks in from the right until they meet in the middle. They link arms and walk forward in step, side by side. At the end, the two of them walk together toward the viewer in step. Scores: instant 1, story 2, life 1, new 0, sense 3 = 7

**Pick: idea 1**

Settled: idea 1 (tested on a fresh model before the plan)

Payoff: 4.0: the woman's ring tilts 60° and links through the man's ring; they hold the linked pair between them,
looking at each other, until 6.6.

**Child test:** two people holding out big gold rings that link together: marriage.

Verb: none
Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `suitMan`, `ADULT` | feet at (0.18, 0, 0), facing the learner (turn 0) the whole loop; steps to x 0.35 from 1.5 to 3.2 and back from 6.6 to 7.6 |
| the woman | `suitWoman`, `ADULT` | feet at (1.30, 0, 0), facing the learner (turn 0) the whole loop; steps to x 1.06 from 1.5 to 3.2 and back from 6.6 to 7.6 |
| his ring | `ringA` (`OBJECTS['ring']`, scale 30, gold 0xffc93c) | centre (0.46, 0.50, 0.18) at rest; (0.58, 0.50, 0.18) linked; pitch 0 the whole loop; held by his LEFT hand (his left is toward her) |
| her ring | `ringB` (`OBJECTS['ring']`, scale 30, gold 0xffc93c) | centre (0.98, 0.50, 0.18) at rest; (0.82, 0.50, 0.18) from 2.2 to 3.2, (0.83, 0.50, 0.18) linked, pitch 60 (tilted about its own x) from 3.2 to 4.0 and back from 6.6 to 7.6; held by her RIGHT hand (her right is toward him) |

Ring size at scale 30: torus radius 0.135u, band 0.03u thick, outer diameter 0.33u. Linked, the centres are
0.25u apart and each tube passes through the other's hollow centre (checked in plan-check). Nothing lies on the
floor and nothing covers a face: both rings stay at chest height (y 0.50), in front of (z 0.18) the people.

## Timing (loop 8.4 s, `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

- All loop: each hand grips its ring's bottom rim (see Code notes); both look at each other (0.5 to 7.5).
- 0.0 to 1.5: `Idle`. They stand apart, rings held out toward each other.
- 1.5 to 3.2: `Walk` toward each other (man 0.18 -> 0.35, woman 1.30 -> 1.06); the rings travel with their hands
  (ringA 0.46 -> 0.58, ringB 0.98 -> 0.82 by 2.2, then holds).
- 3.2 to 4.0: `Idle`. RingB's pitch eases 0 -> 60° while the rings meet; at 4.0 the pair is linked.
- 4.0 to 6.6: `Idle`, the payoff: the linked pair hangs big between them, they look at each other.
- 6.6 to 7.6: reverse: ringB's pitch eases 60 -> 0 (ringB 0.83 -> 0.82 by 7.0, then -> 0.98), both rings return to
  their rest centres, `Walk` back to x 0.18 / 1.30. 7.6 to 8.4: `Idle` at the start pose, so the loop closes.

## Code notes

Order every frame: both `pose(clip, t)`; both `alive(...)`; `group.updateWorldMatrix(true, true)`; place both
rings from the keyed positions/pitch above (interpolate between the key times, ease the pitch with `inOut`);
then both grips (hands last: they start from where the body is).

```js
const man = actor('suitMan', ADULT * u), woman = actor('suitWoman', ADULT * u);
const ringA = OBJECTS['ring'](u); ringA.name = 'ringA'; ringA.scale.setScalar(30); group.add(ringA);
const ringB = OBJECTS['ring'](u); ringB.name = 'ringB'; ringB.scale.setScalar(30); group.add(ringB);
```

- Clips: the layout lists `Walk` all loop only to avoid a hard Idle/Walk seam in the blockout; in the built scene
  blend instead (plan 139 pattern): `poseBlend('Idle', t, 'Walk', wt, k)` with `k` easing in over 1.3 to 1.7 and
  out over 3.0 to 3.4, in again over 6.4 to 6.8 and out over 7.4 to 7.7 (walk windows 1.5 to 3.2 and 6.6 to 7.6).
  Feet positions from the layout's key table (x only; y 0, z 0, turn 0).
- Both people, every frame, right after their pose: `man.alive(v, { loop, look, lookK })` with `look: woman.at('eyes')`,
  `lookK` easing in and out over 0.4 s inside 0.5 to 7.5; `woman.alive` the same with `look: man.at('eyes')`.
- Ring placement: `ringA.position.set(B.maxX + x * u, B.minY + y * u, z * u)`, `ringA.rotation.set(0, 0, 0)`;
  ringB the same with `ringB.rotation.set(pitch * D, 0, 0)` (pitch in degrees, 0 at rest, 60 when linked).
  Use the layout's key tables exactly; the pitch eases in over 3.2 to 4.0 and back out over 6.6 to 7.6.
- Grip each ring at its live bottom rim, never a fixed point (the ring moves while the hand holds it). The bottom
  rim point of a ring at centre `c` with pitch `p` is `c + (0, -1, 0) rotated by p about x, scaled by 0.135 * u`
  (the torus radius at scale 42). Then:
  `man.grip('L', rimA, new THREE.Vector3(0, 1, 0), 0.03 * u, 1)` (palm under the rim, facing up) and
  `woman.grip('R', rimB, new THREE.Vector3(0, 1, 0), 0.03 * u, 1)`, every frame, `k = 1` all loop.
  Compute `rimA`/`rimB` from the ring's world position after placing it (use `toWorld` from `places(stage, group)`
  on the centre, then add the rotated rim offset in world space: `new THREE.Vector3(0, -Math.cos(p * D), -Math.sin(p * D)).multiplyScalar(0.135 * u)`).
- Imports: `const { L, W, toWorld } = places(stage, group)` from `./helpers.js`; `D` from `./q-common.js`; `actor`, `ADULT` from `./model-kit.js` and `./q-common.js` (poseBlend is an actor method, `a.poseBlend(...)`, not an import)
  (check the file: if `D` is not exported there, use `Math.PI / 180` inline in the one rotation line).

## Goals and checks

`check_goals` with card w1254790, goals `plans/qwen/qplans/211-marriage/goals.json`, loop 8.4, after every change.
The rules for every card count too: hands on the rings, nothing through either person, the linked pair big and seen
from the seat, no snap at the loop's seam (7.6 to 8.4 returns to the start pose).

## Lint notes

- big: the rings are held at chest height in front of the people; the two probe questions are marked `blockout: false`
  because the blockout stands the rings in as boxes and only the made ring object reads as a ring.
- visible: people ask min 80, not 85, because the blockout stands each ring in as a solid box; the made ring is a
  hollow annulus covering about half its box, so the built scene shows more of each person than the blockout does.
- flies: nothing flies; both rings are held all loop.

## Commit

`結婚: two suited figures step closer and link gold rings (plan 211)`
