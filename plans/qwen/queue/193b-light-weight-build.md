> **Build from Qwen's own plan** (planning task 193-plan-light-weight.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `iron-weight`, `light-parcel` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['iron-weight'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/193b-light-weight-build.layout.json
Wait: 193b-light-weight-build-obj-iron-weight.md, 193b-light-weight-build-obj-light-parcel.md
Blind: plans/(?:qwen|haiku)/qplans/(?!193), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!193|019-boushi|examples|<), plans/qwen/objects/(?!193), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: glimmer-basalt-mix
Card: w1252560
# Plan 193: 軽い "light; feeling light" (card w1252560), new scene `q-light-weight`

Inspect: --loop 8

**The idea a child should get:** a girl strains under a big black iron weight, lifts it only a little and gives up,
then picks up a small white parcel with one hand and leaps into the air, happy. Heavy is hard; light is easy and
fun. The contrast is the meaning.

Child test: a girl who can barely move a heavy iron weight picks up a little parcel and jumps — that *is* "light".

## Ideas
1. A girl strains to lift a big black iron weight, lifts it a little and gives up, then picks up a small white parcel with one hand and leaps. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A feather drifts down slowly beside a stone that plummets to the ground with dust. Scores: instant 2, story 1, life 1, new 3, sense 3 = 10
3. A man tries to lift a heavy dumbbell overhead, drops it, then lifts a balloon and floats up smiling. Scores: instant 2, story 2, life 2, new 1, sense 2 = 9

**Pick: idea 1**

Payoff: 5.2: she leaps into the air holding the light parcel. She reacts in the same moment (both feet leave the
ground by 0.18u at the 5.5 peak, right hand up) and stays airborne with the parcel until 5.8.

## Code

- `src/effects/vignettes/q-light-weight.js` is a stub: replace it with the scene `q-light-weight`, exported as
  `SCENES`. Start the file with a comment describing the scene beat by beat. It is already registered
  (`qwen-batch.js`) and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-light-weight': VM(...)`). Rewrite it with the real
  description, models `['gal2']` and the real draw-call cost (person 6 + iron-weight 3 + light-parcel 3 = 12).
- Imports: `import * as THREE from 'three';`, `acts, timeline, bump, inOut` from `./timeline.js`,
  `actor` from `./model-kit.js`, `between, places` from `./helpers.js`, `ADULT` from `./q-common.js`,
  `OBJECTS` from `../pieces/objects/index.js`, `burst, stars` from `../pieces/kit-things.js`.
  `const { L, W, toWorld } = places(stage, group);`
- Objects are built once at setup from `objects.json`:
  `const weight = OBJECTS['iron-weight'](1.5 * u); weight.name = 'iron-weight';`
  `const parcel = OBJECTS['light-parcel'](1.5 * u); parcel.name = 'light-parcel';`
  Move/turn only their holder groups with `L(...)` points; never rebuild them per frame.
- The recipe's motion stays `none` (the card already has it); all movement below is the scene's own.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.55, z 0.12, facing the learner (turn 0) |
| the iron weight | `iron-weight` (object, scale 1.5: box 0.24 x 0.30 x 0.24) | bottom middle at x 0.18, z 0.12, flat base on the ground |
| the light parcel | `light-parcel` (object, scale 1.5: box 0.24 x 0.195 x 0.195) | bottom middle at x 0.96, z 0.26, on the ground (in front of her; x 0.89 on the ground would overlap her 0.50-wide Idle box) |

- The weight is black iron: a flat round base disc, a round bell above it, and a handle rising above the bell
  (see `objects.json`). The parcel is a white square box with a red ribbon cross on its front (+z) and one white
  feather sticking out of the top.
