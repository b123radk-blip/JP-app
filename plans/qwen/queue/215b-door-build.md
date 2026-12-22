> **Build from Qwen's own plan** (planning task 215-plan-door.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `panel-door` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['panel-door'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/215b-door-build.layout.json
Wait: 215b-door-build-obj-panel-door.md
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!215)\d+b?-(?:plan-)?door
Reviewer: local
Model: glimmer-basalt-mix
Card: w1266970
# Plan 215: 戸 "door" (card w1266970), scene `q-door-to`

Inspect: --loop 10

Write the body of the stub `src/effects/vignettes/q-door-to.js` (registered already, used by the card). Its line in
`src/effects/vcat-qw.js` (`'q-door-to': VM(...)`): new description, models `['shiba']`, and the real cost so
`check-piece-costs` passes. Goals: `plans/qwen/qplans/215-door/goals.json`; the checked layout:
`plans/qwen/qplans/215-door/layout.json` (the scene is this layout, alive); objects:
`plans/qwen/qplans/215-door/objects.json`. Read `plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a dog walks up to a closed door, lowers its head and nudges it, the door swings
open, the dog goes through it, and the door shuts behind it while the dog looks back at you. A dog going through a
door *is* a door.

## Ideas
1. A shiba trots up to a closed panel, nudges it open with its nose, and squeezes through the gap. The last thing seen is the panel swinging shut behind the dog, which looks back through the closing gap. Scores: instant 3, story 3, life 3, new 3, sense 3 = 15
2. An old man raises a fist and knocks twice on a closed panel, and the panel swings open from inside toward him. The last thing seen is the panel hanging wide open, with the old man stepping back in surprise. Scores: instant 2, story 3, life 3, new 2, sense 3 = 13
3. A chef sets a tray down, pulls a closed panel open, picks the tray up and carries it through the gap, then pulls the panel shut behind him. The last thing seen is the closed panel, with the chef on the far side still carrying the tray. Scores: instant 3, story 3, life 1, new 2, sense 3 = 12

**Pick: idea 1**

Settled: idea 1 (tested on a fresh model before the plan)

Payoff: 6.8: the door shuts behind the shiba and the shiba looks back at the learner from beside the door.

**Child test:** a dog, a big panel door in a wooden frame, the dog pushes through it and the door shuts behind it.

Verb: none

Skills: pose-a-person, animate-beats

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the dog | `shiba`, model `shiba`, h 0.36u | keys below; turn 0 faces the learner, 90 faces +x, 180 faces away (-z) |
| the door leaf | `panel-door` (new object, `objects.json`), `door.name = 'door'` | hinge origin at (0.73, 0, 0); leaf extends +x 0.54, height 1.02, front +z; rotates about its origin (the hinge) |
| left post | `postL` | box 0.07 x 1.08 x 0.07, bottom middle (0.70, 0, 0), colour 0x6b4423 |
| right post | `postR` | box 0.07 x 1.08 x 0.07, bottom middle (1.30, 0, 0), colour 0x6b4423 |
| lintel | `lintel` | box 0.67 x 0.07 x 0.07, bottom middle (1.00, 1.02, 0), colour 0x6b4423 |

The door leaf is made by its object task first; do not draw it from kit shapes in the scene. The frame posts and
lintel are plain boxes (a setting, not the meaning). Nothing else on screen.

**Why the dog's path is x 1.15, not the door's middle:** with the leaf swung 60° open, its free end sits at
(1.00, -0.47). The dog goes through at x 1.15, in the gap between the free end and the right post, and sidesteps
to (1.55, -0.25) to look back, so the shut leaf never hides it from the seat. Do not move these x values.

## Timing (loop 10 s, `const A = acts(ctx, t, 10)`, `v` = seconds into the loop)

Positions and turns are straight lines between these keys (the layout's keys, measured clean):

```
DOG  = [[0, 0.55, 0.35, 90], [2.0, 1.15, 0.35, 90], [2.8, 1.15, 0.35, 180], [3.6, 1.15, 0.36, 180],
        [4.6, 1.15, 0.36, 180], [5.6, 1.15, -0.55, 180], [6.0, 1.55, -0.25, 0], [7.2, 1.55, -0.25, 0],
        [8.4, 1.55, 0.35, 0], [9.4, 1.55, 0.35, 90], [10, 0.55, 0.35, 90]]
