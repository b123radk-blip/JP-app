> **Build from Qwen's own plan** (planning task 167-plan-suu.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 167: 吸う "to breathe in; to inhale" (card w1228260), scene `q-inhale`

> **Blind rerun (185-167b-suu-build-glimmer-basalt-mix-server):** the same plan as 167b-suu-build, to measure the builder kit (tag "server"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1228260
Model: glimmer-basalt-mix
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
1. A man (guy) stands right of the word; a stream of six pale air streaks drifts in from the right and is drawn into his nose and mouth; his hands rise to his chest, his shoulders lift, he tips back, holds the full breath still, then settles. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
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
object task could make: it is a stream of thin pale streaks, kit shapes (a group of six small bars), which is exactly what
a streak should be. A real object here would say something else: a straw and a glass read as 飲む "drink", a mask as
something worn, a candle as 吹く "blow out". The big thing on screen is therefore the man (goal `visible: "guy", min 85`)
and the stream he draws in (goals `big` and `sees` on `air`).

## The people and the air (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy` at `ADULT` height: `actor('guy', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x 0.40, z 0.14, turned **22°** toward the learner's right (`a.group.rotation.y = 22 * D`), facing the learner otherwise |
| the air | `air`: a `THREE.Group` named `'air'` holding **6** streak meshes, each named `'air'` too, colour `0xe4f4ff` | in front of and to the right of him at face height, a fan whose bounding box is **0.40 x 0.32 x 0.10 u** (at rest x 0.67–1.06, y 0.49–0.82, z 0.11–0.20, its middle at (0.86, 0.65)): streak *i* (i = 0…5) at x `(0.74 + 0.05 i)`, y `(0.78 - 0.05 i)`, z `(0.13 + 0.025 (i % 3))` — a diagonal line of streaks running down-left toward his mouth |

- Both the man and the streaks stay right of the kanji: the streaks reach x 1.06 at their far end, inside the ~1u of
  room beside the word, and `visible: "kanji", min: 95` measures that the word stays readable.
- **The streaks are air, so they fly:** set `air.userData.flies = true` on the group (and on each mesh) so inspect does
  not report them FLOATS ABOVE. They never touch the ground and **never touch his body**: each one stops **0.10u short**
  of the face point F below and has shrunk to nothing there, so every streak's box stays clear of his skin
  (goal `clear: "guy"` measures that over the whole loop; 0.06u was too close and put skin points inside a streak).
- The streaks are bars **0.14 u long and 0.045 u thick** — twice the thickness of the first draft, whose
  0.02u bars vanished from a still frame at the seat (about 3 px): round 2 of the plan probe asked "what is coming
  toward the man's face?" and the model saw a flat panel, nothing streak-like. 0.045u is about 5% of the kanji's
  height, so each bar reads as a streak even in a still picture; they are raised to face height and brought closer
  to him (the fan starts at x 0.67, about 0.12u right of his head) so a still frame shows streaks *between him and
  the frame edge*, the place air comes from. Each is turned `rotation.z = 0.22` so its low end points down-left at
  his mouth (the direction they travel), and each **shrinks in flight**: its scale is `1 - k`, `k` its own travel
  0→1 (see the beats). They are six meshes in a group, **not** an instanced pool: a motion goal needs a track to follow,
  and an InstancedMesh carries none (motion skips it), while the group named `air` — whose children carry the same
  name — is exactly one target for the `moves` and `looks` goals, in the built scene and in the blockout alike.
  In the checked layout (`layout.json`) the fan stands in as **six plain boxes** named `air1` … `air6` — the same
  (0.14, 0.045, 0.045) u bars, each tilted 12.6° (its `roll` key) so it slants down-left toward him, colour
  `#e4f4ff`, at the six places above. The seat view and the motion check read them together under the goals' name
  `air` (a thing matches by part of its name), plus one small marker box (0.03u, blockout only — the built group is
  that exact name) named `air` floating just in front of the fan at (0.86, 0.645, 0.22), so the goals' exact name
  `air` has exactly one thing to find (inside a bar it read "0%, covered by air3"); every box's keys slide
  **0.13u toward him** during
  the inhale, which is what the `moves` goal measures (≥ 0.1u).
- **F, the point the air is drawn into** (u): the man's face point, `a.at('mouth')` from `model-kit.js` — about
  (0.46, 0.75, 0.24) with him at x 0.40, z 0.14, turned 22°. Compute it from the model every frame (`who.at('mouth')`),
  never hard-code it, so it follows his head as he tips back.
- No prop is held: his hands come up to chest height and stay there, empty. Nothing is worn.

## Timing (loop 7 s; nothing moves while the strokes draw: `const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v`)

Both `who.pose('Idle', t)` first every frame, before any gesture, then `who.alive(v, { loop: 7, look: airMid, lookK: kLook })` right after it.

`airMid` is the `air` group's world position (its own `position` in world space), computed every frame; `kLook` ramps 0→1→0 inside each
`looks` window. `alive` gives him breath and a weight shift, so he is never frozen.

| Beat | Seconds | What happens |
|---|---|---|
| rest | 0.0–0.9 | `Idle`, hands at his sides, `air` hidden (`userData.visible = false` outside 1.2–4.4). |
| the hands come up | 0.9–1.6 | both hands rise to chest height in front of him, to the two world points below (R 0.50, 0.52, 0.24 and L 0.32, 0.50, 0.22) with `k1 = inOut(v, 0.9, 1.6, 5.0, 0.4)`; his chin lifts a little (`who.turn('Head', -0.06 * inOut(v, 0.9, 1.2, 2.9, 0.5))`). |
| the air appears and streams in | 1.2–2.9 | `air` visible from 1.2. Every streak travels from its own start point over its own window `kI = smooth(between(v, 1.2 + 0.1 * i, 2.9))`, its position moves from `start_i` to `end_i` by `kI` (`end_i` = 0.10u short of F along the line from F to `start_i`) and its scale `1 - kI`, so all of them are gone at his face by 2.9. His torso tips back: `who.turn('Torso', -0.07 * inOut(v, 1.3, 1.4, 2.6, 0.5))`; his shoulders rise with the hands. He looks at the streaks (`look` = the group's position, `lookK = inOut(v, 1.4, 1.4, 2.9, 0.1)`). |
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
  the models `['guy']` and the cost (`VM(12, '...', ['guy'])`: the man is 6 draw calls, the six streak meshes 6).
- Imports: `* as THREE from 'three'`; `acts, inOut, between, smooth` from `./timeline.js`; `actor` from
  `./model-kit.js`; `G, mesh, solid` from `../pieces/shape-kit.js`; `ADULT` from `./q-common.js`.
  No new helpers.
- The streaks, once at setup (the group's origin sits at the fan's middle, so the whole fan can slide as one thing):

```js
const air = new THREE.Group();
air.name = 'air'; air.userData.flies = true;
air.position.set(0.86 * u, 0.65 * u, 0.15 * u);
const geo = G.box(0.14 * u, 0.045 * u, 0.045 * u, 0, 0, 0), mat = solid(0xe4f4ff);
const bars = [];
for (let i = 0; i < 6; i++) {
  const m = mesh(geo, mat); m.name = 'air'; m.rotation.z = 0.22;
  m.position.set((0.74 + 0.05 * i - 0.86) * u, (0.78 - 0.05 * i - 0.65) * u, (0.13 + 0.025 * (i % 3) - 0.15) * u);
  bars.push(m); air.add(m);
}
group.add(air);
```

  Every frame, from `v` and the index only (no state, no `Math.random`):
  - the fan slides: `const kSlide = inOut(v, 1.2, 2.9, 4.4, 4.9); air.position.x = (0.86 - 0.13 * kSlide) * u;`
    (the `moves` goal measures this 0.13u; it eases back while the streaks are hidden, so nothing snaps);
  - each streak *i*: `const kI = smooth(between(v, 1.2 + 0.1 * i, 2.9))`; its world place is the lerp from its
    start `S_i = (0.74 + 0.05 i, 0.78 - 0.05 i, 0.13 + 0.025 (i % 3)) * u` to `end_i` — 0.10u short of F along the
    line from F to `S_i` — and its scale is `1 - kI`; set the mesh's position to that world place **minus
    `air.position`** (its parent slides), its scale to `Math.max(1 - kI, 1e-3)`, its rotation stays `z = 0.22`;
  - outside 1.2–4.4 `air.visible = false`. The meshes keep the name `'air'`, like the group.
- Everything is a pure function of `t`; the last streak is gone at 2.9 and the fan is hidden from 4.4, so at the wrap
  (7 s) the scene is exactly what it was at 0 s.

## Round 2 (the probe fix)

The watcher's picture probe of round 1 ("What is coming toward the man's face?", the word hidden) failed on the
blockout: its `air` stand-in was one plain box, so the still frame at t 2.2 showed a flat pale rectangle and the
model answered "unclear". Nothing about the story changed — the man, the beats, the reaches, the payoff and every
goal stay as in round 1. What changed is only the air's legibility, in the built numbers *and* the layout stand-in:
six bars instead of seven thin ones, **twice as thick** (0.045u), **paler** (`0xe4f4ff` against the dark blue of
`sky:day`'s top), raised to face height and moved from x 0.79–1.13 to **x 0.67–1.06** so a still frame shows
streaks right beside him; the layout stand-in is now six slanted bar-shaped boxes (`air1` … `air6`, each rolled
12.6°) plus one small marker box named `air` in front of the fan, instead of one flat panel, so the blockout from
the seat already reads as streaks. The whole fan still slides 0.13u toward him (the `moves` goal) and nothing else
moves. The streaks are built as a group of six meshes named `air` (the group slides, the meshes shrink into his
face): an instanced pool carries no motion track, so the `moves` and `looks` goals could not be checked on it.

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