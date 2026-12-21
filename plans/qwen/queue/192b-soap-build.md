> **Build from Qwen's own plan** (planning task 192-plan-soap.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `soap-bar` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['soap-bar'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/192b-soap-build.layout.json
Wait: 192b-soap-build-obj-soap-bar.md
Blind: plans/(?:qwen|haiku)/qplans/(?!192), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!192|019-boushi|examples|<), plans/qwen/objects/(?!192), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!soap\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: glimmer-basalt-mix
Card: w1382590
# Plan 192: 石鹸 "soap" (card w1382590), new scene `q-soap`

Inspect: --loop 7

A new card. The card already uses the stub scene `q-soap` (`src/effects/vignettes/q-soap.js`, registered,
catalog line in `src/effects/vcat-qw.js` — the builder rewrites both). This plan is checked against the real
models in `layout.json` with `goals.json`; `objects.json` names the one thing the meaning rests on.

**The idea a child should get:** a woman holds a big pale-yellow bar up in front of her and rubs it with her
other hand. Bubbles gather around her hands and swell big at the end. A bar that makes bubbles when you rub it
*is* soap. The bar is shown 5.1x its real size (like a picture book) so it reads at a glance from the seat.

## Ideas

1. gal2 holds a big bar up in front of her, rubs it with her other hand, and bubbles swell around her hands. Scores: instant 3, story 2, life 2, new 1, sense 3 = 11
2. [no person] a soap bar sits on a dish and a puff of bubbles pops off it by itself, growing bigger each time. Scores: instant 2, story 1, life 1, new 2, sense 1 = 7
3. gal2 lathers both hands in the air with no bar in sight, then holds up foamy hands and smiles. Scores: instant 1, story 2, life 2, new 1, sense 2 = 8

**Pick: idea 1**

Payoff: 4.4: the bubbles around her hands swell big and pop, and she looks down at her hands.

Child test: the thing on screen *is* the meaning — a big bar that makes bubbles when rubbed.

No verb template fits (plans/qwen/verbs/index.json has no wash/lather verb), so no `Verb:` line.

## Skills

`Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat`

## The people and props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2`, ADULT height: `actor('gal2', ADULT * u)` | feet at x 0.57, z 0.24, facing the learner (turn 0) |
| the soap bar | `soap` (`soap.name = 'soap'`), pale yellow #f2e6a8, pale blue #7fb2d9 stripe on its front face | held in front of her to the learner's right, bottom middle (0.68, 0.53, 0.40), pushed toward and pulled away from the learner (z 0.36-0.45); see below |
| the bubbles | `bubbles` (`bubbles.name = 'bubbles'`), clear white many() pool, about 30 small spheres | around the bar and her hands in the built scene; the layout's representative bubble sits clear of her head and arms at (0.88, 0.72, 0.30), rising to y 0.83 at the payoff |

- **The soap is an object, not kit shapes:** `const soap = OBJECTS['soap-bar'](u * 5.1, {}); soap.name = 'soap';`
  (from `../pieces/objects/index.js`; `objects.json` describes it, an object task makes it first). Real size
  [0.11, 0.04, 0.07] m, so at scale 5.1 it is 0.296 x 0.107 x 0.189 u. Tilt it 32° toward the learner
  (33° on the away keys, `soapHolder.rotation.x` on its holder group, same as the layout keys) so the top face and the front
  stripe both show. The bar's length is along x, its top toward +y, its front (stripe) toward +z.
- **Hold it with the right hand, rub with the left:** the bar is two-handed work, so set its position and turn
  yourself every frame (a holder group, keyed exactly as the layout keys: x 0.68 throughout, y 0.53, z pushing
  0.36 to 0.45) and `a.grip` both hands to its live middle — never `a.hold` for both hands (the second call would win). Right hand: grip 0.05u right of the bar's live middle,
  palm facing the bar, `toward` from hand to bar middle, r 0.02u. Left hand: grip 0.05u left of the live
  middle while rubbing, palm facing the bar, r 0.02u. Aim every grip at the bar's live middle every frame, never a fixed
  point, because the bar pushes toward and away while she rubs.
- **The bubbles are flies:** build the pool with `many()` (small white spheres, `userData.flies = true` on
  every piece, `flies()` from kit-things) around the hands from 1.4 s, growing and popping at the 4.4 s
  payoff, then shrinking back to nothing by 6.2 s so the loop ends clean. Never put a bubble over her eyes
  during the `sees` windows.

## Timing (loop 7 s; nothing moves while the strokes draw)

- 0 to 1.4: `Idle`, `gal2.alive(v, { loop: 7, look: toWorld(soap middle), lookK: 1 })` right after `pose()`
  every frame. She already holds the bar in front of her at (0.68, 0.53, 0.40) (bottom middle; middle
  about (0.68, 0.58, 0.40)), both hands on it, looking at it.
