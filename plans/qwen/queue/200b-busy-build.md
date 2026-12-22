> **Build from Qwen's own plan** (planning task 200-plan-busy.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `letters`, `phone` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['letters'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/200b-busy-build.layout.json
Wait: 200b-busy-build-obj-letters.md
Blind: plans/(?:qwen|haiku)/qplans/(?!200), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!200|019-boushi|examples|<), plans/qwen/objects/(?!200), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!busy\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: basalt-mix
Card: w1519290
# Plan 200: 忙しい "busy; occupied" (card w1519290), new scene `q-busy`

Inspect: --loop 8

A new word card. The scene is new: `src/effects/vignettes/q-busy.js` is a stub (already registered and already used by
the card); you write its body. Its catalog line is in `src/effects/vcat-qw.js` (`'q-busy': VM(...)`): keep the
description and the models (`['gal2', 'guy2', 'letters', 'phone']`), and set the cost so `check-piece-costs` passes.
The plan is in words, with **goals** in `plans/qwen/qplans/200-busy/goals.json`, the checked blockout in
`plans/qwen/qplans/200-busy/layout.json` and the object briefs in `plans/qwen/qplans/200-busy/objects.json`. Read
`plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a woman cannot stop. Her phone is at her ear and her arm is full of paper. Her little
child tugs at her; every tug shakes a letter loose and the tower of letters in front of her feet grows and grows; she
glances down at it, lifts her shoulders — what can she do? — and goes straight back to talking, and more paper keeps
landing until the tower is too high for the child to reach. Work keeps coming and she never gets a free moment.

## Ideas
1. A woman on the phone with an arm full of letters; letters slip off the bundle one by one into a tower at her feet; she glances at it, lifts her shoulders — she cannot stop — and talks on. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
2. [no person] A desk with a phone that rings and jumps and no one to answer it while letters drop into a tower that grows past the phone. Scores: instant 2, story 2, life 1, new 2, sense 2 = 9
3. A busy woman on the phone with an arm full of letters while her little child tugs at her; each tug shakes a letter loose and the tower at her feet grows; she cannot free a hand, only lifts her shoulders and keeps talking, and a last letter lands on a tower too high for the child to reach. Scores: instant 3, story 3, life 3, new 3, sense 3 = 15

**Pick: idea 3**

Payoff: 5.7: mail4 lands on the tower after the child's last big tug; the tower rocks once at 5.85-6.15 and she
lifts her shoulders (5.9 to 6.3) while looking down at it — she sees the tower and cannot stop; the tower stays until
the slabs shrink at 6.85, and a fifth letter slides off with no tug at 6.25 so the work never stops.

**Child test:** what is on screen *is* the meaning: a child pulling at a woman who cannot stop — phone at her ear,
paper in her arm, no free hand, every tug dropping a letter into the growing tower, and her only answer is a shrug
that keeps the conversation going.

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat
Verb: none (no verb in `plans/qwen/verbs/index.json` matches "busy").

## The people and the things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`, `ADULT` from `q-common.js`) | feet at x 0.50, y 0, z 0, facing the learner (turn 0) for the whole loop |
| the child | `guy2` at `KID` height (`actor('guy2', KID * u)`, `KID` from `q-common.js`; `kidGirl` has no shared rig, so the child is a small `guy2`) | feet at x 0.82, y 0, z 0.05, turned -60° (toward the woman, three-quarter to the learner) for the whole loop; his body never moves — only his hand tugs |
| the bundle of paper | `letters` (the object task in `objects.json` makes it: `OBJECTS['letters'](u)`, scale 1), `letters.name = 'letters'` | flat in the woman's left arm, tilted 35° toward the learner, its bottom middle at x 0.66, y 0.44, z 0.18 for the whole loop |
| the phone | `phone` (library, `OBJECTS['phone'](u, { on: 1 })`, scale 1), `phone.name = 'phone'` | at her **right** ear (her right is the learner's left, so the smaller x): bottom middle x 0.40, y 0.80, z 0.05 for the whole loop |
| the tower | `pile` (`make`: one flat cream slab `G.box(0.26*u, 0.018*u, 0.18*u)` at y 0.009u, #f2efe4), `pile.name = 'pile'` | on the ground at x 0.74, y 0, z 0.30 for the whole loop (in front of the woman and the child, so the child never stands in it) |
| the falling paper | `mail1` … `mail5` (`make`: one flat slab each, `G.box(0.24*u, 0.01*u, 0.16*u, 0, 0.005*u, 0)`, #f2efe4; `mail.name = 'mail1'` …), five of them | each shakes loose under the bundle's outer edge at (0.76, 0.36, 0.26) and falls onto the tower (below) |

- She is 0.9u tall: her head is about 0.86, her shoulders about 0.72. The child is 0.57u tall: her shoulders about
  0.33 and her arm 0.17 — she only reaches up to the bundle's outer edge, never inside it. Everything the woman does
  stays inside her arm.
- `letters` is the thing the meaning rests on: never a box in code, the object task makes it. The tower and the five
  falling slabs are kit shapes (`make`): flat slabs, nothing goes into or through anything.

## Timing (loop 8 s; nothing moves while the strokes draw: `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

- 0.0 to 0.6: `gal2` `Idle`, `alive` every frame. Phone at her right ear, the bundle in her left arm, both hands
  already on them (grip from frame 0, no reach). She glances at the child (`looks` at `guy2`, 0.5 to 1.1). `guy2`
  `Idle`, looking up at the woman (`looks` at `gal2`, 0.2 to 1.4 — she watches the whole first tug).
- 0.6 to 1.6: **tug 1.** The child's left hand reaches the bundle's outer edge (0.74, 0.43, 0.17) and is there from
  1.0; at 1.3 it pulls 0.04 toward her (to 0.78, 0.44, 0.14) and **mail1** shakes loose from under the edge at
  (0.76, 0.36, 0.26), falls to its place on the tower (bottom y 0.038, x 0.72, z 0.30), landing 1.7 still.
- 1.9 to 2.9: **tug 2** (same two reaches); mail2 loose at 2.6, lands 3.0, bottom y 0.048, x 0.75.
- 3.1 to 4.1: **tug 3** (same two reaches); mail3 loose at 3.8, lands 4.2, bottom y 0.058, x 0.715.
- 4.5 to 5.6: the woman **glances down at the tower** (`looks` at `pile`, easing in and out over 0.4 s inside that
  window).
- 4.6 to 5.65: **tug 4, the big one** (her hand to (0.74, 0.44, 0.16), the pull to (0.79, 0.45, 0.13)); mail4 loose
  at 5.3, falls 5.3 to 5.7, bottom y 0.068, x 0.745.
- 5.7 to 6.3: **the payoff.** mail4 lands; the tower rocks once (turn 5° at 6.0, back to 0 by 6.15) and she lifts
  her shoulders once (both shoulders up 0.02u at 5.9 and back by 6.3; no head shake, no `turn`) while she is looking
  down at it: she sees the tower and does nothing about it — she cannot stop. The tower stays until 6.85.
- 6.0 to 6.9: the child stops tugging and **looks at the tower** (`looks` at `pile`).
- 6.25 to 6.65: **mail5** slides loose with no tug at all (the work keeps coming), bottom y 0.078, x 0.73: the tower
  is six slabs high and too high for the child to reach.
- 6.85 to 7.53: the five falling slabs **shrink away**, top first: mail5 at 6.85, mail4 6.97, mail3 7.09, mail2 7.21,
  mail1 7.33, each gone 0.2 s later (`mesh.scale.setScalar(1 - k)`, `visible = false` at 0).
- 7.53 to 8.0: `Idle`, arms full, phone at her ear; the child stands beside her: the loop ends where it began (the
  slabs are gone at both ends).

## Code notes (the same seconds and positions as the layout)

```js
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT, KID } from './q-common.js';
import { places, between } from './helpers.js';
import { OBJECTS } from '../pieces/objects/index.js';
const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
const who = actor('gal2', ADULT * u); group.add(who.group);
who.group.position.copy(L(0.50, 0, 0));                        // her feet, x 0.50, z 0
const kid = actor('guy2', KID * u); group.add(kid.group);
kid.group.position.copy(L(0.82, 0, 0.05));                     // the child's feet
kid.group.rotation.y = -60 * Math.PI / 180;                    // toward the woman, three-quarter to the learner
const letters = OBJECTS['letters'](u); letters.name = 'letters';          // scale 1
const bundle = new THREE.Group(); bundle.name = 'bundle'; bundle.add(letters);
bundle.position.copy(L(0.66, 0.44, 0.18)); bundle.rotation.x = 35 * Math.PI / 180;   // its top tilted toward the learner
const phone = OBJECTS['phone'](u, { on: 1 }); phone.name = 'phone'; group.add(phone);
```

- Every frame, right after `who.pose('Idle', t)` and `kid.pose('Idle', t)`: `who.alive(v, { loop, look: toWorld(lookAt), lookK: k })`
  and `kid.alive(v, { loop, look: toWorld(lookAt2), lookK: k2 })`. `lookAt` is the child's head point while the woman
  looks at her (0.5-1.1) and the tower's middle (0.74, 0.09, 0.30) while she looks at it (4.5-5.6), `k` easing in and
  out over 0.4 s inside each window, and her own head point otherwise; `lookAt2` is the woman's head point while the
  child looks up at her (0.2-1.4) and the tower's middle while she looks at it (6.0-6.9), otherwise her own head point.
- **The phone** (skill `hold-a-prop`): the palm radius is `0.02 * u`. Every frame:
  `who.grip('R', W(0.40, 0.84, 0.05), new THREE.Vector3(-0.6, 0, -0.8).normalize(), 0.02 * u, 1)` — the palm against the
  phone's outer (learner-left) side, palm facing away from her ear — then `who.hold(phone, 'R', group, 0.02 * u)`. Keep
  the phone below her ear line: never above y 0.86, and never over her eyes (a `sees` goal on her face would fail).
- **The bundle**: `who.hold` is for one hand only, so set its position and turn yourself every frame and grip it:
  `who.grip('L', W(0.66, 0.48, 0.18), new THREE.Vector3(0.5, 0, -0.85).normalize(), 0.05 * u, 1)` — the palm against the
  bundle's outer side, never inside the stack. Her hand rests on it, so `touches` passes at 0.015.
- **The child's tugs** (skill `pose-a-person`): each tug is two reaches of her left hand — a grab on the bundle's
  outer edge and a small pull toward her (the windows are the layout's `hands`): `const grab = (v, g) => inOut(v, g,
  0.4, g + 0.7, 0.2)` and `const pull = (v, g) => inOut(v, g + 0.7, 0.2, g + 0.85, 0.3)`, then for each tug `g`
  (0.6, 1.9, 3.1, 4.6): `if (pull(v, g) > 0) kid.handTo('L', PP, pull(v, g)); else if (grab(v, g) > 0) kid.handTo('L',
  GP, grab(v, g))` with `GP = W(0.74, 0.43, 0.17)` and `PP = W(0.78, 0.44, 0.14)` (tug 4: `W(0.74, 0.44, 0.16)` and
  `W(0.79, 0.45, 0.13)`). Her body never moves; the tug is the hand pulling and the letter shaking loose.
- The falling slabs: `const k = between(v, a, b)` for its fall window; position
  `new THREE.Vector3().lerpVectors(W(0.76, 0.36, 0.26), W(x, y, z), k)` with `k` eased in (`k * k`),
  `rotation.y = 6.283 * k`, and `userData.flies = true` from the moment it shakes loose until it lands (it is in the
  air on purpose, so FLOATS ABOVE is not a fault), `false` after.
- Shrinking away: `const s = 1 - inOut(v, t0, 0.2, t0 + 0.2, false)` per slab (mail5 6.85, mail4 6.97, mail3
  7.09, mail2 7.21, mail1 7.33); `mesh.scale.setScalar(Math.max(0, s))` and `mesh.visible = s > 0.001`.
- The tower's rock: `pile.rotation.y = 5 * Math.PI / 180 * bump(v, 5.85, 0.3)`, back to 0 by 6.15.
- The woman's shrug: both shoulder bones up 0.02u at 5.9 and back by 6.3 (`inOut`); no head shake, no `turn`.
- Name every mesh the goals use: `mail1.name = 'mail1'; mail2.name = 'mail2'; mail3.name = 'mail3';
  mail4.name = 'mail4'; mail5.name = 'mail5'; pile.name = 'pile';` (each slab its own `solidProp`,
  added to `group`, not merged into one mesh).
- `places` from `./helpers.js`; `smooth`, `clamp01` from `../pieces/util.js` if you need them.

## Goals and checks

- After every change: `check_goals` with card w1519290, goals `plans/qwen/qplans/200-busy/goals.json`, loop 8.
- The two `touches` goals on the woman are the meaning: her hands are on the phone and on the bundle at every moment
  (they never let go), so they are checked 0.5 to 8. The child's `touches` goal is checked 1.0 to 1.3 (tug 1: her hand
  arrives at 1.0, the pull starts at 1.3) — one tug proves the mechanism, the other tugs use the same reaches.
- `looks` at the tower (4.6-5.5, inside the 4.5-5.6 gaze window so the head has arrived) is what says she notices the
  tower and does nothing about it; a face looking down at the floor can only turn so far, so the goal allows 60°.
- Cause and result: the child's hand on the bundle (cause) and each letter falling (result) are separate goals; the
  payoff pair is the rock (5.85-6.15) and her shrug (5.9-6.3), with the tower still until 6.85.
- The probe pictures: what she holds (t+2), what the child is doing (t+1.15, during tug 1), and the tower growing from
  t+0.5 to t+5.7.

## Lint notes

- flies: every slab starts hidden under the bundle's outer edge (0.76, 0.36, 0.26 — below the bundle's lowest edge,
  0.389, and just outside it) — a letter shaking loose from the stack is meant to be at the stack's edge — and each
  `hidden` window keeps it out of sight until its tug, so the "inside letters's box" warning at t+0 is never on screen;
  `userData.flies` is on each slab from the moment it shakes loose until it lands. The "inside pile's box" warnings are
  the landings: each slab lands 0.02u above the top of the slab that is the tower (its bottom y 0.038 over the tower's
  top 0.018, then +0.01 per slab); the lint compares the slab's own box with the tower's, and a letter landing on a
  stack is meant to be over it.
- idle: the layout's last quiet stretch (7.53 to 8.0 and 0 to 0.9) is where the built scene shrinks the five slabs
  away and the two stand with their arms and hands full; the shrink is a scale change the layout cannot show as
  motion, and the plan gives real action for 6.6 s of the 8 s loop.

## Commit

`忙しい: a child tugs a woman with no free hand while paper piles up at her feet (plan 200)`