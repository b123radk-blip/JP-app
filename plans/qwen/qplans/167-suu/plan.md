# Plan 167: 吸う "to breathe in; to inhale" (card w1228260), scene `q-inhale`

Card: w1228260
Model: basalt
Reviewer: local
Inspect: --loop 7

The word 吸う (すう), "to breathe in; to inhale", JLPT N5. A new card: it has no scene yet (only an ivory material, a
`draw` reveal and a `sky:day` backdrop). **Blind plan**: written from `plans/qwen/CHEATSHEET.md`, `plans/haiku/PLANNING.md`,
the plan-a-card skill, `docs/MODELS.md` and the numbers `plan_check` measures; no other card's story was read.
The layout is checked on the real models (`plans/qwen/qplans/167-suu/layout.json`), so the numbers below are known to
work; a builder writes the code (`src/effects/vignettes/q-inhale.js`, the stub already registered) and the goals are
`plans/qwen/qplans/167-suu/goals.json`.

**The idea a child should get:** a man stands to the right of the word and takes a deep breath in. You can *see* the
breath: a stream of pale blue-white streaks drifts in from the right and is drawn **into his face** and disappears there;
at the same time his hands rise to his chest, his shoulders come up and he tips back a little, and then he **holds it**
— everything stops for a moment with the breath inside him. The one thing that makes this 吸う and not 吐く "breathe out"
is the **direction**: everything moves **toward** him and vanishes at his face, and nothing ever leaves it.

## Ideas
1. A man (guy) stands right of the word; a stream of seven pale air streaks drifts in from the right and is drawn into his nose and mouth; his hands rise to his chest, his shoulders lift, he tips back, holds the full breath still, then settles. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
2. [no person] A glass of juice with a straw standing in it on a table: the juice climbs the straw by itself and the level in the glass sinks, then the straw settles back. Scores: instant 3, story 3, life 1, new 1, sense 2 = 10
3. A woman (gal2) stands before a dive and fills her lungs: arms overhead, chest up, held still, arms down — no visible air at all. Scores: instant 1, story 2, life 2, new 2, sense 3 = 10

**Pick: idea 1**

Idea 2 was rejected on sense and on meaning: juice climbing a straw is *drinking* (飲む), not breathing, and a thing
moving by itself has no reason a child knows. Idea 3 is honest but a child gets nothing at a glance: a body alone with
no visible air is easy to read as standing still.

Payoff: 3.0: the last streak vanishes at his face and he **holds the breath** — hands and shoulders stay up and still
from 3.0 to 3.9 (0.9 s on screen, well over the 0.4 s the rule needs); the held moment is what says the air is *in*.

Child test, one sentence: the child sees pale air come *in* at a man's face while his chest fills and his hands come up
to it, and he holds it — air going in is breathing in.

Verb: none

No template in `plans/qwen/verbs/index.json` fits this card — the closest is the eating-and-drinking one, whose goals
(a palm on a cup, a rim reaching the mouth, a tilted cup) would make this a drink — so no template's goals are copied.
The direction of the air carries the meaning as a goal of its own instead: "the air streams in toward him, not away"
(`moves: "air", "dir": "left"`).

Skills: `animate-beats` (every beat below, the loop closing on itself), `pose-a-person` (Idle, the two hand reaches, the
head and torso turns, the `looks`), `read-from-the-seat` (the `big`, `sees`, `visible` goals), `fix-a-failing-goal` in
every repair round.

## Objects (why `objects.json` is empty)

`plans/qwen/qplans/167-suu/objects.json` is `[]` on purpose, as 147, 151 and 165 do. The meaning of 吸う rests on **a
body** (the chest filling, the shoulders rising, the held breath) and on **the air** — and air is not an object an
object task could make: it is a stream of thin pale streaks, kit shapes (`many()` of small bars), which is exactly what
a streak should be. A real object here would say something else: a straw and a glass read as 飲む "drink", a mask as
something worn, a candle as 吹く "blow out". The big thing on screen is therefore the man (goal `visible: "guy", min 85`)
and the stream he draws in (goals `big` and `sees` on `air`).

