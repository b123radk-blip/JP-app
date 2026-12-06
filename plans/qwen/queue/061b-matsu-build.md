> **Build from Qwen's own plan** (planning task 061-plan-matsu.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 061: 待つ "to wait" (card w1410590), scene `q-wait`

Card: w1410590
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a schoolkid is waiting for the bus, and the bus is late. He stands at the bus stop —
a pole with a blue sign carrying a white bus — on the pavement beside a strip of road, and he *waits*: he turns and
looks up the road with his hand at his brow, looks again, then shrugs with both hands out ("still not here"), and at
the very end he turns fast and lifts his hand: **there it comes.** Nothing arrives, nothing leaves, and he never walks
away from the stop — the waiting itself is the whole story, which is what 待つ means.

It is a different story from the kanji 待's card (`q-wait-friend`, card 5f85: a girl by a station clock, checking her
watch, a friend walking in, a heart). Here there is no clock, no watch, no second person and no walking in: the road,
the bus-stop sign and one boy's own body language.

Skills: pose-a-person, animate-beats, read-from-the-seat (no `Verb:` — no verb template covers waiting; there is no
held prop, so no hand holds anything and no `touches` goal).

## Code

- The scene is `q-wait`: replace the stub `src/effects/vignettes/q-wait.js` (it already exports `SCENES` and is already
  registered in `qwen-batch.js`; the card `content/cards/w1410590.json` already points at `{ "type": "q-wait" }`). Start
  the file with a comment describing the scene beat by beat. The rest of the card's recipe (`ivory`, `draw`,
  `sky:dusk`) stays, and the recipe's motion stays `none` — the scene does not move `stage.glyph` at all.