- **Hold the weight by its handle, never by its bell — one hand (right), like a kettlebell.** While she grips it, each
  frame call `a.grip('R', handleCentre, toward, 0.02 * u, k)` with `handleCentre` = the weight's live handle point
  (its top, `W(0.28, 0.35 + weightY, 0.22)`, updated as the weight rises), `toward` pointing from the hand into the
  handle, then set the weight's position yourself each frame from the beat keys below and keep the grip on the
  handle. The fist must never sink into the bell: aim at the thin handle bars at y 0.28-0.30, above the bell's top.
- **Hold the parcel by its top edge** with her left hand: `a.grip('L', parcelTop, toward, 0.02 * u, k)` with
  `parcelTop` = the parcel's live top point, then `a.hold(parcel, 'L', group, 0.02 * u)` — the parcel rests
  against the palm, never inside the fist. It is carried in front of her chest at x 0.89, z 0.26, clear of her head (it moves 0.07u left and forward as she
lifts it, from its ground spot at x 0.96). That carried spot is closer and more toward the learner than the first
draft's x 0.94, z 0.12, where the blockout hand fell short of its surface and the parcel read as floating detached.
- Every frame: `gal.pose('Idle', t)` first, then `gal.alive(v, { loop: 8, look: ..., lookK: 1 })` with `look`
  the weight's world point from 0-2.6, the parcel's world point from 4.2-6.6, and `W(0.55, 0.5, 0.12)` otherwise.
- During the weight strain (1.0-4.0) she bends: `gal.turn('Abdomen', 0.35 * inOut(v, 1.0, 0.4, 3.6, 0.4))`
  (forward, +x axis). She is upright again from 4.4 on.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle`, upright, looking at the iron weight. Both props on the ground.
- 1.0 to 2.6: her right hand reaches to the weight's handle (reach eases in over 0.4 s, so the grip is on by 1.4);
  she bends forward (bow to 0.35). She looks at the weight.
- 2.6 to 3.4: she strains and lifts the weight slowly to y 0.14 (its bottom), still bent, right hand on the handle.
- 3.4 to 4.0: she gives up: the weight comes back down to the ground, she straightens.
- 4.0 to 4.2: her right hand lets go and drops back; from 4.2 her left hand reaches to the parcel's top (grip on by 4.6).
- 4.6 to 5.2: she picks the parcel up with her left hand, lifting it to chest height (bottom at y 0.40, in front
  of her at x 0.89, z 0.26). She looks at the parcel.
- 5.2 to 5.8: **the payoff — she leaps.** Her feet leave the ground by 0.18u (a smooth up and down, peaking at
  5.5), the parcel goes up with her (bottom y 0.58 at the peak, x 0.89, z 0.26), her right hand rises to about
  (0.38, 0.80, 0.12) in world u. Every frame during 5.2-5.8 set `gal.group.userData.flies = v >= 5.2 && v <= 5.8`
  (and clear it outside that window): she is airborne on purpose, so the built scene's fault scan must not call
  her floating. The blockout cannot set `flies` on a model (blockout only honours it on non-model things), which
  is why plan-check still lists the one FLOATS ABOVE fault at 5.5 — see "Goals and checks".
  Three gold star bursts (`burst(u, { s: 0.035 })`, `userData.flies = true`) pop at (0.30, 0.75, 0.35) at 5.3,
  (0.85, 0.80, 0.35) at 5.45 and (0.55, 0.95, 0.35) at 5.6 — none over her eyes.
- 5.8 to 6.2: she lands, still holding the parcel at chest height, upright.
- 6.2 to 6.8: she sets the parcel back down on the ground and her left hand lets go.
- 6.8 to 8.0: both `Idle`, upright, both props on the ground, so the loop ends where it started.

## Goals and checks

- Goals are in `goals.json` beside this plan; the layout in `layout.json`; the objects in `objects.json`.
- After every change: `node scripts/plan-check.mjs w1252560 plans/qwen/qplans/193-light-weight/layout.json
  --goals plans/qwen/qplans/193-light-weight/goals.json` (planner) and `check_goals` with card w1252560, that
  goals file, loop 8 (builder).
- The only whole-loop fault the layout shows is the intended jump: at 5.5 the girl FLOATS ABOVE the ground by
  0.18u (her feet leave the ground, 5.2-5.8). That is the payoff, not a fault to fix, and the built scene will not
  report it: the builder sets `gal.group.userData.flies` only inside 5.2-5.8 (above), which is exactly what the
  fault scan tests on a model. If that line is missing, the built inspect will show the same 0.18u FLOATS ABOVE
  at 5.5 — add the line, do not shrink the jump.
- The "reads as heavy then light" probe is a THREE-picture strip, `t: [3.4, 4.9, 5.5]`, because its question asks
  what changes "from picture 1 to picture 3": picture 1 is the strain peak (weight up 0.14u, girl bent, right hand
  on the handle), picture 2 is the parcel already rising (bottom y about 0.30u, left hand on it, girl upright),
  picture 3 is the leap peak (girl up 0.18u, parcel bottom y 0.58u, right hand up). The first draft asked for
  picture 3 while showing only two frames, and the parcel sat at x 0.94, z 0.12 with the hand short of its surface,
  so the jump read as a floating box; both are fixed here. The probe stays `"blockout": true`: it is answerable
  from position and motion alone (the blockout parcel is a plain white box, with no ribbon or feather yet).
- The weight and parcel must both read from the learner's seat: if a `big` or `sees` goal FAILs, move the prop
  closer to x 0.18 / 0.89 (parcel z 0.26, in front) or raise its scale — do not shrink the girl. If a `touches` goal FAILs,
  `measure` the hand and the prop at the failing moment and aim the grip at the thin handle / top edge, not the fat.
- If `clear` FAILs on the girl, the fist is inside the bell or the parcel: move the grip point up by 0.02u.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`, then one full inspect run and the
  orbit render. Ask yourself: would a child see heavy-is-hard, light-is-a-jump?

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## Commit

