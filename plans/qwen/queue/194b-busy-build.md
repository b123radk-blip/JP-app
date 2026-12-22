> **Build from Qwen's own plan** (planning task 194-plan-busy.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `phone`, `bag3`, `parcel` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['phone'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/194b-busy-build.layout.json
Wait: 194b-busy-build-obj-parcel.md
Blind: plans/(?:qwen|haiku)/qplans/(?!194), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!194|019-boushi|examples|<), plans/qwen/objects/(?!194), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!busy\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: glimmer-basalt-mix
Card: w1519290
# Plan 194: 忙しい "busy; occupied" (card w1519290), new scene `q-busy`

Inspect: --loop 8

A new card. The stub `src/effects/vignettes/q-busy.js` is already registered and the card already uses it; the builder
replaces the stub with the scene `q-busy` and rewrites its catalog line in `src/effects/vcat-qw.js` (currently
`VM(1, '(a stub...', [])`) with the real description, models `gal2` and `guy2`, and the real draw-call cost.

**The idea a child should get:** a woman is on the phone with a bag in her other hand — both hands full, already busy.
A man holds out a parcel for her. She cannot take it, so he sets it on the ground instead. Too much to do at once:
busy, occupied.

## Ideas
1. gal2 talks on a phone held to her ear and carries a bag in her other hand while guy2 holds out a parcel toward her; she cannot take it, so he sets the parcel on the ground. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13
2. [no person] A desk with a wall clock, a ringing phone, a steaming kettle, a stack of books and scattered papers, everything demanding attention at once but nothing acts. Scores: instant 2, story 1, life 0, new 2, sense 3 = 8
3. gal2 juggles three balls in the air while papers and a phone crowd around her, busy hands everywhere. Scores: instant 2, story 1, life 3, new 2, sense 2 = 10

**Pick: idea 1**

Payoff: 4.6: guy2 sets the parcel on the ground because gal2's hands are full; she looks down at it and nods at 4.8, and the parcel stays on the ground until 6.9.

**Child test:** what is on screen *is* the meaning — a phone at her ear, a bag in her hand, and a parcel she cannot take.

No `Verb:` line: she never takes the parcel, so this is not a hand-over; the parcel travels and then waits still (goals below).

Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat

## The people and the things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| gal2 | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.47, z 0.05, facing the learner (turn 0), `Idle` the whole loop |
| guy2 | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | feet at x 1.06, z 0.05, facing the learner (turn 0), `Idle` the whole loop |
| the phone | `phone` (`phone.name = 'phone'`), library `OBJECTS['phone'](u * 3, {})` | static, bottom at (0.40, 0.67, 0.18), turn 0 (front +z), at her right ear the whole loop |
| the bag | `bag` (`bag.name = 'bag'`), library `OBJECTS['bag3'](u * 1, {})` | static, bottom at (0.60, 0.32, 0.20), turn 0 (front +z), in her left hand the whole loop |
| the parcel | `parcel` (`parcel.name = 'parcel'`), `OBJECTS['parcel'](u * 1, {})` (see `objects.json`) | keys below; turn 0 (front +z) at every key |

- Import the objects once at setup: `import { OBJECTS } from '../pieces/objects/index.js'`. The phone is at scale 3 and
  the parcel and bag at scale 1, exactly as the layout. Never draw your own version of any of them. The parcel is
  0.29 x 0.20 x 0.24 u at scale 1 (its origin is its bottom middle, length along x, front +z), with a red ribbon
  band down the front, a pale label, a ribbon knot with two loops on top, and ribbon tails merged into the body
  mesh. The tails are part of the single body mesh (named `parcel`): no separate `tailA` / `tailB` meshes, and the
  scene never adds tail meshes of its own.
