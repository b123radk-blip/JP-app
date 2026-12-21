# Plan 190: 軽い "light; feeling light" (card w1252560), new scene `q-light-weight`

Card: w1252560
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 6

The stub `src/effects/vignettes/q-light-weight.js` is already registered and the card already uses it; the
catalog line is in `src/effects/vcat-qw.js` (`'q-light-weight': VM(...)`). Layout: `layout.json` beside this
plan, goals: `goals.json` beside this plan, objects: `objects.json` beside this plan. Read
`plans/qwen/CHEATSHEET.md` first.

## Ideas

1. A girl holds a big feather low in her right hand, then lets go and the feather floats slowly up out of her
   hand; she looks up after it and hops lightly, both arms up, while a grey stone sits heavy on the ground
   beside her. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A feather drifts up on a breeze past a motionless stone that sinks and stays on the ground; the
   feather rises higher and higher, the stone never moves. Scores: instant 2, story 2, life 1, new 2, sense 3 = 10
3. A girl carries a big parcel overhead straining under its weight, then the parcel suddenly floats up on its
   own and she drops her arms in surprise. Scores: instant 2, story 3, life 2, new 3, sense 1 = 11

**Pick: idea 1**

Payoff: 2.6: the feather leaves her hand and floats up on its own; 0.3 s later (2.9) she looks up after it and
hops lightly, arms up, and the feather stays high on screen until 4.6.

Child test: a feather floating up out of her hand while a stone sits still on the ground *is* "light".

Verb: leap (her hop off the ground at 2.9-3.5 meets the leap template: rises 0.22u, comes back down, seen in the air)

Skills: animate-beats, hold-a-prop, pose-a-person, read-from-the-seat

## The people and props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x 0.62, z 0.10, facing the learner, whole loop |
| the feather | `feather` (`feather.name = 'feather'`), the new object `big-feather` (`OBJECTS['big-feather'](u * 4)`), cream vanes #f5ead0, brown shaft | held low in her right hand at (0.46, 0.34, 0.20) (centre), floats up to (0.55, 1.15, 0.28), drifts back down to (0.46, 0.34, 0.20) |
| the stone | `stone` (`stone.name = 'stone'`), one grey #7a7f88 ball, radius 0.09u | centre (1.0, 0.08, -0.12) (bottom 0.01u into the ground, clear of her feet), never moves |

- **Feather:** length along x, front (+z) showing the vane face, at `scale` 4 (objects.json `scaleWhy`: the
  feather is the whole story). Place it in a `THREE.Group` (`featherGroup`, named `feather`); the group moves
  and turns, the object inside it never does. `pivot` is the middle: turn the group about its centre.
  `feather.userData.flies = true` on every mesh (it is in the air on purpose).
- **Stone:** `mesh(G.sphere(0.09 * u, 0, 0.09 * u, 0), solid(0x7a7f88))` at `L(1.0, 0.08, -0.12)` (bottom 0.01u into the ground). No keys, no motion.
- The girl's right hand is on the learner's left. Her right hand holds the feather's shaft (middle of the
  feather, `grip` radius 0.02u, `toward` from the hand to the feather centre). Her left hand stays at her side
  until 2.6, then goes up beside her right hand.

## Timing (loop 6 s; nothing moves while the strokes draw; `v` = seconds into the action)

- 0 to 1.8: `Idle`. She holds the feather low in her right hand (`grip` + `hold`), looking at it from 0.8
  (`alive` look, `lookK` easing in over 0.4 s, until 2.8).
- 1.8 to 2.6: she holds the feather steady and looks at it; nothing moves except her breathing. At 2.4 the
  release blend starts (see next beat).
- 2.4 to 2.8: release. `holdK` eases 1 -> 0 over 0.4 s; the feather switches from the hand to its flight path
  (the layout keys, starting at the held place (0.46, 0.34, 0.20)), tumbling gently: pitch 0 -> -8 -> 10 -> 6,
  roll 0 -> -10 -> 12 -> 10 degrees. Both hands come up empty (right to (0.52, 0.72, 0.18), left to
  (0.72, 0.72, 0.18)) from 2.6, eased in over 0.4 s.
- 2.9 to 3.5: **payoff.** The feather is at (0.55, 1.12, 0.28), well above her raised hands; she looks up
  after it (`alive` look follows the feather) and hops: her whole group rises 0.22u and comes back (one leap, 2.9 to 3.5, peak at 3.2).
- 3.5 to 4.6: she keeps watching the feather float high at about (0.55, 1.15, 0.28), arms still up, then the
  hands ease down from 3.8.
- 4.4 to 6.0: the feather drifts slowly back down to (0.46, 0.34, 0.20) (low by 5.3) and her right hand meets it again
  (`grip` + `hold`, eased in over 0.4 s from 4.4; the hold runs to the loop end so the hand never snaps at the wrap).
- 5.6 to 6.0: `Idle`, feather held low, exactly as at t = 0, so the loop closes.

Every moved thing is back at its t = 0 place and pose by 6.0. The stone never moves.

## Code

- Replace the stub `src/effects/vignettes/q-light-weight.js` with the scene `q-light-weight`, exported as
  `SCENES`. Start the file with a comment describing the scene beat by beat. Keep the registration in
  `qwen-batch.js` (already there).
- Imports (exactly these):
  `import * as THREE from 'three';`
  `import { acts, timeline, inOut, between, bump } from './timeline.js';`
  `import { actor } from './model-kit.js';`
  `import { places } from './helpers.js';`
  `import { ADULT } from './q-common.js';`
  `import { OBJECTS } from '../pieces/objects/index.js';`
  `import { G, mesh, solid } from '../pieces/shape-kit.js';`