`軽い: girl strains under an iron weight, leaps with a light parcel (plan 193)`, then the report as the README says.

## Notes from the light-parcel check

- "feather sticks out" is not right on it yet: don't build the action on that part.
- "missing: a white feather sticking up out of the top of the box" is not right on it yet: don't build the action on that part.

## Notes from the real objects

The plan was measured with plain boxes. With the real objects in their places these goals miss; move, turn or scale
things a little so the built scene meets them:

- the parcel rests on the ground at rest (t+0 to t+4.2): fails at t+0 to t+4 of 17 moments; t+0: light-parcel (white #f7f5ef): SUNK INTO T4 mesh light-parcel (red #d92632) (gap -0.2u)
- the parcel rests on the ground again (t+7.6 to t+8): fails at t+7.75 of 1 moments; t+7.75: light-parcel (white #f7f5ef): SUNK INTO T4 mesh light-parcel (red #d92632) (gap -0.2u)
- her right hand grips the weight handle (t+1.4 to t+2.6): fails at 7 of 7 moments; t+1.4: 0.075u from skin to surface (0 of 475 skin points within 0.01u); to meet the hand the iron-weight would move 0.064u toward the learner, 0.033u up, 0.02u right (needs ≤ 0.015); t+1.5: 0.075u from skin to surface (0 of 475 skin points within 0.01u); to meet the hand the iron-weight would move 0.063u toward the learner, 0.034u up, 0.021u right (needs ≤ 0.015); t+1.75: 0.075u from skin to surface (0 of 475 
- her right hand grips the weight handle as it lands (t+3.4 to t+4): fails at 5 of 5 moments; t+3.4: 0.035u from skin to surface (0 of 475 skin points within 0.01u); to meet the hand the iron-weight would move 0.029u toward the learner, 0.017u right, 0.009u up (needs ≤ 0.015); t+3.5: 0.043u from skin to surface (0 of 475 skin points within 0.01u); to meet the hand the iron-weight would move 0.034u toward the learner, 0.02u up, 0.017u right (needs ≤ 0.015); t+3.7: 0.057u from skin to surface (
