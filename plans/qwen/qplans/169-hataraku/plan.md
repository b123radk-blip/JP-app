# Plan 169: 働く "to work; to labor" (card w1451150), scene `q-work`

Card: w1451150
Model: basalt
Reviewer: local
Inspect: --loop 8

The word 働く (はたらく), "to work; to labor", JLPT N5. A new card: today it has only an ivory material, a morning sky
and this stub scene. **Blind plan**: written from `plans/qwen/CHEATSHEET.md`, `plans/haiku/PLANNING.md`, the plan-a-card
skill, `docs/MODELS.md` and the numbers `plan_check` measures; no other card's story was read. The layout is checked on
the real model (`plans/qwen/qplans/169-hataraku/layout.json`): its last run is **22 of 22 PASS, no reach too far, no
snap, no fault**, so the numbers below are known to work. The builder writes the code
(`src/effects/vignettes/q-work.js`, the stub already registered and used by the card); the goals are
`plans/qwen/qplans/169-hataraku/goals.json`.

**The idea a child should get:** a workman in a hi-vis vest and a hard headpiece stands at a bench beside the word, bent over a
wooden crate on it, and **hammers the crate's lid shut**: three blows, and the crate jumps under every one. Then he
**stops**: he straightens up, takes the hammer's weight, puts his free hand on his brow to wipe the sweat, and looks at
the crate he has just nailed — his day's work. The thing the meaning rests on is the **crate** he is building: it is
big (0.29 u, it shows 25% of the kanji's size and 91% of it unhidden), bright wood against the morning sky, and the
hammer comes down on it five times.

## Ideas
1. A workman (`worker`, the model that comes with its own headgear and a hi-vis vest) at a bench right of the word nails a wooden crate shut: three hammer blows, the crate jumping under each, then he stops, straightens up, wipes his brow and looks at the crate he has built. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A wall clock's hands spin one whole turn over a workbench with a crate and a hammer lying on it: the hours of labour pass while the tool stays where it was. Scores: instant 1, story 2, life 1, new 3, sense 2 = 9
3. A workman hauls crates: he carries one in, stacks it on the one below, walks back out and brings another, the stack growing course by course until he wipes his brow at the top. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12

**Pick: idea 1**

Idea 2 has nobody working: a clock turning over a bench says "time", and a child who has never seen the word gets a
clock, not labour — the lowest *instant* and *life* of the three. Idea 3 is honest labour and a growing stack is a real
payoff, but the growing stack cannot come back inside an 8 s loop (three crates in, three out, and the walker leaves the
picture half the time), and hauling says *carry* rather than *work* at a glance. Idea 1 keeps one worker, one tool and
one thing being made: every blow has a visible result (the crate jumps), and the stop to wipe his brow is the story's
turn. Its *new* score is only 2 because hammering is the plainest picture of work there is — that is the point of the
card, so the score does not decide it.

Payoff: 2.5: the last blow lands. 0.5 s later (3.0) he stops hammering and straightens up out of his bend, and 0.2 s
after that (3.2) his left hand goes up to his brow; the straight back and the raised hand stay on screen from 3.2 to
4.6 — 1.4 s, well over the 0.4 s the rule needs — while his face is on the crate. The break after the work is what says
he has been *working*, not swinging a tool.

Child test, one sentence: the child sees a man in a vest hammering a wooden box shut, then standing up
to wipe his sweat and look at the box — that is working.

Verb: none

No template in `plans/qwen/verbs/index.json` fits: `sweep` is a broom on the floor, `hand-over` needs two people,
`wear-face` / `wear-head` need something worn, `unlock-open` a key, `leap` a jump, `eat-drink` a mouth. A hammer stroke
has no template, so the goals carry it: the swing goes down and **comes back** (`moves: "hammer"` down then up), the
crate takes the blow (`moves: "crate"` down) and stands still between blows (`still: "crate"`), the tool rests during
the break (`still: "hammer"`), and the worker's reaction is measured too (`moves: "worker left hand"` up, two `looks`).

Skills: `animate-beats` (every beat below, the loop closing on itself), `hold-a-prop` (the right palm on the hammer's
handle all loop, the left palm on the crate's lid), `pose-a-person` (Idle, the bow, the reaches, the `looks`),
`read-from-the-seat` (the `big`, `sees`, `visible` goals), `fix-a-failing-goal` in every repair round.

## Objects

`plans/qwen/qplans/169-hataraku/objects.json` names one new object, **`crate`**: a square wooden packing crate, real
0.55 × 0.45 × 0.45 m = **0.29 × 0.24 × 0.24 u at real size beside the worker** (scale 1, no `scaleWhy` needed: it is
already big — a real packing crate a grown man can lift). It is not in
`src/effects/pieces/objects/library.json`, and it is the thing the meaning rests on: the layout places it with
`"object": "crate"` (until the object task has made it, the layout stands in as its `"box": [0.29, 0.24, 0.24]`). Its
bottom sits on its origin, so on the bench its origin is at y 0.24 and its lid's top at y 0.48.

The **hammer is not an object**: it is a small hand tool and the props kit already has one purpose-built
(`hammer(u)` in `src/effects/pieces/kit-things.js`: origin at the grip on the handle, handle along +y, the head across
x at the top, the striking face at −x), so the layout draws it with `"make": "return K.hammer(u)"`. At real size a
claw hammer shows only 3% of the kanji from the seat (`plan_check` measured it), so a `big` goal on it could never pass
honestly; the crate is the thing that shows (25%), and the hammer is the instrument. The **bench** is a plain box, the
place the action happens on.

## The people and the things (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the workman | `worker` at `ADULT` height: `actor('worker', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x **0.82**, z **−0.02**, turned **−75°** (`a.group.rotation.y = -75 * D`: he stands beside the bench facing left, toward the crate, and a little toward the learner) |
| the bench | `bench` (`bench.name = 'bench'`), one box 0.36 × 0.24 × 0.26, wood #8a5a30 | x 0.38 … 0.74, y 0 … 0.24, z −0.07 … 0.19 |
| the crate | `crate` — the object above, in a `THREE.Group` named `'crate'`, its origin at its **bottom** | origin (0.56, **0.24**, 0.06); it jumps 0.008 u down at every blow and back |
| the hammer | `hammer` — `K.hammer(u)`, in a `THREE.Group` named `'hammer'`, its origin at the grip on the handle | the grip's path in the keys below |

- Measured on the real model (`plan_check`): a `worker` at `ADULT` is **0.93 u** tall, hips 0.27, chest 0.44,
  **shoulders 0.53**, head bone 0.62, top 0.93, and its **arm is 0.27 u** — a hand reaches up to about 0.8. Every reach
  below is measured from that shoulder at x 0.82: `plan_check` gives 0.27, 0.24, 0.16 and 0.24 u against the 0.27 u
  arm, so **do not move the worker or the crate without re-running `plan_check`** (0.27 is the whole arm).
- He stands **beside** the bench, not behind it, so the bench never covers him: `plan_check` measures him **94% visible**
  all loop and the crate **91%** of it unhidden.
- Everything stays right of the kanji (x 0.38 … 0.96) inside the ~1 u of room beside the word, and `visible: "kanji"`
  measures 100% — the word itself stays readable.

## Timing (loop 8 s; nothing moves while the strokes draw: `const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v`)

The workman calls `who.pose('Idle', t)` first every frame, then `who.alive(v, { loop: 8, look: <point>, lookK: <k> })`
right after it (breath, weight shift, glances), so nobody is ever frozen (`plan_check`: no frozen interval).

| Beat | Seconds | What happens |
|---|---|---|
| rest | 0.0–0.9 | `Idle`, bent over the crate (`bow` 0.25), the hammer's grip at (0.73, 0.63, 0.10) with the head over the lid, the left palm on the crate, his face on it. |
| **three blows** | 1.0–2.62 | the swing, each stroke up and back down: top (0.74, 0.74, 0.12) at **1.0, 1.62, 2.24**, blow (0.73, 0.63, 0.10) at **1.32, 1.94, 2.50**. At every blow the crate drops 0.008 u (down at the blow's second, back 0.12 s later) and a small dust puff pops at the lid. |
| **payoff: the break** | 2.7–4.8 | the bow eases out over 2.6–3.0 and he stands up straight; the hammer rests over the lid (0.73, 0.63, 0.10) from 2.7 to 4.8; his left hand leaves the crate and goes to his brow (0.84, 0.62, −0.02) 3.2–4.4, and his face turns to the crate 3.0–4.6. He nods once (`nod`) at 3.8. |
| back to work | 4.9–7.2 | the bow comes back in 4.9–5.3; two more strokes: top (0.74, 0.74, 0.12) at **5.2, 5.9, 6.6**, blow at **5.5, 6.2** (the crate jumps again); at 6.6 he lifts and eases down to the rest grip (0.73, 0.63, 0.10) by 7.2. |
| rest again | 7.2–8.0 | `Idle` in exactly the pose of 0.0 — bent, the hammer over the lid, the left palm on the crate — so the loop ends where it started. |

- **Reaches** (world points in u; each eases in over the layout's `ramp` 0.4 s and out after its window, so every hand
  goal below starts 0.4 s after its reach starts):
  - right hand: `[0, 8]` to **(0.73, 0.63, 0.10)** — it never leaves that point: the hammer hangs from it, and the
    swing is the hammer's own keyed path plus the wrist (`a.grip` / the group's turn), never the hand crossing the scene.
  - left hand: `[0, 3.0]` to **(0.66, 0.53, 0.12)** (the palm on the crate's lid), then `[3.2, 4.4]` to
    **(0.84, 0.62, −0.02)** (the brow), then `[4.9, 8]` back to **(0.66, 0.53, 0.12)**.
- **The hammer's keys** `[t, x, y, z, turn, pitch]` (its origin is the grip on the handle; the builder sets the group's
  position from these and turns it about the wrist, `pitch` in degrees about its own x):
  `0: (0.73, 0.63, 0.10, −40, 35)`, `1.0: (0.74, 0.74, 0.12, −40, 10)`, `1.32: (0.73, 0.63, 0.10, −40, 55)`,
  `1.62: (0.74, 0.74, 0.12, −40, 10)`, `1.94: (0.73, 0.63, 0.10, −40, 55)`, `2.24: (0.74, 0.74, 0.12, −40, 10)`,
  `2.50: (0.73, 0.63, 0.10, −40, 55)`, `2.7 … 4.8: (0.73, 0.63, 0.10, −40, 45)`,
  `5.2: (0.74, 0.74, 0.12, −40, 10)`, `5.5: (0.73, 0.63, 0.10, −40, 55)`, `5.9: (0.74, 0.74, 0.12, −40, 10)`,
  `6.2: (0.73, 0.63, 0.10, −40, 55)`, `6.6: (0.74, 0.74, 0.12, −40, 10)`, `7.2 … 8: (0.73, 0.63, 0.10, −40, 35)`.
- **The crate's keys** `[t, x, y, z]` (its origin, its bottom; it only ever jumps): `0: (0.56, 0.24, 0.06)`, then at
  each blow **1.32, 1.94, 2.50, 5.50, 6.20**: 0.02 s before the blow it is at 0.24, at the blow it is at **0.232**, and
  0.12 s after it is back at 0.24; `8: (0.56, 0.24, 0.06)`.
- **Bows**: `a.bow(0.25 * inOut(v, who, 0, 3.0, 0))` and `a.bow(0.25 * inOut(v, who, 4.9, 7.8, 0))` — bent over the work
  while he hammers, straight for the break. (The blockout's `bows` ease in and out over `ramp` inside each window; the
  same numbers.)
- **Looks** (`a.alive`'s `look`, easing in and out over 0.4 s): the crate `[0.1, 2.5]`, then the crate `[3.0, 4.6]`,
  then the crate `[5.0, 7.4]` — his face is on the work the whole time (`plan_check`: 21° and 3° off, both under 30°).

## Code notes

- File: `src/effects/vignettes/q-work.js`, the stub replaced; `export const SCENES = { 'q-work': myScene }` with
  `function myScene(ctx, spec, stage)`. Start the file with a one-line comment per beat.
- Catalog: the line `'q-work': VM(...)` in `src/effects/vcat-qw.js` — the builder writes the real description, the model
  `['worker']` and the cost so the cost check passes (the worker 6 dc, the crate object up to its `budget` 3, the bench
  1, the hammer 2, the dust 1).
- Imports: `* as THREE from 'three'`; `acts, inOut, between, bump` from `./timeline.js`; `actor` from `./model-kit.js`;
  `ADULT, pop` from `./q-common.js`; `hammer, burst` from `../pieces/kit-things.js`;
  `import { OBJECTS } from '../pieces/objects/index.js'`. No new helpers.
- Once at setup:

```js
const crateG = new THREE.Group(); crateG.name = 'crate';
crateG.add(OBJECTS['crate'](u)); crateG.position.set(0.56 * u, 0.24 * u, 0.06 * u); group.add(crateG);
const hamG = new THREE.Group(); hamG.name = 'hammer';
const ham = hammer(u); hamG.add(ham); group.add(hamG);
```

  Every frame, from `v` only: `crateG.position.y` from the crate's keys above (a jump at each blow: down over the blow's
  0.02 s, back over 0.12 s — `bump(v, blow, 0.14)` scaled by 0.008 * u is the same curve), and `hamG.position` from the
  hammer's keys, `hamG.rotation` set so the handle points from the grip toward the lid (`ham` is built along +y from its
  grip, so turn it about x by the pitch and about y by the turn in the table; ease each leg with `inOut` / `smooth`,
  never a hard switch).
- Holds (skill `hold-a-prop`), each with its own `k` from `inOut(v, ...)`:
  - right hand on the hammer's handle, whole loop (`k` 1 everywhere): `worker.grip('R', hamG.position.clone(),
    new THREE.Vector3(-0.86, 0.2, 0.46).normalize(), 0.012 * u, 1)` — `toward` points from his hand to the crate, so
    the palm faces the handle from his side; then `worker.hold(ham, 'R', group, 0.012 * u)` would move the tool with the
    hand, which this scene does **not** want (the hammer has its own keyed path): set `hamG.position` from the keys and
    turn it every frame instead, and let the `grip` only pose the arm and the wrist.
  - left palm on the crate's lid while he works (`k` 1 on `[0, 3.0]` and `[4.9, 8]`, 0 across the break): the same
    `grip` on `crateG` with the lid's top as the centre — `crateG.position.clone().add(new THREE.Vector3(0, 0.24 * u, 0))`,
    `toward` (−0.3, 0.9, 0.3).normalize(), r `0.03 * u` (the lid's half thickness) — or simply `worker.handTo('L',
    new THREE.Vector3(0.66 * u, 0.53 * u, 0.12 * u), k)`; the goals measure the skin against the lid, so keep the palm
    on the lid, never inside it.
- The dust puff at each blow: `const dust = burst(u, { s: 0.04, color: 0xd8c9a8 }); dust.name = 'dust';` (`burst` in
  kit-things already marks itself `userData.flies`, so nothing to set) shown with
  `pop(dust, bump(v, blow, 0.3), 0.62 * u, 0.52 * u, 0.10 * u)` at each of the five blows — 0.04 u is a speck's width,
  it is in the air on purpose, and it is never over his eyes.
- Everything is a pure function of `t`; the last key equals the first, the bow is out at both ends of the loop, the
  crate is back on the bench by 6.32 and the dust is gone by 6.5, so at the wrap (8 s) the scene is exactly what it was
  at 0 s (`plan_check`: no snaps, the loop ends where it starts).

## Goals and checks

- Layout and goals: `plans/qwen/qplans/169-hataraku/layout.json`, `plans/qwen/qplans/169-hataraku/goals.json`
  (`node scripts/plan-check.mjs w1451150 plans/qwen/qplans/169-hataraku/layout.json --goals
  plans/qwen/qplans/169-hataraku/goals.json`; its last run: **Goals the layout can check: 22 of 22 PASS**, the two
  picture questions BUILD until the scene exists, every reach OK, no snap, no fault).
- Two numbers the measured layout settled, so the builder does not "fix" them back:
  - **the right hand never leaves (0.73, 0.63, 0.10)** all loop: that point is 0.27 u from his shoulder and his arm is
    0.27 u — the whole arm. Any reach further left or higher (a bigger swing, the hammer set down on the bench) is TOO
    FAR and the fist ends up inside the crate; the swing belongs to the hammer's own keys and the wrist.
  - **the crate stays where it is** (its origin at (0.56, 0.24, 0.06), only the 0.008 u jump at each blow): it is the
    `big` (25%) and `sees` (91%) thing, and moving it right covers the worker, moving it left reaches past his arm.
- **The head does not rise measurably when he straightens up**: `a.bow` turns the Abdomen, Torso and Head, so the
  measured head point moves sideways (0.04 u) and not up (`plan_check` measured "up 0, right 0.04"). The plan therefore
  measures the break with what does move: the left hand up to the brow (`moves: "worker left hand"` up), the hammer at
  rest (`still: "hammer"` over 3.0–4.6) and his face on the crate (`looks`). Do not add a head-height goal for it.
- **The first probe is a strip** (`t: [1.0, 1.45, 2.15]`): one still picture of a man at a bench with a small hammer
  reads unclear to a model that sees only the picture; across the three frames the hammer is up, down on the crate and
  up again. The second is the payoff strip (`t: [0.5, 2.9, 4.2]`): working, the last blow, and him standing up to wipe
  his brow.
- After building: `node scripts/motion.mjs w1451150 --goals plans/qwen/qplans/169-hataraku/goals.json` (no snaps; the
  beat timeline against the table above), then one full
  `node scripts/inspect.mjs w1451150 --goals plans/qwen/qplans/169-hataraku/goals.json --loop 8 --times 0.5,1.32,2.5,3.8,6.2
  --out plans/qwen/renders/169-hataraku`, then `node scripts/orbit.mjs w1451150 --times 1.32,3.8 --out
  plans/qwen/renders/169-hataraku.jpg`, and `node scripts/check-piece-costs.mjs vignette "^q-work$"`.
- Ask of every view: would a child see a man working — hammering a box shut, then stopping to wipe his brow? If the
  crate ever looks like it is just standing beside him, the blows are too soft: make the crate's jump and the dust
  bigger, and keep the hammer's top of the swing at 0.74, 0.74 so the stroke reads from the seat.

## Commit

`働く: a workman hammers a crate shut, then stops to wipe his brow (plan 169)`, then the report as the README says.