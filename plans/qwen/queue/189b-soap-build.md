> **Build from Qwen's own plan** (planning task 189-plan-soap.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `soap` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['soap'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/189b-soap-build.layout.json
Wait: 189b-soap-build-obj-soap.md
Blind: plans/(?:qwen|haiku)/qplans/(?!189), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!189|019-boushi|examples|<), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!soap\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log(?! --oneline)|show(?! --stat)|blame|reflog)
Reviewer: local
Model: glimmer-basalt-mix
Card: w1382590
# Plan 189: 石鹸 "soap" (card w1382590), new scene `q-soap`

Inspect: --loop 7

A new card. The scene is `q-soap` in `src/effects/vignettes/q-soap.js` (stub, already registered and used by the card);
its catalog line is in `src/effects/vcat-qw.js` (`'q-soap': VM(...)`, the builder rewrites the description, models and
cost). Goals: `plans/qwen/qplans/189-soap/goals.json`; layout: `plans/qwen/qplans/189-soap/layout.json`; objects:
`plans/qwen/qplans/189-soap/objects.json`. Read `plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a woman picks a big pink bar of soap off a dish on a low stand, holds it in her left
hand out to her left, rubs it with both hands, and white foam bursts above her hands. Then she puts the bar back on the
dish. The thing everyone cares about is the soap: a wide pink bar, 6x real size, held in front of her.

## Ideas

1. She picks the soap off a dish, rubs it with both hands and foam bursts, then puts it back. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13
2. [no person] A pink soap bar on a dish with bubbles popping and growing around it. Scores: instant 2, story 1, life 1, new 2, sense 3 = 9
3. She washes her hands at a sink, turning a tap and scrubbing under running water. Scores: instant 3, story 2, life 2, new 1, sense 3 = 11

**Pick: idea 1**

Payoff: 3.2: foam bursts above her hands as she rubs the soap; she looks at the soap, and the foam stays until 4.6.
Child test: what is on screen *is* the meaning: a big pink bar of soap in a woman's hands, with foam.

Skills: animate-beats, hold-a-prop, pose-a-person, read-from-the-seat
Verb: (none: no verb template matches washing with soap)

## People and props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at ADULT height: `actor('gal2', ADULT * u)` | feet at x 0.52, z −0.02, facing the learner (turn 0) |
| the soap | `soap` (`soap.name = 'soap'`), OBJECTS['soap'](u * 6) | rest on the dish at (0.94, 0.41, −0.04); held at (0.74, 0.40, 0.15) (its bottom), length along x, front +z |
| the dish | `dish`, blue #3a7ab8, floor plate 0.42 × 0.015 × 0.24 with a back and two low side walls 0.05 high (a walled dish, not a flat tile) | on the stand at (0.94, 0.38, −0.04); soap rests in it at y 0.395 |
| the stand | `stand`, wood #7a5a3a box 0.22 × 0.38 × 0.18 | feet at (0.94, 0, −0.04) |
| the foam | `foam` (`foam.name = 'foam'`), white ball 0.08 radius | at (0.74, 0.56, 0.24), hidden except 2.9 to 4.9 |

- The soap is an object task's job (objects.json): the builder imports `OBJECTS` from `../pieces/objects/index.js` and
  never draws its own version. In the layout it stands in as `box` [0.35, 0.114, 0.192] at scale 6.
- Holding: the **left** hand holds (her left shoulder is the one near the dish). `a.grip('L', <soap live middle>,
  new THREE.Vector3(0, 0, 1), 0.05 * u, k)` then `a.hold(soap, 'L', group, 0.05 * u)`, palm against the soap's near
  side, never the fist inside it. Checked with kit_try: the hand lands just behind the soap's near face. Right hand
  joins with `a.handTo('R', W(0.62, 0.46, 0.13), k)` during the rub.
- Foam: `burst(u, { s: 0.035 })` puffs above the hands from 2.9 to 4.9 (`foam.userData.flies = true`); in the layout it
  is one white ball above the hands. No foam over her face.

## Timing (loop 7 s; nothing moves while the strokes draw)

- 0 to 1.2: `Idle`, `a.alive(v, { loop: 7, look: W(0.94, 0.45, -0.04), lookK: 1 })` toward the dish. Soap rests on the dish.
- 1.2 to 2.2: she bends (`a.bow(0.35)` eased over 0.4 s) and her left hand reaches the soap on the dish: `grip('L', soap
  middle, toward (0, 0, 1), 0.05 * u, k)` rising 1.2 to 1.6, held to 2.2.
- 1.6 to 2.6: the soap lifts from the dish to (0.74, 0.40, 0.15) (its bottom; held in her left hand), only once the grip
  has landed. Her right hand comes to (0.62, 0.46, 0.13) from 2.4. She looks at the soap from 2.2.
- 2.6 to 4.8: she rubs: both grips stay on the soap, hands moving in small opposite rubs (±0.02u) about 3 times a
  second, `looks` at the soap. Foam bursts above the hands 2.9 to 4.9. Payoff at 3.2.
- 5.4 to 6.2: her right hand lets go and drops; she puts the soap back on the dish at (0.94, 0.395, −0.04) by 6.2, grip
  easing out 6.2 to 6.6 (the hand's ease-out path stays above the stand's top, 0.38).
- 6.2 to 7.0: `Idle`, soap on the dish, so the loop ends where it started.

## Code notes

- Imports: `const { L, W, toWorld } = places(stage, group)` from `./helpers.js`; `ADULT` from `./q-common.js`;
  `OBJECTS` from `../pieces/objects/index.js`; `actor` from `./model-kit.js`; `acts, timeline, bump, inOut` from
  `./timeline.js`; `burst` from `../pieces/kit-things.js`. `a.pose('Idle', t)` first every frame, then
  `a.alive(v, { loop: 7, look, lookK })` right after.
- Every frame is a pure function of t (no state, no random). Hand and look points use `W` or `toWorld`; `.position`
  uses `L`. Grip centres are the soap's live middle every frame, never a fixed point while it moves.
- Layout-checked numbers above are the ones to build from; `node scripts/plan-check.mjs w1382590
  plans/qwen/qplans/189-soap/layout.json --goals plans/qwen/qplans/189-soap/goals.json` shows 18 of 18 PASS, no TOO FAR
  reach, no snap, no measured faults.

## Commit

`石鹸: woman picks up a pink soap bar, rubs it with foam (plan 189)`
