# Plan 197: 忙しい "busy; occupied" (card w1519290), new scene `q-busy`

Card: w1519290
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

A new card, and a test of **too much at once**: one woman at a desk cannot stop for one thing, because
three things want her at the same time. This plan is in words, with **goals** in
`plans/qwen/qplans/197-busy/goals.json` and a checked **layout** in
`plans/qwen/qplans/197-busy/layout.json` (real models, `plan-check` run before writing this).
The objects are all from the library (`plans/qwen/qplans/197-busy/objects.json`): `phone`, `desk`,
`wall-clock2`. You write the code; the plan gives the numbers.

**The idea a child should get:** a phone rings on a desk while a woman is writing. She cannot put the
writing down, so she grabs the phone with her free hand and talks while she keeps writing. Clock on the
wall, pen still moving: she is busy. The thing everyone cares about is the phone going to her ear while
the other hand never leaves the paper.

## Ideas

1. A woman at a desk writes while the phone rings; she grabs it with her free hand and talks while she keeps writing. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13
2. [no person] A desk alone: the phone rings, the kettle steams, the clock hands spin, papers slide, but nobody comes. Scores: instant 2, story 2, life 1, new 3, sense 2 = 10
3. A friend knocks urgently at the door while the woman pours tea and tries to answer the phone too. Scores: instant 2, story 2, life 2, new 1, sense 3 = 10

**Pick: idea 1**

Payoff: 3.4: the phone is at her ear and her other hand is still writing on the paper: she is doing two
things at once. She nods as she talks (0.15-0.55 s later, at 3.6) and the phone stays at her ear, pen
still moving, until 5.2 (stays on screen well over 0.4 s).

Child test: one hand on the phone at her ear, the other hand writing: two jobs at once is what busy looks like.

Verb: none

Skills: animate-beats, pose-a-person, hold-a-prop, read-from-the-seat, fix-a-failing-goal

## Code

- `src/effects/vignettes/q-busy.js` is a stub: replace it with the scene `q-busy`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered and the card
  already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-busy': VM(...)`). Rewrite the description and
  models, and set the cost so the cost check passes (`phone` + `desk` + `wall-clock2` draw calls plus
  the paper, pen, wall and ring effects).
- Imports: `import * as THREE from 'three';` `import { acts, timeline, bump, inOut } from './timeline.js';`
  `import { actor } from './model-kit.js';` `import { places, between } from './helpers.js';`
  `import { OBJECTS } from '../pieces/objects/index.js';` `import { ADULT } from './q-common.js';`
  `const { L, W, toWorld } = places(stage, group);` (as in `q-light-weight.js`)
- Examples: `src/effects/vignettes/q-pour.js` (grip and hold), `docs/MODELS.md` for `gal2`'s clips
  (`Idle`, `Walk`, `SitDown`...: use `Idle` only, plus gestures).

## The people and things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.50, z -0.05, turned 90 (faces +x, toward the desk) |
| the desk | `desk` (`desk.name = 'desk'`), library object at scale 1 (`OBJECTS['desk'](u * 1)`) | bottom middle at x 0.85, z -0.05, front (+z) toward the learner; top at y 0.382 |
| the phone | `phone` (`phone.name = 'phone'`), library object at **scale 4** (`OBJECTS['phone'](u * 4)`) | on the desk top at x 0.78, z -0.05; see beats for its keys |
| the paper | `paper` (`paper.name = 'paper'`), plain white box 0.20 x 0.012 x 0.26 | on the desk top at x 0.68, z -0.05, bottom at y 0.382 |
| the pen | `pen` (`pen.name = 'pen'`), plain dark box 0.012 x 0.012 x 0.16 | lying on the paper at x 0.68, z -0.03, bottom at y 0.394 |
| the clock | `wall-clock2` (`clock.name = 'clock'`), library object at scale 1 | mounted on the wall at x 0.88, z -0.48, bottom at y 0.62, face (+z) toward the learner |
| the wall | `wall` (`wall.name = 'wall'`), plain box 1.30 x 1.25 x 0.06, muted blue-grey #7a8ba0 | bottom middle at x 0.90, z -0.52 |

- The phone is shown at **4x** its real size (its `objects.json` entry says why: the ringing phone is
  the whole story, and at real size it is a speck; at 4x it measures 20% as big as the kanji from the
  seat and is still held in one hand). Everything else is at real size beside the people.
- The woman stands beside the desk, not behind it, so the desk never hides her. Her right hand reaches
  the phone (about 0.28u from her shoulder, inside her arm), her left hand reaches the paper.