- 1.4 to 5.2: **she rubs.** The bar pushes toward and pulls away from the learner: bottom-middle z 0.40 at 1.4,
  0.36 at 1.6 and 2.0, 0.45 at 2.8, 0.36 at 3.6, 0.45 at 4.4, 0.40 at 5.0 and 5.2 (x 0.68 throughout,
  y 0.53, y 0.54 on the away keys, pitch 32°, 33° on the away keys). The right hand grips 0.05u right of the live middle and follows it; the left hand grips
  0.05u left of the live middle and rubs back and forth with it (both hands follow the bar's live middle
  for the whole loop, no fixed aims). Bubbles gather around
  the hands from 1.4 s. She looks at the bar throughout.
- 4.4: **payoff.** The bubble pool swells (its representative bubble rises from y 0.72 to 0.83 and the pool
  pieces pop larger), then settles back by 5.6. She looks down at her hands (the `looks` goal window
  1.8-5.2 covers this) and nods gently once, 4.4-5.0, using
  `a.turn('Head', 0.25 * inOut(v, 4.4, 0.15, 5.0, 0.15))` — not `a.nod`.
- 5.2 to 6.8: she keeps rubbing gently (bar bottom-middle z 0.45 at 5.6, 0.36 at 6.2, back to 0.40 at 6.8),
  bubbles shrink to nothing by 6.2.
- 6.8 to 7.0: `Idle` holding the bar exactly as at t = 0, so the loop ends where it started.

## Code notes

- File: `src/effects/vignettes/q-soap.js` — replace the stub with the scene `q-soap`, exported as `SCENES`.
  Start the file with a comment describing the beats above. Catalog line `'q-soap': VM(...)` in
  `src/effects/vcat-qw.js`: real description, models `['gal2']`, cost = gal2 (6 dc) + soap-bar object
  (budget 3) + bubbles pool (1) = 10.
- Imports: `import * as THREE from 'three';` `import { acts, timeline, inOut, bump, rand } from './timeline.js';`
  `import { actor } from './model-kit.js';` `import { between, places } from './helpers.js';`
  `import { ADULT } from './q-common.js';` `import { many, flies } from '../pieces/kit-things.js';`
  `import { OBJECTS } from '../pieces/objects/index.js';` Use `const { L, W, toWorld } = places(stage, group);`
  — `L` for every `.position`, `W` / `toWorld` for every hand, grip or look.
- Loop 7: `const A = acts(ctx, t, 7), pre = A.u < 0, v = pre ? -1 : A.v;` Bar path: a helper
  `barZ(v)` returning the push-pull keyed above (piecewise smoothstep between the keys, eased), holder
  `.position.copy(L(0.68, 0.53, barZ(v)))` (y 0.54 on the away keys, pitch 32°, 33° on the away keys). Grip each frame after `pose()` and
  `alive()`: right `a.grip('R', toWorld(barMiddle), toward, 0.02 * u, kR)`, left `a.grip('L', ...)`,
  where `barMiddle` is the holder's live middle (holder position + 0.054u up). `toward` is a unit vector
  from the hand toward the bar middle.
- Bubbles: one `many()` pool named `bubbles`, pieces positioned by `rand(i, k)` offsets around the bar
  middle, kept at least 0.02u clear of her skin (above and to the sides of the bar, not inside the
  fists), scale `between(v, 1.4, 2.0)` up and `1 - between(v, 5.2, 6.2)` down, plus a swell
  `1 + 0.4 * bump(v, 4.4, 0.6)` (from timeline.js). Every piece `userData.flies = true`.
- Name every prop the goals use: `soap.name = 'soap'`, `bubbles.name = 'bubbles'`, and the actor is
  `gal2` (model name). Goals live in `goals.json`; layout in `layout.json` (both beside this plan's
  directory, `plans/qwen/qplans/192-soap/`).

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/192-soap/plan.md` — 0 errors.
- `node scripts/plan-check.mjs w1382590 plans/qwen/qplans/192-soap/layout.json --goals plans/qwen/qplans/192-soap/goals.json` — no FAIL, no TOO FAR reach, no snap, faults empty or explained.
- After building: `check_goals` with card w1382590, goals `plans/qwen/qplans/192-soap/goals.json`, loop 7,
  then the usual README checks, cost check `node scripts/check-piece-costs.mjs vignette "^q-soap$"`, orbit
  and one full inspect run. Ask: would a child see a big bar making bubbles when rubbed?

## Commit

`石鹸: gal2 rubs a big soap bar and bubbles swell (plan 192)`

## Final plan-check (round 2)

- 18 of 18 goals PASS, no measured faults, no TOO FAR reach, no snaps. The bar now pushes toward and
  pulls away from the learner at constant x 0.68 instead of wiggling left-right: the head turn stays
  small, so `her eyes show` passes at 72-88% (example t+1.8: 73%) and `the learner sees the woman`
  passes at 85% or more. `big` passes at 12.27% minimum (away keys tilted 33°).

## Lint notes

- idle: the layout's hands and bar move from 1.4 s, but the blockout's busy test only sees keys and reach
  windows; the built scene rubs continuously 1.4-5.2 with `alive()` throughout, so no moment is still.
