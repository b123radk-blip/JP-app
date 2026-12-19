> **Build from Qwen's own plan** (planning task 169-plan-hataraku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `crate` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['crate'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 169: 働く "to work; to labor" (card w1451150), scene `q-work`

> **Blind rerun (174-169b-hataraku-build-glimmer-mix-glimmer):** the same plan as 169b-hataraku-build, to measure the builder kit (tag "glimmer"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1451150
Wait: 169b-hataraku-build-obj-crate.md
Model: glimmer-mix
Reviewer: local
Inspect: --loop 8

The word 働く (はたらく), "to work; to labor", JLPT N5. A new card: today it has only an ivory material, a morning sky
and this stub scene. **Blind plan**: written from `plans/qwen/CHEATSHEET.md`, `plans/haiku/PLANNING.md`, the plan-a-card
skill, `docs/MODELS.md` and the numbers `plan_check` measures; no other card's story was read. The layout is checked on
the real model (`plans/qwen/qplans/169-hataraku/layout.json`): its last run is **22 of 22 PASS, no reach too far, no
snap, no fault**, so the numbers below are known to work. The builder writes the code
(`src/effects/vignettes/q-work.js`, the stub already registered and used by the card); the goals are
`plans/qwen/qplans/169-hataraku/goals.json`.

**The idea a child should get:** a workman in a hi-vis vest and a hard headpiece stands at a bench beside the word, bent
over a wooden crate on it, and **nails the crate's lid shut**: three hammer blows, each driving one nail flush into the
lid with a puff of wood dust (the crate stays nailed down and never jumps — a nailed crate does not bounce). Then he
**stops**: he sets the hammer down head-down on the bench, stands up straight, puts his free hand on his brow to wipe the
sweat with his face turned up and forward — and goes back to seating the nails with light taps. The thing the meaning
rests on is the **crate** he is building: it is big (0.29 u, it shows 25% of the kanji's size and 91% of it unhidden),
bright wood against the morning sky, and the hammer comes down on it six times.

## Ideas
1. A workman (`worker`, the model that comes with its own headgear and a hi-vis vest) at a bench right of the word nails
   a wooden crate shut: three hammer blows drive three nails flush into the lid with a dust puff at each (the crate stays
   nailed down, it never jumps), then he stops, sets the hammer on the bench, stands up straight and wipes his brow
   facing forward, and seats the nails with light taps. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A wall clock's hands spin one whole turn over a workbench with a crate and a hammer lying on it: the hours
   of labour pass while the tool stays where it was. Scores: instant 1, story 2, life 1, new 3, sense 2 = 9
3. A workman hauls crates: he carries one in, stacks it on the one below, walks back out and brings another, the stack
   growing course by course until he wipes his brow at the top. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12

**Pick: idea 1**

**Round 2, what the judge found and what changed.** The fresh judge scored idea 1 lower than its words because "the
crate jumping under each blow is cartoon exaggeration rather than a crate's real behaviour" — agreed, and fixed: the
crate is nailed down on the bench and **never moves** (`still` goal all loop); the visible result of each blow is now what
a real crate takes, the **nail head sinking flush into the lid** (0.006 u, measured by `moves: "nail1"`) plus the wood-dust
puff at the strike. The judge also scored idea 3 for "nothing reacts while he carries" — idea 3 stays unpicked for that
reason and because a growing stack cannot come back inside an 8 s loop (three crates in, three out, and the walker
leaves the picture half the time). Idea 1 is kept and made plainer at the same time, because the picture question on the
old blockout failed: the break now **sets the hammer down on the bench, stands him up straight with his face up and
forward** (the old break kept him bent looking at the crate, so pictures 1 and 3 looked the same), and the hammer is now
real size (0.19 u, see below) so the blow visibly lands **on the lid** instead of hovering over his head.

Idea 2 has nobody working: a clock turning over a bench says "time", and a child who has never seen the word gets a
clock, not labour — the lowest *instant* and *life* of the three. Idea 1 keeps one worker, one tool and one thing being
made: every blow has a visible result (the nail goes in, the dust flies), and the stop to wipe his brow is the story's
turn. Its *new* score is only 2 because hammering is the plainest picture of work there is — that is the point of the
card, so the score does not decide it.

Payoff: 2.5: the last blow lands. 0.2 s later (2.7) he stops: the bow eases out by 3.0 and he stands up straight, the
hammer goes down to the bench by 3.7 and his left hand goes up to his brow 3.3–3.7. Upright, hammer set down, hand on
brow, face up and forward — the whole break — stays on screen from 3.7 to 4.9, 1.2 s, well over the 0.4 s the rule needs.
The break after the work is what says he has been *working*, not swinging a tool.

Child test, one sentence: the child sees a man in a vest hammering nails into a wooden box, then standing up to wipe his
sweat with the hammer set down — that is working.

Verb: none

No template in `plans/qwen/verbs/index.json` fits: `sweep` is a broom on the floor, `hand-over` needs two people,
`wear-face` / `wear-head` need something worn, `unlock-open` a key, `leap` a jump, `eat-drink` a mouth. A hammer stroke
has no template, so the goals carry it: the swing goes down and **comes back** (`moves: "hammer"` down then up), the nail
takes the blow (`moves: "nail1"` down) while the crate stands still (`still: "crate"`), the tool rests set down during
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

The **nails are not objects**: three tiny hand hardware (0.024 u heads) on the lid, laid out in the layout as
`make` solidProp boxes named `nail1` … `nail3` (head box 0.024 × 0.006 × 0.024 over a 0.014 u stub; the stub dips 0.005–0.011 u
into the lid in both states, inside the 0.02 u "touches" tolerance, so no SUNK INTO fault). The **hammer is not an
object** either: it is a small hand tool and the props kit has one purpose-built (`hammer(u)` in
`src/effects/pieces/kit-things.js`: origin at the grip on the handle, handle along +y, the head across x at the top).
**At real size the kit hammer is 0.62 u long — as long as the worker's torso — and its head then hovers over his head
instead of the lid** (the old blockout proved it); the layout therefore scales it 0.3 (`hammer(0.3 * u)`), giving a
0.19 u claw hammer whose head lands on the lid at every blow. At real size a claw hammer shows only 3% of the kanji from
the seat (`plan_check` measured it), so a `big` goal on it could never pass honestly; the crate is the thing that shows
(25%), and the hammer is the instrument. The **bench** is a plain box, the place the action happens on.

## The people and the things (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the workman | `worker` at `ADULT` height: `actor('worker', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x **0.82**, z **−0.02**, turned **−75°** (`a.group.rotation.y = -75 * D`: he stands beside the bench facing left, toward the crate, and a little toward the learner) |
| the bench | `bench` (`bench.name = 'bench'`), one box 0.36 × 0.24 × 0.26, wood #8a5a30 | x 0.38 … 0.74, y 0 … 0.24, z −0.07 … 0.19 |
| the crate | `crate` — the object above, in a `THREE.Group` named `'crate'`, its origin at its **bottom** | origin (0.56, **0.24**, 0.06); **it never moves** (it is nailed down): no keys at all |
| the nails | `nail1`, `nail2`, `nail3` — `make` solidProp boxes, origin at the head's middle | (0.69, 0.492, 0.11), (0.66, 0.492, 0.11), (0.63, 0.492, 0.11); each sinks to 0.486 at its blow |
| the hammer | `hammer` — `hammer(0.3 * u)`, in a `THREE.Group` named `'hammer'`, its origin at the grip on the handle | the grip's path in the keys below |

- Measured on the real model (`plan_check`): a `worker` at `ADULT` is **0.93 u** tall, hips 0.27, chest 0.44,
  **shoulders 0.53**, head bone 0.62, top 0.93, and its **arm is 0.27 u** — a hand reaches up to about 0.8. Every reach
  below is measured from that shoulder at x 0.82: `plan_check` gives **0.25, 0.25, 0.25, 0.25, 0.17 and 0.25 u** against
  the 0.27 u arm, all OK — so **do not move the worker or the crate without re-running `plan_check`**.
- He stands **beside** the bench, not behind it, so the bench never covers him: `plan_check` measures him **99% visible**
  all loop and the crate **91%** of it unhidden.
- Everything stays right of the kanji (x 0.38 … 0.96) inside the ~1 u of room beside the word, and `visible: "kanji"`
  measures 100% — the word itself stays readable.

## Timing (loop 8 s; nothing moves while the strokes draw: `const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v`)

The workman calls `who.pose('Idle', t)` first every frame, then `who.alive(v, { loop: 8, look: <point>, lookK: <k> })`
right after it (breath, weight shift, glances), so nobody is ever frozen (`plan_check`: no frozen interval).

| Beat | Seconds | What happens |
|---|---|---|
| rest | 0.0–0.9 | `Idle`, bent over the crate (`bow` 0.25), the hammer's grip at (0.70, 0.64, 0.10) with the head hovering over the lid's front (pitch 45), the left palm on the lid's front edge, his face on it. |
| **three blows** | 1.0–2.62 | the swing, each stroke up and back down: top (0.71, 0.72, 0.10) at **1.0**, (0.71, 0.72, 0.10) at **1.62**, (0.68, 0.72, 0.10) at **2.24** (pitch 20); blow (0.70, 0.66, 0.10) at **1.32**, (0.67, 0.66, 0.10) at **1.94**, (0.64, 0.66, 0.10) at **2.50** (pitch 175, the head on the lid). At every blow its nail sinks to 0.486 over 0.1 s and a small dust puff pops at the lid. |
| **payoff: the break** | 2.7–4.7 | the bow eases out over 2.6–3.0 and he stands up straight; his right hand eases 2.9–3.3 down to the bench at (0.78, 0.42, 0.10) and **sets the hammer down head-down on the bench** (pitch 180, moving 2.9–3.7 together with the hand) — the hammer rests there 3.7–5.1; his left hand leaves the crate and goes up to his brow (0.84, 0.66, 0.00) 3.3–4.6; his face is **up and forward**, not on the crate. |
| back to work | 4.7–5.5 | the hand eases back 4.7–5.5 and the hammer lifts with it 5.1–5.5 to the ready grip; the bow comes back in 5.1–5.5. |
| **seat the nails** | 5.6–6.85 | three light taps over the nails: top (0.71, 0.72, 0.10) at **5.6**, (0.68, 0.72, 0.10) at **6.1**, (0.68, 0.72, 0.10) at **6.6** (pitch 20); tap (0.70, 0.66, 0.10) at **5.85**, (0.67, 0.66, 0.10) at **6.35**, (0.64, 0.66, 0.10) at **6.85** (pitch 170), a smaller dust puff each (the nails are already flush — he is seating them). |
| rest again | 7.3–8.0 | `Idle` in exactly the pose of 0.0 — bent, the hammer over the lid, the left palm on the crate — so the loop ends where it started. The nails ease back up 7.4–7.9 (0.006 u, too small to see). |

- **Reaches** (world points in u; each eases in over the layout's `ramp` 0.4 s and out after its window, so every hand
  goal below starts 0.4 s after its reach starts):
  - right hand: `[0, 2.9]` to **(0.70, 0.62, 0.08)** (the work point, 0.25 u from the shoulder), `[2.9, 4.7]` to
    **(0.78, 0.42, 0.10)** (the set-down point at the bench), `[4.7, 8]` back to **(0.70, 0.62, 0.08)**. The hand and
    the hammer travel together (the linter's `unheld` rule: the grip is on the hammer before it moves): the set-down
    2.9–3.7 (hand eases 2.9–3.3) and the lift 5.1–5.5 (hand eases 4.7–5.5).
  - left hand: `[0, 3.0]` to **(0.66, 0.50, 0.17)** (the palm on the lid's front edge, away from the strike line), then
    `[3.3, 4.6]` to **(0.84, 0.66, 0.00)** (the brow), then `[5.0, 8]` back to **(0.66, 0.50, 0.17)**.
- **The hammer's keys** `[t, x, y, z, turn, pitch]` (its origin is the grip on the handle; the builder sets the group's
  position from these and turns it about the wrist, `pitch` in degrees about its own x; the grip stays near the hand and
  the **pitch** is the swing: 20 head-up, 175 head-down on the lid, 45 ready, 180 set down):
  `0: (0.70, 0.64, 0.10, −40, 45)`, `1.0: (0.71, 0.72, 0.10, −40, 20)`, `1.32: (0.70, 0.66, 0.10, −40, 175)`,
  `1.62: (0.71, 0.72, 0.10, −40, 20)`, `1.94: (0.67, 0.66, 0.10, −40, 175)`, `2.24: (0.68, 0.72, 0.10, −40, 20)`,
  `2.50: (0.64, 0.66, 0.10, −40, 175)`, `2.7 … 2.9: (0.70, 0.64, 0.10, −40, 45)`, `3.7 … 5.1: (0.78, 0.42, 0.10, −40, 180)`,
  `5.5: (0.70, 0.64, 0.10, −40, 45)`, `5.6: (0.71, 0.72, 0.10, −40, 20)`, `5.85: (0.70, 0.66, 0.10, −40, 170)`,
  `6.1: (0.68, 0.72, 0.10, −40, 20)`, `6.35: (0.67, 0.66, 0.10, −40, 170)`, `6.6: (0.68, 0.72, 0.10, −40, 20)`,
  `6.85: (0.64, 0.66, 0.10, −40, 170)`, `7.3 … 8: (0.70, 0.64, 0.10, −40, 45)`.
- **The nails' keys** `[t, x, y, z]` (origin at the head's middle; each sinks 0.006 u at its blow and eases back at 7.4):
  `nail1` (0.69, ·, 0.11): 0.492 until 1.3, 0.486 by 1.4, back 0.492 by 7.9; `nail2` (0.66, ·, 0.11): 1.92 → 2.02;
  `nail3` (0.63, ·, 0.11): 2.48 → 2.58.
- **Bows**: `a.bow(0.25 * inOut(v, who, 0, 3.0, 0))` and `a.bow(0.25 * inOut(v, who, 5.1, 7.9, 0))` — bent over the work
  while he hammers, **straight for the break**. (The blockout's `bows` ease in and out over `ramp` inside each window;
  the same numbers. The bow-in starts only at 5.1, after the right hand is back at the work point, so the elbow pole
  never sweeps through the crate: `plan_check` measured the old overlap at t+5.25.)
- **Looks** (`a.alive`'s `look`, easing in and out over 0.4 s): the crate `[0.1, 2.5]`, then **nothing — face up and
  forward — through the break**, then the crate `[5.0, 7.0]` — his face is on the work while he works and up while he
  rests (`plan_check`: 21° and 19° off, both under 30°).

## Code notes

- File: `src/effects/vignettes/q-work.js`, the stub replaced; `export const SCENES = { 'q-work': myScene }` with
  `function myScene(ctx, spec, stage)`. Start the file with a one-line comment per beat.
- Catalog: the line `'q-work': VM(...)` in `src/effects/vcat-qw.js` — the builder writes the real description, the model
  `['worker']` and the cost so the cost check passes (the worker 6 dc, the crate object up to its `budget` 3, the bench
  1, the hammer 2, the nails 6, the dust 1).
- Imports: `* as THREE from 'three'`; `acts, inOut, between, bump` from `./timeline.js`; `actor` from `./model-kit.js`;
  `ADULT, pop` from `./q-common.js`; `hammer, burst` from `../pieces/kit-things.js`;
  `import { OBJECTS } from '../pieces/objects/index.js'`; `G, solidProp` from `../pieces/kit-rig.js` (for the nails).
  No new helpers.
- Once at setup:

```js
const crateG = new THREE.Group(); crateG.name = 'crate';
crateG.add(OBJECTS['crate'](u)); crateG.position.set(0.56 * u, 0.24 * u, 0.06 * u); group.add(crateG);
const hamG = new THREE.Group(); hamG.name = 'hammer';
const ham = hammer(0.3 * u); hamG.add(ham); group.add(hamG);
for (const [i, x] of [0.69, 0.66, 0.63].entries()) {
  const n = solidProp([[G.box(0.024 * u, 0.006 * u, 0.024 * u), 0xd0d8e4],
    [G.box(0.007 * u, 0.014 * u, 0.007 * u, 0, -0.010 * u), 0xd0d8e4]]);
  n.name = 'nail' + (i + 1); n.position.set(x * u, 0.492 * u, 0.11 * u); group.add(n);
}
```

  Every frame, from `v` only: `hamG.position` from the hammer's keys and `hamG.rotation` set so the handle points from
  the grip toward the lid (`ham` is built along +y from its grip, so turn it about x by the pitch and about y by the
  turn in the table; ease each leg with `inOut` / `smooth`, never a hard switch); each nail's `position.y` from its keys
  (0.492 → 0.486 over its blow's 0.1 s, back over 7.4–7.9). The crate group never moves.
- Holds (skill `hold-a-prop`), each with its own `k` from `inOut(v, ...)`:
  - right hand on the hammer's handle, whole loop (`k` 1 everywhere): `worker.grip('R', hamG.position.clone(),
    new THREE.Vector3(-0.86, 0.2, 0.46).normalize(), 0.012 * u, 1)` — `toward` points from his hand to the crate, so the
    palm faces the handle from his side; then `worker.hold(ham, 'R', group, 0.012 * u)` would move the tool with the
    hand, which this scene does **not** want (the hammer has its own keyed path): set `hamG.position` from the keys and
    turn it every frame instead, and let the `grip` only pose the arm and the wrist. During the break the hand is at the
    set-down point and the hammer rests head-down on the bench — still held, never released.
  - left palm on the crate's lid's front edge while he works (`k` 1 on `[0, 3.0]` and `[5.0, 8]`, 0 across the break):
    `worker.handTo('L', new THREE.Vector3(0.66 * u, 0.50 * u, 0.17 * u), k)`; the goals measure the skin against the lid,
    so keep the palm on the lid, never inside it. Across the break the left hand goes to the brow
    `(0.84, 0.66, 0.00) * u` with its own `k`.
- The dust puff at each blow: `const dust = burst(u, { s: 0.03, color: 0xd8c9a8 }); dust.name = 'dust';` (`burst` in
  kit-things already marks itself `userData.flies`, so nothing to set) shown with `pop(dust, bump(v, blow, 0.3),
  0.62 * u, 0.52 * u, 0.10 * u)` at the three blows and the three taps (taps `s: 0.02`) — a speck's width, in the air on
  purpose, and never over his eyes.
- Everything is a pure function of `t`; the last key equals the first, the bow is out at both ends of the loop, the nails
  are back up by 7.9 and the dust is gone by 7.2, so at the wrap (8 s) the scene is exactly what it was at 0 s
  (`plan_check`: no snaps, the loop ends where it starts).

## Goals and checks

- Layout and goals: `plans/qwen/qplans/169-hataraku/layout.json`, `plans/qwen/qplans/169-hataraku/goals.json`
  (`node scripts/plan-check.mjs w1451150 plans/qwen/qplans/169-hataraku/layout.json --goals
  plans/qwen/qplans/169-hataraku/goals.json`; its last run: **Goals the layout can check: 22 of 22 PASS**, the two
  picture questions BUILD until the scene exists, every reach OK (0.25 u against the 0.27 u arm), no snap, **no fault**).
- Three numbers the measured layout settled, so the builder does not "fix" them back:
  - **the right hand's work point (0.70, 0.62, 0.08) is 0.25 u from the shoulder and his arm is 0.27 u**: any reach
    further left or higher is TOO FAR. The swing belongs to the hammer's own keys and the wrist (the grip stays at the
    hand; the **pitch** 20 ↔ 175 is the stroke), never in the hand crossing the scene.
  - **the crate never moves**: it is nailed down on the bench. The result of a blow is the nail head sinking flush
    (0.006 u) and the dust puff — a jumping crate is cartoon, not a crate's real behaviour (the idea judge said so).
  - **the hammer is 0.3-scale**: `hammer(u)` at full size is 0.62 u long, its head hovers over the worker's head and the
    blow never touches the lid; at 0.3 the head lands on the lid at pitch 175.
- **The head does not rise measurably when he straightens up**: `a.bow` turns the Abdomen, Torso and Head, so the
  measured head point moves sideways (0.04 u) and not up (`plan_check` measured "up 0, right 0.04"). The plan therefore
  measures the break with what does move: the left hand up to the brow (`moves: "worker left hand"` up), the hammer set
  down and still (`still: "hammer"` over 3.8–4.6) and the upright, face-forward pose. Do not add a head-height goal
  for it.
- **The first probe is a strip** (`t: [1.0, 1.45, 2.15]`): one still picture of a man at a bench with a small hammer
  reads unclear to a model that sees only the picture; across the three frames the hammer is up, down on the crate and
  up again. The second is the payoff strip (`t: [0.5, 1.32, 4.0]`): bent over the crate with the hammer raised, the blow
  landing on the lid, and him **standing up straight with the hammer set down on the bench and his hand on his brow,
  face up and forward** — the old break (bent, looking at the crate) made pictures 1 and 3 look alike and the probe
  failed on it.
- After building: `node scripts/motion.mjs w1451150 --goals plans/qwen/qplans/169-hataraku/goals.json` (no snaps; the
  beat timeline against the table above), then one full
  `node scripts/inspect.mjs w1451150 --goals plans/qwen/qplans/169-hataraku/goals.json --loop 8 --times 0.5,1.32,2.5,3.8,6.2
  --out plans/qwen/renders/169-hataraku`, then `node scripts/orbit.mjs w1451150 --times 1.32,3.8 --out
  plans/qwen/renders/169-hataraku.jpg`, and `node scripts/check-piece-costs.mjs vignette "^q-work$"`.
- Ask of every view: would a child see a man working — nailing a box shut, then stopping to set the hammer down and wipe
  his brow? If the blow ever looks like it misses the lid, check the hammer is at 0.3 scale and the blow's pitch is 175;
  if the break ever looks like the work, check he is face-forward (no `look` at the crate between 3.0 and 5.0).

## Commit

`働く: a workman nails a crate shut, then stops to set the hammer down and wipe his brow (plan 169)`, then the report as
the README says.