- Why plan-check reports the tails as sunk, and why the built scene will not have it: plan-check renders the
  parcel object as it stands on disk today, which still returns two separate L-shaped tail meshes (`tailA`,
  `tailB`) over the front and back faces. Each tail's lowest vertex sits on its face inside the ribbon band's
  protruding footprint, so the support ray from that vertex down hits the box top and reports `SUNK INTO` by
  0.09u (only at t+6 to 6.5, while the parcel rests unheld on the ground; while a hand is on it the tails count
  as carried). `objects.json` is the parcel's spec and the object task builds it from that spec: both tails merged
  into the body mesh, one mesh named `parcel` plus the knot. With no separate tail meshes there is nothing for the
  support test to measure against the body, so the fault cannot occur. If the on-disk `parcel.js` still returns
  `tailA` / `tailB`, remake the object from `objects.json` before building — a scene or layout change cannot fix
  a mesh split inside the object, and keeping a hand on the parcel through its rest would break the `rests` goal
  at the same moments.
- The phone's key is its bottom middle (the object's origin rests on the ground): bottom y 0.67 puts its middle at
  y 0.79, her head-middle height, x 0.07 left of her head and 0.13 in front of it — at her ear, protruding past her
  head from the learner's seat, not hidden behind it.
- The bag's key is its bottom middle: bottom y 0.32, middle y 0.40, in front of her left hip. Her left hand grips the
  bag's strap top; aim the grip at the thin strap, never at the fat of the bag body.
- The parcel's keys are its bottom middle, as in `layout.json`: (1.38, 0.40, 0.15) at his left side (left hand),
  (0.86, 0.44, 0.22) held out to the left of his body (right hand), (1.44, 0.00, 0.22) resting on the ground in front
  of him, back to (1.38, 0.40, 0.15). Between those, it dips to hip height (y 0.25) before sliding, so it never
  crosses in front of his torso. Its front face (+z) faces the learner at every key, so the ribbon and label show.
- Every person calls `a.pose('Idle', t)` first, then `a.alive(v, { loop, look, lookK })` right after. Gal2 looks at the
  parcel from 3.0 to 5.6; guy2 looks down at the parcel on the ground from 5.6 to 6.9 (layout `looks`, goals below).
- Guy2's `visible` goal is min 70, not 85: while he holds the parcel out, the parcel covers his right arm and shoulder
  edge (his head, torso and legs all show; the seat picture confirms it). Gal2 keeps min 85.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 2.2: both `Idle`. Gal2 talks: right hand grips the phone at her ear, left hand holds the bag by its strap.
  Guy2 holds the parcel at his left side with his left hand. The phone stays at her ear the whole loop.
- 2.2 to 3.4: guy2 shifts the parcel from his left hand to his right, dips it to hip height (y 0.25) and slides it out
  to the left of his body, then raises it to (0.86, 0.44, 0.22) held out toward her (keys above; the right hand
  follows the parcel the whole way). Gal2 turns her head to look at it from 3.0.
- 3.4 to 4.6: the parcel waits still in the air between them. Gal2 shakes her head gently (turn her head side to side,
  about 12°, three small shakes) — she cannot take it, both hands are full. Guy2 holds it out.
- 4.6 to 5.6: guy2 takes the parcel back to his left hand, bows (0.9) and lowers it by hip height to the ground in
  front of him at (1.44, 0.00, 0.22) and lets go; his left hand comes back down. Gal2 looks down at the parcel and
  nods once (head down and back, 4.8 to 5.4).
- 5.6 to 6.9: the parcel rests on the ground. Guy2 looks down at the parcel on the ground. Both stay `Idle`, alive.
  Nothing else moves.
- 6.5 to 7.8: guy2's left hand comes to the parcel resting on the ground, then at 6.9 he bows (1.0, `bow` eased in
  and out over 0.4 s) and lifts it, drifting slightly left, back to his left side (1.38, 0.40, 0.15). The bend is what
  brings his hand down to floor height; without it the reach is too far.
- 7.8 to 8.0: both `Idle`, parcel at his side, phone at her ear, bag in her hand — exactly the t = 0 picture, so the
  loop closes.

## Code notes

