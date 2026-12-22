> **Build from Qwen's own plan** (planning task 195-plan-soap.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `soap-bar` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['soap-bar'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/195b-soap-build.layout.json
Wait: 195b-soap-build-obj-soap-bar.md
Blind: plans/(?:qwen|haiku)/qplans/(?!195), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!195|019-boushi|examples|<), plans/qwen/objects/(?!195), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!soap\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: glimmer-basalt-mix
Card: w1382590
# Plan 195: 石鹸 "soap" (card w1382590), new scene `q-soap`

Inspect: --loop 7

A new card. The scene is `q-soap` in `src/effects/vignettes/q-soap.js` (stub, already registered and used by the
card; the builder replaces the file and rewrites its catalog line in `src/effects/vcat-qw.js`). Layout:
`plans/qwen/qplans/195-soap/layout.json`, goals: `plans/qwen/qplans/195-soap/goals.json`, objects:
`plans/qwen/qplans/195-soap/objects.json`. Read `plans/qwen/CHEATSHEET.md` first. No verb template fits
(rubbing is not in `plans/qwen/verbs/index.json`).

## Ideas

1. A woman holds a pink bar between both palms, rubs it back and forth, white foam grows over the bar and bubbles pop up as she smiles. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A pink bar sits alone on a dish; bubbles rise from it and a foam mound grows on its top until bubbles pop. Scores: instant 2, story 2, life 1, new 2, sense 2 = 9
3. A woman stands at a tall sink, scrubs her hands under running water, then holds up her soapy hands. Scores: instant 3, story 2, life 2, new 1, sense 3 = 11

**Pick: idea 1**

Payoff: 4.6: white foam covers the bar and three bubbles pop up: she looks at the foam and nods, happy.

Child test: a pink bar between her palms with white foam growing on it *is* a bar of soap being used.

## The people and the things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.65, z 0.22, facing the learner (turn 0) |
| the soap bar | `soap` (`soap.name = 'soap'`), object `soap-bar` | bottom middle at (0.85, 0.44, 0.34), pitch 35° (top toward the learner), held between her palms, to her side so it does not hide her |
| the foam | `foam` (`foam.name = 'foam'`), white | a puff cluster on top of the soap, growing from 2.6 to 3.2, gone by 6.6 |
| three bubbles | `bubble1`, `bubble2`, `bubble3` | rise from the foam at 4.6 to 5.6, gone by 5.9 |

- The soap is a library-style object made first from `objects.json` (`soap-bar`, scale 4.5, box
  [0.261, 0.086, 0.167] u): `OBJECTS['soap-bar'](u * 4.5)`, resting on its origin, length along x, top face up.
  Place it in a Group and move/turn the Group as the keys say; never draw your own version. Its pink top
  (#f08aa8 body, pale pink front) must read against the sky behind it.
- Both hands grip the bar by its two short ends, palm against the end face, never inside the bar:
  right hand on the -x end (0.72, 0.44, 0.34), left hand on the +x end (0.98, 0.44, 0.34). Aim each grip at the end face centre, radius 0.012u.
  While rubbing, pass each frame the bar's live end position (its position plus/minus half its length along
  its own x, tilted by the pitch) to `a.grip`, then place the bar from the hands: keep the bar's centre
  between the two grip points, so the bar moves with the hands, never the other way round.
- The foam is a cluster of about 8 white spheres (one `many()` pool or one merged `solidProp`, name `foam`)
  centred on the bar's top, scaled from 0.35 at 2.6 to 1.0 at 3.2, held to 5.9, scaled back to 0.35 by 6.6.
  `foam.userData.flies = true` (it sits on the bar, not on the ground). The bubbles are three pale-blue
  spheres (r 0.035, 0.030, 0.025), `userData.flies = true`, hidden (scale 0) except 4.6 to 5.9.

## Timing (loop 7 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle`, both hands already gripping the bar ends at (0.85, 0.44, 0.34), pitch 35°. She looks at
  the bar from 1.2 on.
- 1.9 to 4.3: **rubbing.** The bar slides x 0.85 -> 0.89 -> 0.81 -> 0.89 -> 0.81 -> 0.89 -> 0.81 (first stroke 1.9 to 2.3, then every 0.4 s),
  y 0.44 -> 0.45 on the rightward strokes, back to 0.44 on the leftward ones, z and pitch unchanged.
  Both grips follow the live end positions every frame. Her chest leans slightly toward the bar with each
  stroke (`a.turn('Torso', ...)` up to 0.06, in step with the strokes).
