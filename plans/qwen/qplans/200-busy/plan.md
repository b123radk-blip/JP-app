# Plan 200: 忙しい "busy; occupied" (card w1519290), new scene `q-busy`

Card: w1519290
Model: basalt
Reviewer: local
Inspect: --loop 6.5

A new word card. The scene is new: `src/effects/vignettes/q-busy.js` is a stub (already registered and already used by
the card); you write its body. Its catalog line is in `src/effects/vcat-qw.js` (`'q-busy': VM(...)`): keep the description
and models (`['gal2', 'letters', 'phone']`), and set the cost so `check-piece-costs` passes. The plan is in words, with
**goals** in `plans/qwen/qplans/200-busy/goals.json`, the checked blockout in `plans/qwen/qplans/200-busy/layout.json`
and the object briefs in `plans/qwen/qplans/200-busy/objects.json`. Read `plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a woman cannot stop. Her phone is at her ear and her arm is full of paper, so she has
no free hand; paper keeps landing on the floor by her feet and the tower grows and grows; she glances down at it, shrugs,
and goes straight back to talking, and another piece lands on top a moment later. Work keeps coming and she never gets a
free moment.

## Ideas
1. A woman on the phone with an arm full of paper while paper keeps dropping into a growing tower at her feet; she glances at it and shrugs. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A desk with a phone that rings and jumps and no one to answer it while paper drops into a tower that grows past the phone. Scores: instant 2, story 2, life 1, new 2, sense 2 = 9
3. A child tugs a busy woman's sleeve and she waves without turning her head, the phone still at her ear. Scores: instant 2, story 2, life 2, new 2, sense 2 = 10

**Pick: idea 1**

Payoff: 4.1: mail5 lands on the tower; 0.2 s later the tower rocks once and she glances down at it and shrugs her
shoulders (t+4.3), the tower stays until t+5.4, and a sixth piece lands on top at t+5.5 so the work never stops.

**Child test:** what is on screen *is* the meaning: a phone at her ear, paper in her arm, no free hand, a tower of paper
at her feet that she never puts down.

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat
Verb: none (no verb in `plans/qwen/verbs/index.json` matches "busy").

## The people and the things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`, `ADULT` from `q-common.js`) | feet at x 0.50, y 0, z 0, facing the learner (turn 0) for the whole loop |
| the bundle of paper | `letters` (the object task in `objects.json` makes it: `OBJECTS['letters'](u)`, scale 1), `letters.name = 'letters'` | flat in her left arm, tilted 20-25° toward the learner, its bottom middle at x 0.62, y 0.44, z 0.13 for the whole loop |
| the phone | `phone` (library, `OBJECTS['phone'](u, { on: 1 })`, scale 1), `phone.name = 'phone'` | at her **right** ear (her right is the learner's left, so the smaller x): bottom middle x 0.36, y 0.80, z 0.05 for the whole loop |
| the tower | `pile` (`make`: one flat cream slab `G.box(0.18*u, 0.012*u, 0.12*u)` at y 0.006u, #f2efe4), `pile.name = 'pile'` | on the ground at x 0.85, y 0, z 0.13 for the whole loop |
| the falling paper | `mail1` … `mail6` (`make`: one flat slab each, `G.box(0.16*u, 0.008*u, 0.11*u, 0, 0.004*u, 0)`, #f2efe4; `mail.name = 'mail1'` …), six of them | they fall from (0.88, 1.20, 0.08) down onto the tower, six times (below) |

- She is 0.9u tall: her head is about 0.86, her shoulders about 0.72. Everything she does stays inside her arm.
- `letters` is the thing the meaning rests on: never a box in code, the object task makes it. The tower and the six
  falling slabs are kit shapes (`make`): flat slabs, nothing goes into or through anything.

## Timing (loop 6.5 s; nothing moves while the strokes draw: `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

- 0.0 to 0.6: `gal2` `Idle`, `alive` every frame. Phone at her right ear, the bundle in her left arm, both hands already
  on them (grip from frame 0, no reach). She glances down at the tower (`looks` at `pile`, 0.4 to 0.9).
- 1.0 to 1.5: **mail1** falls from (0.88, 1.20, 0.08) to its place on the tower (bottom y 0.034, x 0.82), turning once
  about its own y, landing with a small squash and still.
- 1.65 to 2.15: **mail2** falls the same way, bottom y 0.042, x 0.83.
- 2.3 to 2.8: **mail3**, bottom y 0.050, x 0.825.
- 2.95 to 3.45: **mail4**, bottom y 0.058, x 0.815.
- 3.6 to 4.1: **mail5**, bottom y 0.066, x 0.82: the tower is five slabs high.
- 3.6 to 5.2: she **glances down at the tower** (`looks` at `pile`, easing in and out over 0.4 s inside that window) and
  shrugs her shoulders once (both shoulders up 0.02u at 4.5 and back by 4.9; no head shake, no `turn`).
- 4.1 to 4.7: **the payoff.** The tower rocks once (`pile.rotation.z = 0.09 * bump(v, 4.3, 0.4)`, back to 0) while she is
  looking down at it and shrugging: she notices the tower and does nothing about it.
- 5.1 to 5.5: **mail6** falls the same way, bottom y 0.074, x 0.815: the work keeps coming after the tower is tall.
- 5.6 to 6.45: the six falling slabs **shrink away**, bottom up: mail6 at 5.6, mail5 5.72, mail4 5.84, mail3 5.96, mail2
  6.08, mail1 6.20, each gone 0.2 s later (`mesh.scale.setScalar(1 - k)`, `visible = false` at 0).
- 6.45 to 6.5: `Idle`, arms full, phone at her ear: the loop ends where it began (the slabs are gone at both ends).

## Code notes (the same seconds and positions as the layout)

```js
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { places } from './helpers.js';
import { OBJECTS } from '../pieces/objects/index.js';
const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group);
const who = actor('gal2', ADULT * u); group.add(who.group);
who.group.position.copy(L(0.50, 0, 0));                        // her feet, x 0.50, z 0
const letters = OBJECTS['letters'](u); letters.name = 'letters';          // scale 1
const bundle = new THREE.Group(); bundle.name = 'bundle'; bundle.add(letters);
bundle.position.copy(L(0.62, 0.44, 0.13)); bundle.rotation.x = 25 * Math.PI / 180;   // its top tilted toward the learner
const phone = OBJECTS['phone'](u, { on: 1 }); phone.name = 'phone'; group.add(phone);
```

- Every frame, right after `who.pose('Idle', t)`: `who.alive(v, { loop, look: toWorld(lookAt), lookK: k })`, where
  `lookAt` is the tower's middle (0.85, 0.09, 0.13) while she looks at it (0.4-0.9 and 3.6-5.2, `k` easing in and out over
  0.4 s inside each window) and her own head point otherwise.
- **The phone** (skill `hold-a-prop`): the palm radius is `0.02 * u`. Every frame:
  `who.grip('R', W(0.36, 0.84, 0.05), new THREE.Vector3(-0.6, 0, -0.8).normalize(), 0.02 * u, 1)` — the palm against the
  phone's outer (learner-left) side, palm facing away from her ear — then `who.hold(phone, 'R', group, 0.02 * u)`. Keep
  the phone below her ear line: never above y 0.86, and never over her eyes (a `sees` goal on her face would fail).
- **The bundle**: `who.hold` is for one hand only, so set its position and turn yourself every frame and grip it:
  `who.grip('L', W(0.62, 0.48, 0.13), new THREE.Vector3(0.5, 0, -0.85).normalize(), 0.05 * u, 1)` — the palm against the
  bundle's outer side, never inside the stack. Her hand rests on it, so `touches` passes at 0.015.
- The falling slabs: `const k = between(v, a, b)` for its fall window; position
  `new THREE.Vector3().lerpVectors(W(0.88, 1.20, 0.08), W(x, y, 0.13), k)` with `k` eased in (`k * k`),
  `rotation.y = 6.283 * k`, and `userData.flies = true` from the moment it starts to fall until it lands (it is in the
  air on purpose, so FLOATS ABOVE is not a fault), `false` after.
- Shrinking away: `const s = 1 - inOut(v, t0, 0.2, t0 + 0.2, false)` per slab (mail6 5.6, mail5 5.72, mail4 5.84, mail3
  5.96, mail2 6.08, mail1 6.20); `mesh.scale.setScalar(Math.max(0, s))` and `mesh.visible = s > 0.001`.
- Name every mesh the goals use: `mail1.name = 'mail1'; mail2.name = 'mail2'; mail3.name = 'mail3';`
  `mail4.name = 'mail4'; mail5.name = 'mail5'; mail6.name = 'mail6'; pile.name = 'pile';` (each slab its own `solidProp`,
  added to `group`, not merged into one mesh).
- `between`, `places` from `./helpers.js`; `smooth`, `clamp01` from `../pieces/util.js` if you need them.

## Goals and checks

- After every change: `check_goals` with card w1519290, goals `plans/qwen/qplans/200-busy/goals.json`, loop 6.5.
- The two `touches` goals are the meaning: her hands are on the phone and on the bundle at every moment (they never let
  go), so they are checked 0.5 to 6.5.
- `looks` at the tower (4.1-4.7, inside the 3.6-5.2 gaze window so the head has arrived) is what says she notices the
  tower and does nothing about it; a face looking down at the floor can only turn so far, so the goal allows 60°.
- The probe pictures: what she holds (t+2), and the tower growing from t+0.5 to t+4.3.

## Lint notes

- flies: each falling slab lands 0.022u above the top of the one slab that is the tower (its bottom y 0.034 over the
  tower's top 0.012); the lint compares the slab's own box with the tower's, and a letter landing on a stack is meant to
  be over it. `userData.flies` is on each slab from the moment it starts to fall until it lands.
- idle: the layout's last quiet stretch (5.5 to 6.5 and 0 to 1.0) is where the built scene shrinks the six slabs away and
  she stands with her arms full; the shrink is a scale change the layout cannot show as motion, and the plan gives real
  action for 4.9 s of the 6.5 s loop.

## Commit

`忙しい: a woman with no free hand while paper piles up at her feet (plan 200)`