- Imports: `import * as THREE from 'three'; import { acts, timeline, bump, inOut, between } from './timeline.js';
  import { actor } from './model-kit.js'; import { between, places } from './helpers.js';
  import { ADULT } from './q-common.js'; import { OBJECTS } from '../pieces/objects/index.js';`
  Then `const { L, W, toWorld } = places(stage, group);` — `.position` points use `L`, hand and look points use `W`.
- Structure as in `q-pour.js`: `function busyScene(ctx, spec, stage) { const u = stage.u, group = new THREE.Group(),
  { L, W, toWorld } = places(stage, group); const loop = 8; ... return { group, step(t) { const A = acts(ctx, t, loop),
  pre = A.u < 0, v = pre ? -1 : A.v; ... } }; }`, exported as `SCENES = { 'q-busy': busyScene }`.
- Use `OBJECTS['parcel']` built to the `objects.json` spec (single body mesh named `parcel` with the tails merged
  in, plus the knot mesh) — never add separate tail meshes in the scene. Move the parcel with a key list
  interpolated exactly as `layout.json` (linear between keys, or `timeline` beats with
  the same end seconds and the same end positions); set `parcel.position.copy(L(x, y, z))` every frame. While a hand
  is on it (left hand 0 to 2.6, right hand 2.2 to 5.3, left hand 4.9 to 5.6 and 6.5 to 8) grip the parcel's middle
  with that hand every frame: `guy.grip(side, toWorld(parcel middle), toward, 0.03 * u, k)` with `toward` from his hand
  to the parcel — the parcel itself is placed by its keys above, so the hand follows it and the fist never sinks into
  the box. While the parcel is on the ground (5.6 to 6.9) place it by its keys and let his hand ease down to his side.
- Gal2's phone: `gal.grip('R', phone middle in world, toward, 0.015 * u, 1)` every frame, then `gal.hold(phone, 'R',
  group, 0.015 * u)`; the phone's key stays fixed, so the grip is on the thin phone, clear of her head. Her bag:
  `gal.grip('L', strap top in world, toward, 0.015 * u, 1)` then `gal.hold(bag, 'L', group, 0.015 * u)`, aiming at the
  strap, not the bag body.
- Head shake and nod are bone turns after `pose`/`alive`: shake with `gal.turn('Head', 0, 0, 0.21 * bump(v, 3.6, 0.3)`
  alternating sign over 3.4 to 4.6 (three bumps), nod with `gal.turn('Head', 0.25 * bump(v, 4.8, 0.6))`. Keep neck turns
  under 30° (the `looks` goals use max 30 for gal2, max 50 for guy2 looking down).
- All beats are pure functions of `v` (`timeline`/`bump`/`between`); no state, no `Math.random`. The parcel returns to
  (1.38, 0.40, 0.15) by 7.8 and both people are in the `Idle` pose at v = 8, matching v = 0.

## Goals and checks

- `plans/qwen/qplans/194-busy/goals.json` (22 goals): big/sees for parcel, bag and phone; visible gal2 (85), guy2 (70)
  and kanji; touches for all three held things; clear for both people; the phone at her ear; the parcel resting, moving
  left and waiting still; both `looks`; two picture questions (key thing at t 4.0, payoff strip [1, 4, 5.5]).
- After every change: `check_goals` with card w1519290, goals `plans/qwen/qplans/194-busy/goals.json`, loop 8.
  Then `node --check` on the files changed, `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-busy$"`,
  `node scripts/motion.mjs w1519290 --goals plans/qwen/qplans/194-busy/goals.json` (snaps must say `none`), one full
  inspect run and the orbit render. Ask yourself: would a child see a woman with her hands full who cannot take a
  parcel, so it goes on the ground?

## Commit

`忙しい: hands-full woman cannot take the parcel (plan 194)`, then the report as the README says.

## Lint notes

## Notes from the parcel check

- "ribbon band shows on the front" does not show from the card view, only three-quarter / from low in front. If the scene depends on it, turn or tilt the parcel so that side faces the learner.