DOOR = [[0, 0], [3.6, 0], [4.6, 60], [5.6, 60], [6.0, 60], [6.8, 0], [7.2, 0], [10, 0]]   // [t, open degrees]
CLIP = [[0, "Walk"], [2.8, "Idle_2_HeadLow"], [3.6, "Walk"], [5.6, "Walk"], [6.0, "Idle"], [7.2, "Walk"]]
```

- 0.0 to 2.0: the shiba trots in from the left (x 0.55 to 1.15, z 0.35), facing +x.
- 2.0 to 2.8: it turns to face the door (turn 90 to 180).
- 2.8 to 3.6: `Idle_2_HeadLow`: head low at the leaf, nudging it.
- 3.6 to 4.6: the door swings open 0 to 60° about its hinge.
- 4.6 to 5.6: the shiba walks through the doorway (z 0.36 to -0.55, x 1.15).
- 5.6 to 6.0: it sidesteps out to (1.55, -0.25) and turns to face the learner (turn 180 to 0).
- 6.0 to 6.8: the door shuts (60 to 0°). The shiba holds, facing the learner.
- 6.8 to 7.2: the payoff: shut door, dog looking back beside it.
- 7.2 to 8.4: the shiba walks back out front (z -0.25 to 0.35, x 1.55, facing the learner).
- 8.4 to 9.4: it turns to 90; 9.4 to 10: it trots back to (0.55, 0.35, 90): the loop ends where it began.

## Code notes

Imports: `THREE`, `acts` from `./timeline.js`, `actor` from `./model-kit.js`, `OBJECTS` from
`../pieces/objects/index.js`, `G` from `../pieces/shape-kit.js`, `solidProp` from `../pieces/kit-rig.js`.

```js
const dog = actor('shiba', 0.36 * u); dog.group.name = 'shiba';
const door = OBJECTS['panel-door'](u); door.name = 'door';          // origin at the hinge, leaf +x, front +z
const frame = solidProp([                                            // one draw call for the three frame pieces
  [G.box(0.07 * u, 1.08 * u, 0.07 * u, -0.30 * u, 0.54 * u, 0), 0x6b4423],
  [G.box(0.07 * u, 1.08 * u, 0.07 * u,  0.30 * u, 0.54 * u, 0), 0x6b4423],
  [G.box(0.67 * u, 0.07 * u, 0.07 * u,  0, 1.055 * u, 0), 0x6b4423]]);
frame.name = 'frame';   // name the posts/lintel individually if you build them separately: 'postL', 'postR', 'lintel'
```

- Every frame: `const A = acts(ctx, t, 10), v = A.u < 0 ? 0 : A.v` (nothing moves while the strokes draw).
- Interpolate the DOG and DOOR keys linearly (a small `at(keys, v)` helper, as in `q-stroll.js`). Set
  `dog.group.position` from `(B.maxX + x * u, floor, z * u)` and `dog.group.rotation.y = turn * D`; set
  `door.position` to `B.maxX + 0.73 * u, floor, 0` and `door.rotation.y = open * D` (positive turns the free end
  inward, -z). Frame at `(B.maxX + 1.00 * u, floor, 0)`.
- Clip by `v` from CLIP with `dog.pose(clip, t)` (the layout used hard switches and passed with no snaps; do not
  blend). Right after the pose, `dog.alive(v, { loop: 10 })` every frame.
- No hands, no props, no bursts. The door's own knob and panels come from the object.

## Goals and checks

`check_goals` with card w1266970, goals `plans/qwen/qplans/215-door/goals.json`, loop 10, after every change. The
layout already passes all 13 checkable goals (2 picture questions are BUILD-only). Do not edit the goals file.

## Lint notes

- big: the door at 6.8 to 7.2 shows 436% of the kanji; the shiba is the only other thing and is never the key
  measurement.

## Commit

`戸: a shiba nudges the door open, goes through, and looks back (plan 215)`

## Notes from the panel-door check

- "panels show" is not right on it yet: don't build the action on that part.