## The people and the air (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy` at `ADULT` height: `actor('guy', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x 0.40, z 0.14, turned **22°** toward the learner's right (`a.group.rotation.y = 22 * D`), facing the learner otherwise |
| the air | `air` (`p.name = 'air'`, every streak mesh named `'air'` too), one `many()` pool of **7** thin pale-blue streaks, colour `0xcfe8f5` | in front of and to the right of him, a fan whose bounding box is **0.34 x 0.28 x 0.12 u** (at rest x 0.79–1.13, y 0.44–0.72, z 0.08–0.20, its middle at x 0.96): streak *i* (i = 0…6) at x `(0.79 + 0.055 i)`, y `(0.46 + 0.042 i)`, z `(0.10 + 0.02 (i % 3))` |

- Both the man and the streaks stay right of the kanji: the streaks reach x 1.05 at their far end, inside the ~1u of
  room beside the word, and `visible: "kanji", min: 95` measures that the word stays readable.
- **The streaks are air, so they fly:** set `air.userData.flies = true` on the pool (and on each mesh) so inspect does
  not report them FLOATS ABOVE. They never touch the ground and **never touch his body**: each one stops **0.10u short**
  of the face point F below and has shrunk to nothing there, so every streak's box stays clear of his skin
  (goal `clear: "guy"` measures that over the whole loop; 0.06u was too close and put skin points inside a streak).