- 2.6 to 3.2: foam grows on the bar's top (scale 0.35 to 1.0). 3.2 to 5.9: foam stays full.
- 4.6 to 5.6: **payoff.** The three bubbles rise from the foam: bubble1 (0.98, 0.62, 0.34) to (0.95, 0.90,
  0.36), bubble2 (0.90, 0.62, 0.33) to (0.96, 0.86, 0.36), bubble3 (0.84, 0.62, 0.35) to (0.84, 0.94, 0.41).
  She nods (0.15 to 0.55 s after the bubbles start, at 4.8 to 5.3, using
  `a.turn('Head', 0.25 * inOut(v, 4.8, 0.15, 5.15, 0.15))`, not `a.nod`) and keeps looking at the foam.
- 5.9 to 6.6: bubbles hidden, foam scales back to 0.35. 6.6 to 7.0: `Idle`, bar back at (0.85, 0.44, 0.34)
  pitch 35°, hands on its ends: the loop ends where it started.

Every frame: `a.pose('Idle', t)` first, then `a.alive(v, { loop: 7, look: W(0.85, 0.48, 0.35), lookK: ... })`
(lookK 1 from 1.2 to 5.8, easing in and out over 0.4 s), then the grips. Keep the recipe's motion `none`.

## Code notes

- Imports: `import * as THREE from 'three';` `import { acts, timeline, bump, inOut, between, lerp } from
  './timeline.js';` (only what you use) `import { actor } from './model-kit.js';` `import { between, places }
  from './helpers.js';` `import { ADULT } from './q-common.js';` `import { OBJECTS } from
  '../pieces/objects/index.js';` `import { solidProp } from '../pieces/kit-rig.js';` `import { G, merge,
  mesh, solid } from '../pieces/shape-kit.js';` `import { many } from '../pieces/kit-things.js';`
  `const { L, W, toWorld } = places(stage, group);` Points for `.position` are `L`, points for hands and
  looks are `W` (or `toWorld` of a live prop position).
- The bar's end points each frame: take the bar Group's world position, offset by half its length
  (0.131u) along the bar's own x after the 35° pitch, convert with `toWorld` for `a.grip`. Grip
  signature: `a.grip(side, centre, toward, r, k)` with `toward` from the hand toward the bar end
  (for the right hand, -x in the bar's frame; for the left hand, +x), `r = 0.012 * u`, `k = 1` while
  gripping (ease k in 0.4 s at 0.4). Do not use `a.hold` (one hand only); two hands grip and the bar is
  placed by hand from the grip points.
- Rubbing: build the bar's centre from a `timeline(v, { rub: [2.0, 2.4] })`-style key list instead: use
  `inOut`/`between` chains or a small keyframe lerp on v with the exact x/y table above; write every frame
  as a pure function of t (no state, no `Math.random`). Foam scale and bubble positions are pure functions
  of v with `between`/`inOut`. Bubbles hidden outside 4.6-5.9: scale 0.
- Catalog line (`src/effects/vcat-qw.js`, `q-soap`): real description, `VM(dc, 'a woman rubs a pink bar
  between her palms until foam and bubbles pop up', ['gal2'])`, dc = gal2's 6 + soap-bar budget 2 + foam 1 +
  bubbles 1 = 10.

## Goals and checks

- `check_goals` with card w1382590, goals `plans/qwen/qplans/195-soap/goals.json`, loop 7.
- If a `touches` goal FAILs, `measure` the hand and the soap at the failing moment and move the grip point
  to the end face, never into the bar. If `big`/`sees` on the soap FAILs, raise the pitch toward 40° or
  keep the bar at z 0.34; do not shrink the hands' reach.
- When every goal passes: `node --check` on the changed files, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-soap$"`, one full inspect run, then the orbit render.

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## Commit

`石鹸: woman rubs a pink bar until foam and bubbles pop up (plan 195)`, then the report as the README says.

## Notes from the soap-bar check

- "has what a real one doesn't: thin darker-pink flat plate underneath, slightly wider than the body" is not right on it yet: don't build the action on that part.

## Notes from the real objects

The plan was measured with plain boxes. With the real objects in their places these goals miss; move, turn or scale
things a little so the built scene meets them:

- the soap shows big (t+2.4 to t+4.5): fails at t+3 of 13 moments; t+3: shows 7.73% as big as the kanji (needs ≥ 8) [70/905 pixels]
