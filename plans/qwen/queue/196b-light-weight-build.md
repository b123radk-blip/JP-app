> **Build from Qwen's own plan** (planning task 196-plan-light-weight.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `iron-weight`, `light-parcel` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['iron-weight'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/196b-light-weight-build.layout.json
Wait: 196b-light-weight-build-obj-iron-weight.md, 196b-light-weight-build-obj-light-parcel.md
Blind: plans/(?:qwen|haiku)/qplans/(?!196), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!196|019-boushi|examples|<), plans/qwen/objects/(?!196), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: glimmer-basalt-mix
Card: w1252560
# Plan 196: 軽い "light; feeling light" (card w1252560), new scene `q-light-weight`

Inspect: --loop 8

**The idea a child should get:** one woman, two things. She strains to lift a heavy iron weight and can barely
raise it. Then she picks up a big parcel that looks just as heavy — and it comes up with no effort at all, floats
up into the air, and drifts slowly back down to her hands. Heavy, then light: the parcel is light.

## Ideas

1. A woman strains to lift an iron kettlebell and barely raises it, then lifts a big parcel with no effort and tosses it up, where it floats slowly back down to her hands. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A white feather drifts down very slowly through the air, landing softly on a still pond, then a second feather drifts down beside it. Scores: instant 2, story 1, life 1, new 3, sense 3 = 10
3. A girl holding a big balloon is lifted off the ground, feet dangling, drifts up smiling, then comes back down. Scores: instant 2, story 2, life 3, new 2, sense 2 = 11

**Pick: idea 1**

Payoff: 5.2: the parcel floats slowly back down to her hands instead of dropping: she catches it smiling, the easy lift made visible.
Child test: the big parcel rises with no effort and floats down — that is what "light" looks like.

Skills: animate-beats, hold-a-prop, pose-a-person, read-from-the-seat

## Code

- `src/effects/vignettes/q-light-weight.js` is a stub: replace it with the scene `q-light-weight`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-light-weight': VM(...)`): rewrite with the real description,
  models (`gal2`) and cost from `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`.
- Imports: `const { L, W, toWorld } = places(stage, group)` from `./helpers.js`; `actor` from `./model-kit.js`;
  `OBJECTS` from `../pieces/objects/index.js`; `acts, timeline, inOut, between, bump` from `./timeline.js`;
  `ADULT` from `./q-common.js`; `solidProp` / `G` only if a small extra prop is needed (none is planned).
- `loop = 8`. Every frame: `who.pose('Idle', t)` first, then `who.alive(v, { loop: 8, look, lookK })`, then the beats below.
  The parcel and the weight are groups; name them `mesh.name = 'light-parcel'` / `'iron-weight'` on the object group.

## The people and things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.508, z 0.12, facing the learner (turn 0) |
| the heavy weight | `iron-weight`, object `iron-weight`, scale 1 | on a low step at x 0.184, y 0.15, z 0.20 (by her right hand) |
| the light parcel | `light-parcel`, object `light-parcel`, scale 1.25 | on the ground at x 0.903, z 0.198 (by her left hand) |
| the step | `step`, plain box 0.3 × 0.15 × 0.3, #8a6a44 | under the weight at x 0.184, z 0.20, top at y 0.15 |

- Both things are objects made first from `objects.json` (they are not in the library): place them once with
  `OBJECTS['iron-weight'](u)` and `OBJECTS['light-parcel'](u * 1.25)` (the parcel's 1.25 scale is in objects.json),
  in a `THREE.Group`, and move/turn the group. The parcel's front (+z, label and red ribbon) faces the learner at turn 0.
  The step is a plain `solidProp` box (0.3 × 0.15 × 0.3 u, #8a6a44) named `step`, never moved.
- The weight is dark iron grey `#2a2d33` with a light steel handle; the parcel is cardboard `#c9a06a` with a red
  ribbon and a pale label, bright against the day sky behind it.
- The woman's **right** hand works the weight's handle (it sits by her right shoulder); her **left** hand works the
  parcel throughout (it sits by her left shoulder). All grips are `a.grip` against the parcel's side / the handle,
  `r` = 0.03u for the parcel side and 0.015u for the handle, palm toward the thing; never put a fist inside either
  object. When she holds the parcel, set its position and turn every frame from the grip and use
  `a.hold(prop, 'L', group, r)`. Her right hand rests at her side during the parcel beats.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle`, the weight on the step, the parcel on the ground. She looks at the iron-weight.
- 1.0 to 1.6: she bows forward (`bow` to 1.0, easing in over 0.4 s) and her right hand grips the weight's handle
  at (0.184, 0.37, 0.20) (reach starts at 1.2, so the hand is on the handle by 1.6). The weight stays on the step.
- 1.6 to 2.4: **the heavy lift.** The weight rises only 0.10u, from y 0.15 to y 0.25, and she strains (bow stays
  1.0, head down toward the handle). She looks at the iron-weight (look window 0.4 to 2.4).
- 2.4 to 3.2: she holds the weight a moment (hand on until 3.2), sets it back down to y 0.15 on the step, and
  straightens (bow back to 0).
- 3.2 to 4.2: she turns her left hand toward the parcel and looks at it (look window 3.6 to 6.8); the left-hand
  reach starts at 3.8, so the hand is on the parcel by 4.2. The parcel stays on the ground until 4.2.
- 4.2 to 4.6: **the easy lift.** Her left hand grips the parcel's side; the parcel rises to y 0.42 at x 0.803,
  z 0.22, with her body straight (bow 0). She looks at the light-parcel.
- 4.6 to 5.2: **the toss.** Her left hand flicks the parcel up: it goes to x 0.723, y 0.75, z 0.22. She looks at
  the light-parcel.
- 5.2 to 6.2: **the float.** The parcel drifts down slowly (0.27u in a full second, no drop) to y 0.48.
  She raises her left hand to meet it and looks at it.
- 6.2 to 6.8: she catches the parcel at x 0.803, y 0.42, z 0.22 and holds it a moment, straight and smiling.
- 6.8 to 7.4: she lowers the parcel back to the ground at x 0.883, z 0.198, and lets go (left-hand reach ends
  7.4); by 7.6 it is at its start x 0.903, z 0.198, exactly as at t = 0.
- 7.6 to 8.0: `Idle`, both things on the ground, exactly as at t = 0, so the loop closes.

## Goals and checks

- Layout: `plans/qwen/qplans/196-light-weight/layout.json`; goals: `plans/qwen/qplans/196-light-weight/goals.json`;
  objects: `plans/qwen/qplans/196-light-weight/objects.json`.
- After every change: `check_goals` with card w1252560 and those goals, loop 8.
- Usual checks from the README: `node --check`, `npm test`, cost check for `^q-light-weight$`, then one full
  inspect run (`--loop 8 --times 0.5,2.0,4.8,5.8,6.5,7.3`) and the orbit render.
- Ask yourself: does the weight strain her and the parcel float — heavy, then light?

## Commit

`軽い: heavy weight strains her, light parcel floats (plan 196)`, then the report as the README says.

## Notes from the real objects

The plan was measured with plain boxes. With the real objects in their places these goals miss; move, turn or scale
things a little so the built scene meets them:

- the iron weight shows (t+0 to t+3.2): fails at t+0 to t+3.2 of 15 moments; t+0: shows 6.11% as big as the kanji (needs ≥ 8) [39/638 pixels]; t+1.5: shows 5.64% as big as the kanji (needs ≥ 8) [36/638 pixels]; t+2: shows 5.17% as big as the kanji (needs ≥ 8) [33/638 pixels]