- The desk, paper, pen and clock stay put for the whole loop. Only the phone moves (desk to ear and
  back), her hands, her head and the ring marks move.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle` plus `alive`. Left hand on the paper, writing (`a.write('L', W(0.68, 0.40, -0.05), k, v)`,
  k easing in over 0.4 s from 0.5, see "How the hands work"). Right hand rests. Phone silent on the desk.
- 1.0 to 2.2: **the phone rings.** The phone shakes side to side on the desk: its x goes
  0.78, 0.772, 0.788, 0.772, 0.788, 0.78 (keys every 0.2 s, no `flies` flag: it stays on the desk top).
  Two small white ring marks (`ring`, thin torus or arc, `userData.flies = true`) pop above it twice
  with `pop`. She looks at the phone (`looks` window [1.0, 2.2]).
- 2.2 to 3.0: her right hand comes to the phone: `handTo('R', W(0.78, 0.46, -0.05), k)`, k easing in
  over 0.4 s. At 3.0 she has it.
- 3.0 to 3.4: she lifts the phone from the desk to her ear. The phone's keys go
  (3.0) (0.78, 0.382, -0.05) to (3.4) (0.54, 0.62, 0.10), upright (front +z): its bottom sits at chin
  height, its middle (y 0.78) at her ear, and it is shifted toward the learner (z 0.10) clear of her
  head. Her right hand follows its middle (see "How the hands work"), held through 5.2. The phone must
  sit against her ear, not inside her head (keep the phone's back at least 0.02u off her head;
  `clear: gal2` checks it).
- 3.4 to 5.2: **the payoff.** Phone at her ear, left hand still writing on the paper. She nods twice
  slowly as she talks: `a.turn('Head', 0.25 * inOut(v, 3.6, 0.15, 4.1, 0.15))` and again
  `inOut(v, 4.3, 0.15, 4.8, 0.15)` (never `a.nod`, which can come out ~0). Her head looks at the paper.
- 5.2 to 6.2: she puts the phone back on the desk: phone keys (5.2) (0.54, 0.62, 0.10) to
  (6.2) (0.78, 0.382, -0.05); right hand follows its middle and holds to 6.2.
- 6.2 to 7.4: right hand drops back to rest. Left hand keeps writing until 7.4, then eases out.
- 7.4 to 8.0: both `Idle`, phone on the desk, hands at rest, so the loop ends where it started.
- Every frame, in this order: `gal.pose('Idle', t)`, then `gal.alive(v, { loop: 8, look: <world point>, lookK })`,
  then the hand gestures above. The look point is the phone during [1.0, 2.2] and [5.2, 6.2], the paper
  during [3.4, 5.2] and [0, 1.0] / [6.2, 7.4]. Nothing may stand frozen for 1.5 s.

## How the hands work

- **Left hand (writing):** one reach, window [0.5, 7.4]: `a.write('L', W(0.68, 0.40, -0.05), k, v)`
  where k eases in over 0.4 s from 0.5 and eases out over 0.4 s ending at 7.4. `write` wiggles the hand
  itself, so the hand stays over the paper the whole loop. Do not add a second left-hand reach.
- **Right hand:** one reach, window [2.2, 6.2], to the phone's live **middle** every frame: the phone
  group's position plus 0.16u in y (half its height at scale 4), passed through `toWorld`, easing in
  over 0.4 s from 2.2 and easing out over 0.4 s ending at 6.2. The hand follows the phone as it lifts
  to her ear (3.0-3.4) and comes back (5.2-6.2); never a fixed point while the phone moves. Aim the
  hand at the phone's middle, palm facing it; the phone is thin (0.01u at scale 4 it is 0.04u deep),
  so a fist against its face cannot sink into it.
- Pass the phone's live middle to any grip: never a fixed point while the phone moves.

## Goals and checks

- After every change: `check_goals` with card w1519290, goals `plans/qwen/qplans/197-busy/goals.json`, loop 8.
- The phone-to-ear and writing goals measure the hands against the phone and the paper: if `touches`
  FAILs, `measure` the right hand and the phone at the failing moment and move the hand point out
  along z (toward the learner) by the gap, never into the phone.
- `clear: gal2` must pass for the whole loop: the phone at her ear and the writing hand must not sink
  into her body. If the phone sinks into her head, move its ear key 0.02u out in +z and re-check.
- plan-check note: at t+3.6 to t+4.75 she measures 84% visible (13% behind the phone itself, held in
  front of her toward the learner). That is the phone doing its job, not a hiding fault; the `visible`
  goal passes as close enough. Do not move the phone behind her to chase 85%.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-busy$"`. Then one full inspect run and
  look at it: `node scripts/inspect.mjs w1519290 --goals plans/qwen/qplans/197-busy/goals.json --loop 8
  --times 0.5,1.6,2.8,4.2,5.8 --out plans/qwen/renders/197-busy`. Then the orbit render:
  `node scripts/orbit.mjs w1519290 --times 1.6,4.2,5.8 --out plans/qwen/renders/197-busy.jpg`.
  Ask yourself: would a child see a woman doing two things at once because the phone rang?

## Commit

`忙しい: woman answers the ringing phone without stopping writing (plan 197)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.