- Setup, once: `const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);`
  `const gal = actor('gal2', ADULT * u); group.add(gal.group);`
  `const featherGroup = new THREE.Group(); featherGroup.name = 'feather'; featherGroup.add(OBJECTS['big-feather'](u * 4)); group.add(featherGroup);`
  Mark every feather mesh `userData.flies = true`. Stone as above.
- Flight path: a function `flight(v)` returning `[x, y, z, pitchDeg, rollDeg]` by linearly interpolating the
  layout keys (the seven feather keys in `layout.json`), used only while `holdK === 0`. Held place while
  `holdK > 0` comes from the hand, never from `flight`.
- Every frame, in this order: `const A = acts(ctx, t, 6), pre = A.u < 0, v = pre ? -1 : A.v;`
  `gal.pose('Idle', t);` then `gal.alive(v, { loop: 6, look: toWorld(featherCentre), lookK })` with
  `lookK = inOut(v, 0.8, 0.4, 3.6, 0.4)` (0 while `pre`). `featherCentre` is the feather group's current
  position as a world point (`toWorld(featherGroup.position)`).
- Hold: `holdK = Math.max(inOut(v, 0, 0.4, 2.6, 0.4), between(v, 4.4, 4.8))` (the first term is 1
  from the start, since it eases in from 0; the second stays 1 to the loop end, so the hand is on the
  feather at t = 6 exactly as at t = 0). While `holdK > 0`: `gal.grip('R', toWorld(flightRest), new
  THREE.Vector3(0, 0, 1), 0.02 * u, holdK)` where `flightRest` is the held rest point `L(0.46, 0.34, 0.20)`
  (while held, the feather's centre is the hand's target; use the feather group's live position once
  `hold` has placed it: grip first, then `gal.hold(featherGroup, 'R', group, 0.02 * u)`), then place the
  group with `hold` so the shaft rests against the palm, never inside the fist. While `holdK === 0`:
  `featherGroup.position.copy(L(...flight(v)))` and `featherGroup.rotation.set(pitch * D, 0, roll * D)`
  (build the feather along x, so pitch is about x and roll about z; `D = Math.PI / 180`).
  Blend the two at the release: when `0 < holdK < 1`, lerp the group's position from `flight(v)` toward the
  held position by `holdK`, and scale the pitch/roll by `holdK`.
- Arms up (only while `holdK === 0`): `upK = inOut(v, 2.6, 0.4, 3.8, 0.4)`;
  `gal.handTo('R', W(0.52, 0.72, 0.18), upK)` and `gal.handTo('L', W(0.72, 0.72, 0.18), upK)`. While
  `holdK > 0` the left hand is left to the clip.
- Hop: `gal.group.position.y = gal.group.position.y + bump(v, 2.9, 0.6) * 0.22 * u` (set the group position
  from `L(0.62, 0, 0.10)` first, then add the hop on top).
- While `pre` (strokes drawing): hold the t = 0 pose: feather at `L(0.46, 0.34, 0.20)`, grip on, no hop.
- Catalog line in `src/effects/vcat-qw.js`: `'q-light-weight': VM(9, 'a girl holds a big feather, lets go and it floats up, she looks up and hops lightly; a stone sits heavy beside her', ['gal2'])`
  (dc 9 = gal2 6 + feather object 2 + stone 1; adjust only if the built draw calls differ, and re-run the
  cost check).
- Example to copy the grip/hold shape from: `src/effects/vignettes/q-pour.js`.

## Goals and checks

- `check_goals` with card w1252560, goals `plans/qwen/qplans/190-light-weight/goals.json`, loop 6, after
  every change. The `probe` goals run only on the built scene (they show as BUILD in plan-check).
- If `touches` fails at the start, `measure` the right hand and the feather at t = 1.5 and move the grip
  point along the shaft, never the person. If `clear` fails, the fist is inside the feather: raise the grip
  radius target so the palm rests on the shaft's side.
- If `looks` fails, the head is not turning enough: check `alive`'s `look` gets a world point (`toWorld`),
  not an `L` point, and that `lookK` is 1 inside [1.2, 3.4].
- When every goal passes: `node --check` on the changed files, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`, one full inspect run, then the orbit
  render. Ask yourself: would a child see a feather float up out of her hand while a stone stays put?

## Known open item (plan-check, last run: 21 of 22 PASS, 2 BUILD)

- `visible: gal2` min 85 FAILs while the feather is held (t+0 to t+3 and t+5 to t+5.75: 78-80% visible).
  Cause: the feather is 0.53u wide against her 0.37u width, so at hip height it covers about a fifth of her
  legs. Four tries were made: held at (0.48, 0.42, 0.20), held tilted 40 degrees, held at (0.46, 0.34, 0.20),
  held at her side in depth (0.40, 0.42, 0.0) — the last two went through her torso or still covered 22%.
  Everything else passes (all reaches OK, no snaps, no other faults except her wanted 0.22u hop). Builder:
  keep the goal at 85; if the built grip puts the feather clear of her legs (e.g. grip the shaft near its
  left end so the vane hangs to the learner's left of her body), it should pass — do not lower the goal.

## Lint notes

- idle: the 0-1.8 s hold and the 5.6-6.0 s close are the loop's rest (2.2 s across the wrap); she is alive in both (breath, weight shift, glances at the feather — the plan-check alive goal passes), and the action fills 1.8-5.6 s.
- rests: the stone is a static ball placed 0.01u into the ground and never lifts or bobs; the warning's lifts come from the girl's hop, not the stone.
- words: the feather's must-have parts now carry fractions of the length (0.9, 0.1, 0.05) as the lint asks.

## Commit

`軽い: feather floats up out of her hand, she hops light (plan 190)`, then the report in
`plans/qwen/done/190-plan-light-weight.md` as the README says.
