# Plan 206: 顔 "face; visage" (card w1217730), new scene `q-face`

Card: w1217730
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

## Ideas
1. A woman walks in with her back to the learner and stops beside the kanji. She pivots her whole body until her eyes, nose and mouth line up straight toward the learner. She holds that still, front-on look and smiles. Scores: instant 3, story 2, life 2, new 1, sense 3 = 11
2. [no person] A shop display head on a stand rests in side profile, showing only one eye, half a nose and a sliver of mouth. A slow turntable spins it around, bringing the other side into view. It stops dead-on, with both eyes, the whole nose and the mouth centred toward the learner. Scores: instant 3, story 2, life 1, new 3, sense 2 = 11
3. A man stands side-on wearing a blank hood that hides every feature, his arms hanging loose. He pulls the hood backwards over his head with both hands and shakes his hair free. He ends smiling straight at the learner, eyes, nose and mouth all uncovered and front-on. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14

**Pick: idea 3**

Settled: idea 3 (tested on a fresh model before the plan)

**The idea a child should get:** a man in a blank hood that hides his whole face pulls the hood back off with both hands, shakes his head to shake his hair free, then turns to face the learner square-on: eyes, nose and mouth, uncovered. The face itself is the meaning.

Payoff: 4.6: he ends front-on, face bare to the learner. Reaction 4.8-5.4: he nods twice and two small hearts pop beside his head.

Child test: the hood hides the face, then the face is there, front-on, with nothing over it.

Verb: (none: no verb template matches face)

Skills: pose-a-person, hold-a-prop, wear-on-head-or-face, read-from-the-seat, animate-beats

## Code

- `src/effects/vignettes/q-face.js` is a stub: replace it with the scene `q-face`, exported as `SCENES`. Start the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-face': VM(...)`): rewrite it with the real description, models `['guy']` and the real draw-call cost (hood = 3 parts in one `solidProp`, hearts 2, man 1 model: cost it with `node scripts/check-piece-costs.mjs vignette "^q-face$"`).
- Examples: `src/effects/vignettes/q-try-hats.js` (a hood-sized-from-the-head worn thing with `wear` and `grip`), `plans/qwen/qplans/137-nugu/` (the worn-thing layout pattern this layout follows), `src/effects/vignettes/q-common.js` (`ADULT`, `pop`).
- Imports (exactly): `import * as THREE from 'three';`, `import { acts, timeline, between, bump, inOut } from './timeline.js';`, `import { actor } from './model-kit.js';`, `import { solidProp } from '../pieces/kit-rig.js';`, `import { heart } from '../pieces/kit-things.js';`, `import { G } from '../pieces/shape-kit.js';`, `import { pop, ADULT } from './q-common.js';`, `import { places } from './helpers.js';` — destructure `const { L, W } = places(stage, group);` (W for hand points and looks, L for positions). `smooth`, `clamp01` come from `../pieces/util.js` if needed.
- Helpers already in the kit: `a.pose`, `a.alive`, `a.grip`, `a.hold`, `a.wear`, `a.turn`, `a.shake`, `a.nod`. No new helpers.

## The people and the hood (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy` at `ADULT` height: `actor('guy', ADULT * u)` | feet at x 0.55, z 0, turn 90 (side-on, facing the learner's right) at t 0 |
| the hood | `hood` (`hood.name = 'hood'`), deep teal #2f6b7a, band #1e4550, one `solidProp` | worn on his head at t 0; bunched at the back of his neck 2.4-7.2; worn again 7.2-8 |
| heart 1, heart 2 | `heart1`, `heart2` (kit `heart(u)`) | pop beside his head at the payoff, 4.8-5.4 |

- **Size the hood from his real head, never by eye:** `const hu = ADULT * u, rh = guy.headR(0.18), r = (rh + 0.01) * hu;` (the rim radius in world units; 0.18 heights below the top so the rim drops below his eyes and the opaque skirt hides the whole face). Pivot = the middle of the rim, at the skirt's bottom:
  - skirt: `G.cyl(r, r, 0.20 * hu, 0, 0.10 * hu, 0)` teal
  - dome: `G.dome(r, 0.11 * hu, 0, 0.20 * hu, 0)` teal
  - band: `G.cyl(r * 1.03, r * 1.03, 0.02 * hu, 0, 0.01 * hu, 0)` dark band colour
  Scale the whole hood `.scale(1, 1, 1.08)` like the cap in `q-try-hats.js` (a touch deeper than wide). No face opening: the skirt is blank and opaque, that blankness is the point. This is also the `make` in `layout.json`; `objects.json` describes the same hood for the object task (`hood`, real size in metres, picture-book-head scaleWhy).
