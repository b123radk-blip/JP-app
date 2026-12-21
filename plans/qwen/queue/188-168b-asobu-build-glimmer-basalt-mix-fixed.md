> **Build from Qwen's own plan** (planning task 168-plan-asobu.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `ball` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['ball'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 168: 遊ぶ "to play (games, sports)" (card w1542160), scene `q-play`

> **Blind rerun (188-168b-asobu-build-glimmer-basalt-mix-fixed):** the same plan as 168b-asobu-build, to measure the builder kit (tag "fixed"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1542160
Wait: 168b-asobu-build-obj-ball.md
Model: glimmer-basalt-mix
Reviewer: local
Inspect: --loop 8

The word 遊ぶ (あそぶ), "to play (games, sports)", JLPT N5. A new card: today it has only an emblem and particles, no
scene. **Blind plan**: written from `plans/qwen/CHEATSHEET.md`, `plans/haiku/PLANNING.md`, the plan-a-card skill,
`docs/MODELS.md` and the numbers `plan_check` measures; no other card's story was read. The layout is checked on the
real models (`plans/qwen/qplans/168-asobu/layout.json`), so the numbers below are known to work; a builder writes the
code (`src/effects/vignettes/q-play.js`, the stub already registered and used by the card) and the goals are
`plans/qwen/qplans/168-asobu/goals.json`.

**The idea a child should get:** two children play catch to the right of the word. A girl holds a big red-banded ball,
winds up and **throws it across to the boy**; it arcs up and over and he takes it with both hands; he winds up and
throws it **back**; she catches it — and then the two of them throw their free hands up, because catching it was fun.
The ball is the thing the meaning rests on: it is big (a 0.36 m playground ball shown at 1.5x, 0.285 u across — it
shows 30-34% of the kanji's size from the seat), bright red-white against the dark sky, and it **crosses the space
between them twice**, once each way. The first probe is a strip (t 1.4 / 1.7 / 2.0): the ball leaves her hand, flies
through the air, and arrives in his hands — the throw is shown by the ball's own motion across three pictures, so it
reads without the word (the watcher's picture question passed on this blockout twice).

## Ideas
1. Two children (gal2 and guy2, both `KID`) stand facing each other right of the word and play catch with a big ball: she throws, he catches with both hands, he throws it back, she catches it, and both throw their free hands up in joy. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A dog (husky) and a ball on the ground: the ball rolls in from the right, the dog gallops after it, pounces on it and shakes it, and it rolls back to where it started. Scores: instant 3, story 3, life 3, new 2, sense 2 = 13
3. [no person] A yo-yo on its string hangs still, drops and spins at the bottom of the string, then climbs back up to the hand's place and stops. Scores: instant 2, story 3, life 1, new 3, sense 2 = 11

**Pick: idea 1**

Idea 2 is honest but its animal is the reason a child would laugh rather than understand the word: a dog with a ball
reads as 犬 "dog" first and 遊ぶ second, and the ball never leaves the ground, so nothing shows two people playing a
*game*. Idea 3 is a toy, not an act: a yo-yo moving by itself has no one playing it, and a child who has never seen a
yo-yo gets nothing at a glance.

Payoff: 3.5: the girl's hands take the ball back — 0.2 s later (3.7) both children throw their free hands up and the
girl turns to look at the boy, and the raised hands stay up from 3.7 to 5.2 (1.5 s on screen, well over the 0.4 s the
rule needs). The joy after the last catch is what says they are *playing*, not passing a thing.

Child test, one sentence: the child sees two children throwing a big ball to each other, catching it, and putting their
hands up because it was fun — that is playing.

Verb: none

No template in `plans/qwen/verbs/index.json` fits: the closest are `leap` (a jump and a landing) and `eat-drink` (a
hand to a mouth), and neither is what happens here — nothing is eaten, jumped over or worn. A throw and a catch have no
template, so the goals of the plan carry it: the ball crossing each way (`moves: "ball"` right and left), the palms on
the ball at the hold and the catch (`touches`), and the joy after the last catch (`moves ... up` on the free hands).

Skills: `animate-beats` (every beat below, the loop closing on itself), `hold-a-prop` (the girl's palm on the ball
before the throw and after the last catch, the boy's two palms at the catch), `pose-a-person` (Idle, the reaches, the
`looks`, the turns), `read-from-the-seat` (the `big`, `sees`, `visible` goals), `fix-a-failing-goal` in every repair
round.

## Objects

`plans/qwen/qplans/168-asobu/objects.json` names one new object, **`ball`**: a white playground ball 0.36 m across
(0.19 u at real size) **shown at 1.5x — 0.285 u across, about 0.54 m** (`scaleWhy`: the ball is the whole game and
must read from across the yard, a big playground ball a child hugs with both arms). It is not in
`src/effects/pieces/objects/library.json`, and it is the thing the meaning rests on — it is never kit shapes in the
layout: a ball drawn as five cylinders or a plain grey sphere would read as an egg or a light. Its centre is 0.1425 u
above its origin (it rests on its origin), and the layout places it with `"object": "ball"` (until the object task has
made it, the layout stands in as its `"box": [0.285, 0.285, 0.285]`). Nothing else in the scene is an object: two
children are models, and there is no ground prop.

**Why 1.5x (the watcher's picture question, round 2):** at real size the 0.19 u ball read as "a red box one child
holds" — the question "What are the two children doing with the big round thing?" came back *unclear* twice. At 0.285 u
the ball is half a child tall, shows 30-34% of the kanji, and the throw is unmistakable: the probe is now a strip
(1.4 / 1.7 / 2.0) that shows the ball's own journey, and it passed twice on this blockout.

## The people and the ball (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `KID` height: `actor('gal2', KID * u)` (`KID` from `q-common.js`) | feet at x **0.28**, z **0.12**, turned **62°** (`a.group.rotation.y = 62 * D`, so she faces the boy and a little the learner) |
| the boy | `guy2` at `KID` height | feet at x **0.98**, z **0.08**, turned **−62°** (he faces her) |
| the ball | `ball` — the object above, in a `THREE.Group` named `'ball'`, its origin at the ball's **bottom** | held at (0.48, 0.2625, 0.22) at the start; see the keys below |

- Measured on the real models (`plan_check`): a `KID` is 0.57 u tall, hips 0.17, chest 0.28, **shoulders 0.34**, top of
  the head 0.57, and its **arm is 0.17 u** — a hand reaches up to about 0.51. Every reach below is measured from that
  shoulder: the girl's right shoulder is at about (0.23, 0.34, 0.21), her left at (0.33, 0.34, 0.03); the boy's right
  at (0.93, 0.34, −0.01), his left at (1.03, 0.34, 0.17). Do not move the people or the turns without re-running
  `plan_check`.
- The ball (r 0.1425 u) is nearly as big as a child's whole arm span, so **a hand grips its side, never its middle**:
  the grip point is the ball's centre pushed back 0.163 u toward the hand (r + `FIST_HALF * scale` = 0.1425 +
  0.037 · 0.55), and the plan gives that point, not the centre, as the reach target. `plan_check` measures
  0.13–0.17 u from the shoulder for all eight reaches: OK (0.17 is the whole arm: do not push them further).
- **The boy stands 0.98, not 0.90**, and the catch is at x 0.72: with the 1.5x ball caught right in front of a child
  at 0.90, the ball covered 35-43% of him (the visibility goal failed at 57-69%). Staged this way he stays 85-100%
  visible through the catch, and the ball still arrives between them.
- Everything stays right of the kanji (x 0.16 … 1.12) and inside the ~1 u of room beside the word (plan_check measured
  everyone ≥ 90% inside the picture); `visible: "kanji", min 95` measures that the word itself stays readable.
- `ball.userData.flies = true` while it is in the air (1.3–2.0 and 2.7–3.5): it never rests on the ground, so inspect
  must not report it FLOATS ABOVE. It never touches either body: it stops at the palms.

## Timing (loop 8 s; nothing moves while the strokes draw: `const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v`)

Both children call `who.pose('Idle', t)` first every frame, then `who.alive(v, { loop: 8, look: <point>, lookK: <k> })`
right after it (breath, weight shift, glances), so nobody is ever frozen.

All ball numbers below are the group's **origin** (its bottom); the ball's centre is 0.1425 u higher.

| Beat | Seconds | What happens |
|---|---|---|
| rest | 0.0–0.9 | `Idle`. The girl holds the ball in her right palm at chest height (origin (0.48, 0.2625, 0.22)), the boy watches it. |
| the wind-up | 0.9–1.3 | she pulls the ball back and up a little (0.43, 0.32, 0.18) at 1.2, her eyes on it, her left shoulder back. |
| **throw 1** | 1.3–2.0 | the ball leaves her hand at 1.3 from (0.48, 0.3025, 0.22), arcs through (0.60, 0.50, 0.20) at 1.65 and (0.70, 0.36, 0.10) at 1.9, and arrives at his hands at 2.0. Her right hand follows through to (0.35, 0.435, 0.185) and comes back home after 1.9. |
| **the catch** | 2.0–2.6 | the boy takes it with **both palms** on the side facing him (the goals measure the palms from 2.1, the reach having eased in since 1.7) (his right at (0.874, 0.355, 0.037), his left at (0.882, 0.35, 0.11)), the ball held still at (0.72, 0.2375, 0.08); he looks at it, then at her. |
| **throw 2** | 2.6–3.5 | he lifts it to (0.72, 0.3275, 0.08) at 2.7, lets go, and it arcs through (0.58, 0.50, 0.16) at 3.05, (0.56, 0.42, 0.26) at 3.25 and (0.52, 0.31, 0.26) at 3.4 back to her hands at (0.48, 0.2875, 0.22) at 3.5. His two hands leave the ball at 2.7 and come down. **Keep the 3.25 and 3.4 keys**: they carry the ball out in front of the girl (z 0.26) so the descent passes before her, not beside her head and pigtails (a 0.285 u ball at her head height put 13 of her skin points inside it). |
| **payoff: the joy** | 3.5–6.2 | she catches it (the ball dips to (0.48, 0.2625, 0.22) at 3.65 and settles there); her right palm stays on it. At 3.7 her left hand and **both** his hands rise (to (0.38, 0.46, −0.02), (0.98, 0.46, 0.00), (1.08, 0.46, 0.14)), she turns to look at him and he turns to look at her, and a small yellow `burst` pops at (0.5, 0.55, 0.2) at 3.6 and is gone by 4.3. The raised hands stay up until 6.2, so the joy is on screen for 2.5 s. |
| settling | 6.2–6.9 | the raised hands ease back to the sides (the reaches end at 6.2 and ease out over 0.4 s); both faces turn back to the front. |
| a last look | 6.4–7.6 | both children glance down at the ball the girl still holds (their `looks` windows), then back up. |
| rest again | 6.9–8.0 | `Idle`, the ball in her palm exactly where it was at 0.0, so the loop ends where it started. |

- **Reaches** (world points in u; each eases in over `ramp` 0.4 s and out after its window, so the goal windows below
  start 0.4 s after the reach starts):
  - girl R: `[0, 1.15]` to **(0.329, 0.422, 0.162)** (the palm on the ball; a reach from 0 is there from the start),
    then `[1.15, 1.9]` to **(0.35, 0.435, 0.185)** (the follow-through), then `[3.2, 8]` to **(0.329, 0.422, 0.162)**
    (the palm on the caught ball, and it stays there to the end so the loop closes).
  - girl L: `[3.7, 6.2]` to **(0.38, 0.46, −0.02)**.
  - boy R: `[1.7, 2.7]` to **(0.874, 0.355, 0.037)**, then `[3.7, 6.2]` to **(0.98, 0.46, 0.00)**.
  - boy L: `[1.7, 2.7]` to **(0.882, 0.35, 0.11)**, then `[3.7, 6.2]` to **(1.08, 0.46, 0.14)**.
- **The ball's keys** `[t, x, y, z]` — the ball's origin, its **bottom** (its centre is 0.1425 u higher) — straight
  moves between them (the builder uses eased beats, not straight lines, between the flight keys; the times are the
  same): `0: (0.48, 0.2625, 0.22)`, `0.9: (0.48, 0.2625, 0.22)`, `1.2: (0.43, 0.32, 0.18)`,
  `1.3: (0.48, 0.3025, 0.22)`, `1.65: (0.60, 0.50, 0.20)`, `1.9: (0.70, 0.36, 0.10)`,
  `2.0: (0.72, 0.2375, 0.08)`, `2.6: (0.72, 0.2375, 0.08)`, `2.7: (0.72, 0.3275, 0.08)`,
  `3.05: (0.58, 0.50, 0.16)`, `3.25: (0.56, 0.42, 0.26)`, `3.4: (0.52, 0.31, 0.26)`,
  `3.5: (0.48, 0.2875, 0.22)`, `3.65: (0.48, 0.2625, 0.22)`, `8: (0.48, 0.2625, 0.22)`.
- **Looks**: the girl at the ball `[0.1, 1.1]`, then at the boy `[3.8, 6.0]`, then down at the ball `[6.4, 7.6]`; the
  boy at the ball `[1.3, 2.6]`, then at the girl `[3.8, 6.0]`, then down at the ball `[6.4, 7.6]`. Each eases in and
  out over 0.4 s (`a.alive(v, { look, lookK })`).

## Code notes

- File: `src/effects/vignettes/q-play.js`, the stub replaced; `export const SCENES = { 'q-play': myScene }` with
  `function myScene(ctx, spec, stage)`. Start the file with a one-line comment per beat.
- Catalog: the line `'q-play': VM(...)` in `src/effects/vcat-qw.js` — the builder writes the real description, the
  models `['gal2', 'guy2']` and the cost so the cost check passes (the two children are 6 dc each, the ball object up
  to its `budget` 3, the burst 1).
- Imports: `* as THREE from 'three'`; `acts, inOut, between, smooth, bump` from `./timeline.js`; `actor` from
  `./model-kit.js`; `burst` from `../pieces/kit-things.js`; `KID, pop` from `./q-common.js`;
  `import { OBJECTS } from '../pieces/objects/index.js'`. No new helpers.
- The ball once at setup:

```js
const ballG = new THREE.Group(); ballG.name = 'ball';
const ball = OBJECTS['ball'](u);            // real size, resting on its origin, parts named
ballG.add(ball); ballG.position.set(0.48 * u, 0.2625 * u, 0.22 * u); group.add(ballG);
```

  Every frame, from `v` only: the ball's place is the key list above (ease each leg with `smooth` / `between`, never a
  hard switch), set on `ballG.position` in world u; `ballG.userData.flies = v > 1.3 && v < 2.0 || v > 2.7 && v < 3.5`
  (and on its meshes). It is **not** parented to a hand: while a hand holds it, the hand grips the point given above
  and the ball follows the key list, so the two never fight.
- Holds and grips (skill `hold-a-prop`), each with its own `k` from `inOut(v, ...)`:
  - girl's right palm on the ball: `const c = ballG.position.clone().add(new THREE.Vector3(0, 0.1425 * u, 0));`
    (the ball's **centre**: the object rests on its origin, r = 0.1425 u) then
    `girl.grip('R', c, new THREE.Vector3(0.93, -0.1, 0.36).normalize(), 0.1425 * u, kHold)` — `toward` points from her
    hand to the ball. `kHold` is 1 on `[0, 1.15]` and on `[3.2, 8]`, 0 between and after 1.9 (ease over 0.4 s).
  - the boy's two palms at the catch (both on the side of the ball facing him): the same ball centre `c`, `toward`
    (−0.94, 0.15, 0.26) for `'R'` and (−0.97, 0.18, −0.18) for `'L'`, r `0.1425 * u`, `kCatch` 1 on `[1.7, 2.7]`.
  - never `a.hold()` here: the ball has its own keyed path, so the hands are placed by `grip` on the live centre
    **every frame** while they hold it (the skill: pass the prop's live middle every frame, never a fixed point).
- The burst: `const b = burst(u, { s: 0.05 }); b.name = 'burst'; b.userData.flies = true;` placed at
  `(0.5, 0.55, 0.2) * u`, shown with `pop(b, k, 0.5 * u, 0.55 * u, 0.2 * u)` where
  `k = bump(v, 3.6, 0.7)`; it is small (0.05 u wide) and never over either child's eyes.
- Everything is a pure function of `t`; the last key equals the first, the raised hands are down by 6.2 and the burst
  is gone by 4.3, so at the wrap (8 s) the scene is exactly what it was at 0 s.

## Goals and checks

- Two numbers the measured layout settled, so the builder does not "fix" them back:
  - **the ball's reach points are the palm points**, not the ball's centre: a hand grips 0.163 u back from the centre
    (r + the fist's half thickness), and `plan_check` measures 0.13–0.17 u from each shoulder to those points against a
    0.17 u arm. The boy's two catch palms and the girl's follow-through are at the limit: if a catch ever reads as "his
    hands stop short", move the whole catch 0.02 u toward the girl **and** the boy 0.02 u right, then re-run
    `plan_check`.
  - **the boy stands at x 0.98** (he was planned at 0.90 with the 0.19 u ball): with the 1.5x ball, catching at 0.90
    left him 57–79% visible during the catch (the ball 35–43% in front of him). Staged at 0.98 with the catch at 0.72
    he is 85–100% visible all loop, so his goal keeps `min: 85` like the girl's (her worst is 94% at t+1 while she
    holds the ball in front of her chest). The ball's `big` (min 10) and `sees` (min 60) goals are unchanged; it shows
    30–34% of the kanji.
- **The first probe is a strip** (`t: [1.4, 1.7, 2.0]`), not a still: a single picture of the catch shows one child
  holding the ball and reads *unclear* to a model that sees only the picture (the round-1 failure); across the three
  frames the ball's own journey — at her hand, in the air, in his — says throwing, and it passed twice on this
  blockout (`scripts/probe.mjs w1542160 --recipe .cache/plan-check/w1542160/layout-effect.json`).
- Layout and goals: `plans/qwen/qplans/168-asobu/layout.json`, `plans/qwen/qplans/168-asobu/goals.json`
  (`node scripts/plan-check.mjs w1542160 plans/qwen/qplans/168-asobu/layout.json --goals
  plans/qwen/qplans/168-asobu/goals.json`; the last run's Goals line is in the report
  `plans/qwen/done/168-plan-asobu.md`).
- After building: `node scripts/motion.mjs w1542160 --goals ...` (no snaps; the beat timeline against the table
  above), `node scripts/inspect.mjs w1542160 --goals ... --loop 8 --times 0.5,1.7,2.3,3.6,4.4 --out
  plans/qwen/renders/168-asobu`, then `node scripts/orbit.mjs w1542160 --times 1.7,4.4 --out
  plans/qwen/renders/168-asobu.jpg`, and `node scripts/check-piece-costs.mjs vignette "^q-play$"`.
- Ask of every view: would a child see two children throwing a ball to each other and being glad? If the ball ever
  looks like it is being handed over (both hands together, no arc), the arcs are too flat: raise the peak keys.

## Commit

`遊ぶ: two children play catch with a big ball and cheer the last catch (plan 168)`, then the report as the README says.