- The streaks are bars **0.15 u long and 0.02 u thick**, each turned `rotation.z = 0.22` so they read as slanted
  wisps, and each **shrinks in flight**: its scale is `1 - k`, `k` its own travel 0→1 (see the beats). A bar 0.02u
  thick is about 3 px from the seat, which is what a wisp of air should be; the pool is one draw call. In the checked
  layout (`layout.json`) the fan stands in as one plain `box: [0.34, 0.28, 0.12]` at its bottom middle (x 0.96,
  y 0.44, z 0.14) — the same bounding box the built pool shows from the seat (43% of the kanji's size there) — and its
  keys slide that box **0.14u toward him** during the inhale, which is what the `moves` goal measures (≥ 0.1u).
- **F, the point the air is drawn into** (u): the man's face point, `a.at('mouth')` from `model-kit.js` — about
  (0.46, 0.75, 0.24) with him at x 0.40, z 0.14, turned 22°. Compute it from the model every frame (`who.at('mouth')`),
  never hard-code it, so it follows his head as he tips back.
- No prop is held: his hands come up to chest height and stay there, empty. Nothing is worn.

## Timing (loop 7 s; nothing moves while the strokes draw: `const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v`)

Both `who.pose('Idle', t)` first every frame, before any gesture, then `who.alive(v, { loop: 7, look: airMid, lookK: kLook })` right after it.

`airMid` is the `air` pool's middle in world space, computed from it every frame; `kLook` ramps 0→1→0 inside each
`looks` window. `alive` gives him breath and a weight shift, so he is never frozen.

| Beat | Seconds | What happens |
|---|---|---|
| rest | 0.0–0.9 | `Idle`, hands at his sides, `air` hidden (`userData.visible = false` outside 1.2–4.4). |
| the hands come up | 0.9–1.6 | both hands rise to chest height in front of him, to the two world points below (R 0.50, 0.52, 0.24 and L 0.32, 0.50, 0.22) with `k1 = inOut(v, 0.9, 1.6, 5.0, 0.4)`; his chin lifts a little (`who.turn('Head', -0.06 * inOut(v, 0.9, 1.2, 2.9, 0.5))`). |
| the air appears and streams in | 1.2–2.9 | `air` visible from 1.2. Every streak travels from its own start point over its own window `kI = smooth(between(v, 1.2 + 0.09 * i, 2.9))`, its position `lerp(start_i, end_i, kI)` (`end_i` = 0.10u short of F along the line from F to `start_i`) and its scale `1 - kI`, so all of them are gone at his face by 2.9. His torso tips back: `who.turn('Torso', -0.07 * inOut(v, 1.3, 1.4, 2.6, 0.5))`; his shoulders rise with the hands. He looks at the streaks (`look` = the pool's middle, `lookK = inOut(v, 1.4, 1.4, 2.9, 0.1)`). |
| **payoff: he holds it** | 2.9–3.9 | every streak is gone by 2.9 (`kI = 1`, scale 0). Nothing moves: hands, head and torso stay where the inhale left them (`inOut(..., 3.9, 0.4)` holds until 3.9), the `still` goal measures his right hand ≤ 0.02u here. Only `alive`'s tiny weight shift goes on. |
| he settles | 3.9–5.5 | the hold ends: `who.turn('Torso', ...)` and the head tip come back to 0 over 3.9–4.6, both hands ease down to his sides over 5.0–5.5 as the reach's window ends. **No streaks ever leave his face**: an air stream going out would read as 吐く "breathe out", so the release has nothing to see. |
| rest again | 5.5–7.0 | `Idle` as at 0.0, so the loop ends where it started. |

- **Reaches (the two hands, measured by plan_check on the real model):** both start at 0.9 and hold to 5.0, at the
  world points **R (0.50, 0.52, 0.24)** and **L (0.32, 0.50, 0.22)** — chest height (his shoulders are at 0.53, his
  chest at 0.44), a little forward, one either side of his middle. Each eases in over 0.4 s (so they are there from
  1.3) and eases out over 0.4 s after 5.0 (home by 5.4). In kit code: `who.handTo('R', W(0.50, 0.52, 0.24), k)` and
  `who.handTo('L', W(0.32, 0.50, 0.22), k)` with that window. Measured: **0.25u and 0.26u from the shoulder against a
  0.27u arm — OK, but with no room to spare**: do not move him, the turns or these points without re-running plan_check.
- The goal windows follow the ramp: the "hands rise" `moves` goal runs 0.9–1.6 (measured 0.27u up, needs ≥ 0.08), the
  "holds it" `still` 3.1–3.7 (measured 0u of drift; its `maxTurn` is 10° because the fist swivels a few degrees as his
  arms settle after the look), the "settles" `moves` down 5.0–5.5 (measured 0.26u down).

## Code notes

- File: `src/effects/vignettes/q-inhale.js`, the stub replaced; `export const SCENES = { 'q-inhale': myScene }` with
  `function myScene(ctx, spec, stage)`. Start the file with a one-line comment per beat.
- Catalog: the line `'q-inhale': VM(...)` in `src/effects/vcat-qw.js` — the builder writes the real description,
  the models `['guy']` and the cost (`VM(7, '...', ['guy'])`: the man is 6 draw calls, the `air` pool 1).
- Imports: `acts, inOut, between, lerp, smooth` from `./timeline.js`; `actor` from `./model-kit.js`;
  `G` from `../pieces/shape-kit.js`; `many` from `../pieces/kit-things.js`; `ADULT` from `./q-common.js`.
  No new helpers.
- The streaks, once at setup:

```js
const air = many([[G.box(0.15 * u, 0.02 * u, 0.02 * u, 0, 0, 0), 0xcfe8f5]], 7);
air.name = 'air'; air.userData.flies = true;
for (let i = 0; i < 7; i++) air.set(i, (0.79 + 0.055 * i) * u, (0.46 + 0.042 * i) * u, (0.10 + 0.02 * (i % 3)) * u, 1);
air.commit(); group.add(air);
```

  Every frame, set each streak's own place and scale from `v` and its index only (no state, no `Math.random`):
  `const kI = smooth(between(v, 1.2 + 0.09 * i, 2.9))`; the streak sits at `lerp(start_i, end_i, kI)`, where `end_i`
  is 0.10u short of F along the line from F to `start_i`; its scale is `1 - kI`; outside 1.2–4.4
  `air.visible = false`. The pool's meshes keep the name `'air'`.
- Everything is a pure function of `t`; the last streak is gone at 2.9 and the pool is hidden from 4.4, so at the wrap
  (7 s) the scene is exactly what it was at 0 s.

## Goals and checks

- Layout and goals: `plans/qwen/qplans/167-suu/layout.json`, `plans/qwen/qplans/167-suu/goals.json` (checked with
  `node scripts/plan-check.mjs w1228260 plans/qwen/qplans/167-suu/layout.json --goals .../goals.json`; the Goals line
  of the last run is in the report `plans/qwen/done/167-plan-suu.md`).
- After building: `node scripts/motion.mjs w1228260 --goals ...` (no snaps; the beat timeline against the table above),
  `node scripts/inspect.mjs w1228260 --goals ... --loop 7 --times 0.5,1.8,3.4,5.2 --out plans/qwen/renders/167-suu`,
  then `node scripts/orbit.mjs w1228260 --times 1.8,3.4 --out plans/qwen/renders/167-suu.jpg`, and
  `node scripts/check-piece-costs.mjs vignette "^q-inhale$"`.
- Ask of every view: would a child see air coming *in* at a man's face? If the streaks look like smoke coming *out*,
  the travel is wrong (they must shrink as they arrive and never appear beyond his face).

## Commit

`吸う: a man breathes in, the air streaming into his face (plan 167)`, then the report as the README says.