- **Worn with `wear`:** while the hood is on his head (0-1.0 and 7.2-8), every frame: `guy.wear(hood, group, rh + 0.01)` then copy the resulting position and quaternion onto the hood (the `onCap` helper pattern in `q-try-hats.js`: a `THREE.Object3D` `onHood` added to `group`, `wear` seats `onHood`, copy its transform to `hood`). Its rim faces the way his head faces.
- **Bunched at the neck (2.4-7.0):** the hood is a free prop, positioned by keys exactly as in `layout.json` (bunched behind his head, tilted back: pitch -28°). Do not use `wear` in this window.
- **Hands on the hood:** grip the rim's front edge (the edge toward +x while he faces +x; toward -z once he faces the learner), never the fat of the skirt. Every frame in a grip window: `guy.grip(side, hoodMiddle, toward, r, k)` with `hoodMiddle` the hood's live middle (rim middle + 0.10*hu up along the hood's own up) and `toward` from his hand to the hood, r `0.012 * u`, then place the hood from the hand (the `hold` pattern in `q-pour.js`) — the fist rests against the rim, never inside the skirt. Reach points in u (layout `hands`):
  - pull: R `[0.59, 0.77, 0.06]`, L `[0.59, 0.77, -0.06]`, t [1.0, 1.6], then follow the hood over the top R `[0.46, 0.78, 0.05]`, L `[0.46, 0.78, -0.05]`, t [1.6, 2.2]; follow to the neck R `[0.34, 0.62, 0.05]`, L `[0.34, 0.62, -0.05]`, t [2.2, 3.4] (hands stay on the hood through the shake)
  - re-hood: R `[0.63, 0.64, -0.24]`, L `[0.47, 0.64, -0.24]``, t [6.8, 7.1]; follow to the head R `[0.60, 0.72, 0.05]`, L `[0.60, 0.72, -0.05]`, t [7.1, 7.6]
  Chain the reaches end-to-start as written; a reach eases in over 0.4 s, so the hand goals start at reach start + 0.4.
- **Alive:** `guy.alive(v, { loop: 8 })` every frame right after `pose('Idle', t)`. Looks: while he is front-on, `a.lookAt` toward the learner at `W(0.55, 0.78, 5)` (layout `looks`, t [4.6, 6.4]); while side-on he looks along his facing (no look call).

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle`, turn 90 (side-on), hood worn on his head, arms loose. The face is hidden.
- 1.0 to 2.4: **he pulls the hood back.** Both hands grip the front rim (reaches arrive by 1.4) and pull it backwards over his head (keys: hood holds the worn place to 1.4, then slides over the top of his head (mid key `[0.42, 0.83, -0.03]`) to `[0.32, 0.58, 0]`, pitch -40). His head leans back a little with the pull: `a.turn('Head', -0.15 * inOut(v, 1.4, 0.4, 2.0, 0.4))`.
- 2.4 to 3.4: both hands stay on the bunched hood at his neck.
- 2.6 to 3.4: **he shakes his head** (`a.shake(between(v, 2.6, 2.8) * (1 - between(v, 3.2, 3.4)), v)`, the `q-try-hats.js` pattern) to shake his hair free, both hands still holding the hood bunched at the back of his neck.
- 3.4 to 4.6: **he turns to face the learner:** `who.group.rotation.y` from 90° to 0° with `inOut` (smooth). Both hands stay on the bunched hood (`grip` each hand on the hood's live rim middle, as in the pull) so the hood follows round with him: its keys go from `[0.32, 0.58, 0]` to `[0.51, 0.56, -0.40]`, same pitch. Nothing else moves.
- 4.6 to 6.4: **the payoff: front-on, face bare.** He holds `Idle` + `alive`, looking at the learner, both hands still holding the bunched hood at the back of his neck (layout reach `[0.51, 0.59, -0.22]`, both hands); they stay until 6.8, then move to the front rim for the re-hood. 4.8-5.2: one happy nod, `a.turn('Head', 0.25 * inOut(v, 4.8, 0.15, 5.05, 0.15))`, and `heart1`/`heart2` pop beside his head at about `(0.42, 0.82, 0.05)` and `(0.68, 0.85, 0.05)` with `pop(m, bump(v, 4.8, 0.5), x, y, z)`, `userData.flies = true` on both hearts.
- 6.4 to 7.2: he turns back to side-on (90°); the hood stays at the back of his neck.
- 6.8 to 7.6: **he re-hoods himself** (reset): both hands grip the bunched hood (reaches arrive by 7.2) and lift it forward over his head; keys hold `[0.51, 0.56, -0.40]` to 7.2, then go to `[0.51, 0.78, 0]` by 7.6. From 7.2 the hood is worn again (`wear` eases it home).
- 7.5 to 8.0: `Idle`, turn 90, hood on, exactly the t 0 state, so the loop closes.

Every change is back where it started by the loop's end. Rest: 0-1.0 (hood on, 1.0 s) and 7.5-8.0 (0.5 s).

## Goals and checks

- After every change: `check_goals` with card w1217730, goals `plans/qwen/qplans/206-face/goals.json`, loop 8.
- The fit goals measure the hood on his head: how much of his head and hair it covers. If one FAILs, fix the rim radius (`headR(0.18)`) or the skirt length, never shrink the head.
- "Nothing passes through the man" checks his hands against the hood: a hand must rest against the rim, not sink into the skirt. If it FAILs, `measure` the hand and the hood at the failing moment and move the grip point out from the rim (radius + r), or turn the palm.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-face$"`. Then one full inspect run: `node scripts/inspect.mjs w1217730 --goals plans/qwen/qplans/206-face/goals.json --loop 8 --times 0.5,1.8,3.0,4.4,5.2,7.2 --out plans/qwen/renders/206-face`. Then the orbit render: `node scripts/orbit.mjs w1217730 --times 0.5,3.0,5.2,7.2 --out plans/qwen/renders/206-face.jpg`. Ask yourself: would a child see a hidden face become a bare face turned to them?

## Lint notes
- looks: the layout looks at a learner-side coordinate `[0.55, 0.78, 5]` during the payoff (no named thing sits in front of him to look at: he looks at the learner). A `looks` goal needs a named track, so there is none; the `sees: guy eyes` goal at 4.8-6.4 is what checks the face is front-on and bare.
- kit: no `a.nod` is used anywhere; the payoff nod is `a.turn('Head', 0.25 * inOut(v, 4.8, 0.15, 5.05, 0.15))`.

## Commit

`顔: man pulls his hood back and turns his bare face to the learner (plan 206)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.