- Its catalog line is `'q-wait': VM(...)` in `src/effects/vcat-qw.js` (line 20 is the stub). Keep the description and
  the model `['guy2']`; set the cost to what is really built (guy2's `pdc()`, the sign 4 dc, the road 2 dc) so
  `node scripts/check-piece-costs.mjs vignette "^q-wait$"` says `0 cost mismatches`.
- The numbers below are the checked layout `plans/qwen/qplans/061-matsu/layout.json` (run with
  `node scripts/plan-check.mjs w1410590 plans/qwen/qplans/061-matsu/layout.json --goals plans/qwen/qplans/061-matsu/goals.json
  --times 1.6,4.0,5.4,6.9`): **17 of 17 goals PASS, no TOO FAR reach, no snap, no fault at any moment.** The goals are
  `plans/qwen/qplans/061-matsu/goals.json`; they are the last word on when each beat happens.
- `src/effects/vignettes/q-common.js` gives `TEEN` (0.75); build the boy with `actor('guy2', TEEN * u)` from
  `model-kit.js` (the plan's numbers are for the actor at that height).

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the boy who waits | `guy2`: `actor('guy2', TEEN * u)` (measured 0.78 tall; hips 0.23, chest 0.38, shoulders 0.46, top 0.78; **arm 0.23, so his hand reaches up to about y 0.69 and no further out than 0.23 from the shoulder**) | feet at `(0.72, 0, -0.02)`, standing on the pavement behind the road; he never walks: his hips stay within 0.12u of that spot for the whole loop |
| the bus-stop sign | one group named `sign`: `post` (a grey #6a7280 pole, `G.cyl` r 0.018, 0.74 tall, its bottom on the ground) + `sign` (the board: `G.box` 0.28 × 0.28 × 0.04, blue #2f6fd0, its middle at y 0.87, so it spans y 0.73 to 1.01) + `busMark` (white #f2f4f8: a body `G.box` 0.21 × 0.095 × 0.012 at y 0.875, and two wheel discs `G.cyl` r 0.026, 0.012 thick, rotated `Math.PI / 2` about x, at x ±0.058, y 0.818) + `busGlass` (dark #1b2430: four window boxes 0.04 × 0.034 × 0.012 at x −0.068, −0.023, 0.023, 0.068, y 0.898) | the group's origin at `(0.38, 0, 0.0)`; the board faces the learner (+z), its front face at z 0.02, the white mark on it from z 0.020 to 0.032 and the dark windows from 0.032 to 0.044 — **keep every decoration in front of the board's front face, never inside it** (the layout's first try had the windows sunk 0.04u into the white body and the fault scan caught it). Seen from the seat the sign is 39% as big as the kanji and the white bus mark 6%. |
| the road | one group named `road`: `road` (a flat slab `G.box` 0.82 × 0.025 × 0.30, mid grey #59616b, its bottom on the ground) + `roadLine` (three white #f2f4f8 dashes 0.09 × 0.008 × 0.035 on its top face, at x −0.29, 0, +0.29 from the group's middle) | the group's origin at `(0.71, 0, 0.25)`: the strip runs left to right in front of the boy, between him and the learner (z 0.10 to 0.40). It is only 0.025 tall: it must never cover his feet or the sign's foot. |

Nothing else: no vehicle, no second person, no clock, no label. (A bus that arrives cannot come back before the loop
ends, and a bus that drives off again looks as if it reversed; the wait is the story.)

## Timing (loop 8 s; nothing moves while the strokes draw)

One boy, four beats, every one of them back where it started by t = 8. Body turn: 0° faces the learner, **+° turns
him toward +x, down the road away from the word** (the road runs left to right, so +x is the open end).

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.9 | `Idle`: he stands at the kerb beside the sign, facing the learner, hands at his sides | the start pose |
| 0.9 – 1.4 | **the first look up the road**: the body turns 0° → 38°, the head tips up a little, his **left** hand rises to his brow | body 38°, hand at (0.79, 0.62, 0.0) |
| 1.4 – 2.0 | he holds the look, scanning | unchanged |
| 2.0 – 2.6 | the hand comes down, the body turns back to 0° | the start pose |
| 2.6 – 3.2 | standing still and restless: a slow weight shift from side to side (torso roll ±0.04) | the start pose |
| 3.2 – 3.8 | **the second look**: the body turns to 44°, the head a little further; both hands stay at his sides | body 44° |
| 3.8 – 4.3 | he holds it, then turns back | body 0° by 4.8 |
| 4.7 – 5.2 | **the shrug**: both hands go out and up to chest height, elbows out, the body tips back a touch and the head tilts | right hand (0.55, 0.52, 0.10), left hand (0.89, 0.52, 0.10) |
| 5.2 – 5.8 | he holds the shrug ("still not here"), hands back down by 5.8 | the start pose |
| 6.2 – 6.7 | **the bus is coming**: the body turns fast to 50° and his left hand lifts out and up beside his shoulder | body 50°, hand at (0.80, 0.54, 0.06) |
| 6.7 – 6.9 | he holds it with two small up and down bobs of that hand (0.02u each, smooth) | — |
| 6.9 – 7.4 | the hand comes down, the body turns back to 0° | the start pose |
| 7.4 – 8.0 | `Idle`: exactly the pose of t = 0, so the loop closes | the start pose |

The two looks and the shrug are the waiting; the last turn is the payoff. Nothing else moves: the sign and the road
are still the whole time.

## The kit calls (the same seconds and points as the checked layout)

```js
const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
const boy = actor('guy2', TEEN * u); boy.group.position.copy(P(0.72, 0, -0.02));   // once
// every frame, after acts():
const look1 = inOut(v, 0.9, 0.5, 2.0, 2.6), look2 = inOut(v, 3.2, 0.6, 4.3, 4.8);
const shrug = inOut(v, 4.7, 0.5, 5.3, 5.8), lift = inOut(v, 6.3, 0.4, 6.7, 7.4);
boy.pose('Idle', t);                                     // ALWAYS first
boy.group.rotation.y = (38 * look1 + 44 * look2 + 50 * lift) * D;   // D = Math.PI / 180
boy.turn('Torso', -0.06 * shrug, 0, 0.04 * Math.sin(v * Math.PI / 2));   // the tip back of the shrug + the weight shift (0 at v 0 and 8)
boy.turn('Head', -0.08 * look1 - 0.05 * look2 + 0.10 * shrug, 0.25 * look1 + 0.20 * look2, 0);
boy.handTo('L', P(0.79, 0.62, 0.0), look1);              // the hand at his brow, looking up the road
boy.handTo('R', P(0.55, 0.52, 0.10), shrug);             // the shrug: both hands out and up
boy.handTo('L', P(0.89, 0.52, 0.10), shrug);
boy.handTo('L', P(0.80, 0.54, 0.06), lift);              // …and the hand up at the end (its window comes after the shrug's)
```

- `handTo(side, worldPoint, k)`: the points above are the layout's reach targets, each measured within the arm
  (0.20u, 0.22u, 0.22u, 0.23u from the shoulder against an arm of 0.23u). Do not raise the brow point above y 0.62:
  his hand cannot go past about y 0.69 and the layout's goals are measured at these points.
- **A head turn toward +x is a positive ay** (measured with `kit_try`: body at +38°, `a.turn('Head', 0, 0.3)` brings
  the head's total turn to 58°, i.e. further toward +x; `a.turn('Head', 0, -0.35)` brings it to 18°, back toward the
  learner). `+ax` tips the head forward, so looking up is `-0.08`.
- Do **not** use `a.shadeEyes` here: measured on guy2 it puts the hand at (0.80, 0.77, −0.03), on top of his head, and
  its own head turn fights the body's.
- Do **not** try a foot tap: measured with `kit_try`, `a.turn('FootR', 0.3)` turns the foot bone 12° but moves the
  foot 0u (it pivots about its own middle, so the toe would sink). The weight shift (the torso roll above) is the
  restless-waiting tell instead.
- The hand bobs of 6.7 to 6.9 are added on top of `lift`'s hold: `+ 0.02 * Math.sin((v - 6.7) * 9)` on the y of the
  lift point, only while `lift` is at 1 (keep it under 0.025u so the `still`-style goals and the snap check stay clean).
- Imports: `THREE`, `acts`, `timeline`'s `inOut`, `actor` from `./model-kit.js`, `TEEN` from `./q-common.js`,
  `solidProp` from `../pieces/kit-rig.js`, `G` from `../pieces/shape-kit.js`. No new helpers.

## Goals and checks

- The goals file is `plans/qwen/qplans/061-matsu/goals.json` (13 goals). While building, after every change run
  `check_goals` with card w1410590, goals `plans/qwen/qplans/061-matsu/goals.json`, loop 8.
- What they pin down: the sign shows big (39% of the kanji, needs 12) and its white bus mark shows (6%, needs 5);
  the boy (97%) and the kanji (100%) are in the learner's picture; each of the three body turns turns at least 25°
  inside its window; each hand lift moves up at least 0.06u inside its window; his hips stay within 0.12u of the spot
  where he waits; nothing passes into him.
- The `moves` goals' windows are the hand's **travel** (the reach's start to +0.4 s), not its hold: a hand goal over
  the hold reads "0u, back where it started".
- Then the README's checks in order: `node --check src/effects/vignettes/q-wait.js`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-wait$"`, `node scripts/motion.mjs w1410590 --goals
  plans/qwen/qplans/061-matsu/goals.json`, and one full inspect
  (`node scripts/inspect.mjs w1410590 --goals plans/qwen/qplans/061-matsu/goals.json --loop 8 --times 0.5,1.6,4.0,5.4,6.8
  --out plans/qwen/renders/061-matsu`) plus the orbit render. Ask yourself: does a child see a boy at a bus stop who
  is waiting, and then see the bus coming?
- If a goal fails after four tries of the same kind, leave it and say so in the report.

## Commit

`待つ: a boy waits at the bus stop and the bus comes at last (plan 061)`, then the report as the README says.