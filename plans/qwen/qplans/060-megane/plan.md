# Plan 060: 眼鏡 "glasses; eyeglasses" (card w1577670), scene `q-glasses`

Card: w1577670
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** grandpa cannot see: the kanji wobbles and blurs in front of him. He bends to a little
table, picks up his glasses by one hinge, lifts them onto his face — the two rings right over his eyes, the arms back
to his ears — and the kanji goes sharp and still. The lenses glint. Then he takes them off and sets them back on the
table, and the wobble returns. The thing that carries the meaning is the glasses: two little rings on his face, big
enough to see, over his eyes.

**Verb:** wear-face (its goals are copied from `plans/qwen/verbs/wear-face.json`, shifted to these beats; the hand is
his right hand, which is on the −x side toward the table and the kanji: `SIDE = { R: -1 }`).
**Skills:** `wear-on-head-or-face` (spectacles, `onEyes` — read it first), `hold-a-prop` (the grip), `animate-beats`,
`pose-a-person`, `read-from-the-seat`.

## Code

- The scene is `q-glasses`: replace the stub `src/effects/vignettes/q-glasses.js` (it already exports `SCENES` and is
  already registered in `qwen-batch.js`). Start the file with a comment describing the scene beat by beat.
- Its catalog line is `'q-glasses': VM(...)` in `src/effects/vcat-qw.js`: keep the description and the models
  `['grandpa']`; set the cost to what is really built (the spectacles are 8 dc, the table one `solidProp`, grandpa's
  `pdc`) so `node scripts/check-piece-costs.mjs vignette "^q-glasses$"` says `0 cost mismatches`.
- The card `content/cards/w1577670.json` currently points at `"vignette": { "type": "q-glasses-qp" }`: set it to
  `{ "type": "q-glasses" }`. Leave the `-qp` file and every other file alone. The rest of the recipe (ivory material,
  draw, `sky:day`) stays; the recipe's motion stays `none` — the scene drives `stage.glyph` itself.
- The layout is checked with plan_check on the real models: `plans/qwen/qplans/060-megane/layout.json` (the glasses
  there are the real `spectacles(who('grandpa'))`, the table a real made shape). The goals are
  `plans/qwen/qplans/060-megane/goals.json`.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| grandpa | model `grandpa`: `actor('grandpa', ADULT * u)` (`ADULT` from `q-common.js`) | feet at (0.54, 0, 0.10), facing the learner (turn 0); he never walks. The kanji and the table are on his right (−x). |
| the little table | `table`, one `solidProp` of `G.box` pieces, top #9a6a3a, legs #7a4a2a | top slab 0.26 × 0.035 × 0.20 with its top face at y 0.335, four legs 0.03 × 0.30 × 0.03; origin at the bottom middle at (0.34, 0, 0.15) |
| the glasses | `spectacles(grandpa)`: the kit sizes them from his measured eyes; the group is already named `glasses`, parts `lensL lensR rims hingeL hingeR arms`; `size: 1`, rim #202020, pale pane at opacity 0.1 (the eyes must show through) | on the table top (origin y 0.355) until 1.9; carried by its right hinge (`hingeR`, on grandpa's right, the −x side); on his eyes 3.2 to 5.8 |

- **Never size or place the glasses by hand:** `const gl = spectacles(grandpa)`, and while worn every frame
  `grandpa.onEyes(gl, group, { out: 0.024 })` — after the pose and every head move, in the same frame.
- The hand holds them **by the right hinge, palm against it, never inside**: `grandpa.grip('R', hingeWorld, toward,
  0.012, k)` with `hingeWorld` = `gl.getObjectByName('hingeR').getWorldPosition(...)` live every frame and `toward`
  the unit vector from the fist to that point.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back before the loop ends)

| s | what happens |
|---|---|
| 0 to 1.0 | rest. Both idle; the kanji wobbles (`stage.glyph.rotation.z = 0.05 * amp * sin(2π v / 1.6)`); grandpa turns his head toward the wobbling kanji and squints at it: `grandpa.turn('Head', 0, -0.3 * k, 0)` with `k = inOut(v, 0.3, 0.3, 1.0, 0.4)` (−y turns toward his right, the kanji's side), back to 0 by 1.6. |
| 1.0 to 1.6 | he bends a little toward the table (`bow` 0.4, window 1.0 to 2.2) and his right hand reaches for the glasses on the table: the reach starts 1.2, the hand is on the hinge at 1.6. |
| 1.6 to 2.5 | the grip closes (`k` up 1.6 to 1.9) and he lifts the glasses off the table: the glasses go from (0.34, 0.355, 0.15) up to (0.45, 0.58, 0.18) by 2.5, smooth, the hand carrying them by the hinge. |
| 2.5 to 3.2 | he raises them to his face: the glasses go to (0.54, 0.79, 0.20) by 3.2 — over his eyes, facing the learner. |
| 3.2 to 3.7 | `onEyes` takes over (worn window 3.2 to 5.8, easing in over 0.4): the rings seat on his eyes, the arms back to his ears. His hand lets go (grip `k` down 3.3 to 3.7) and drops to his side. |
| 3.7 to 5.8 | **worn.** The kanji goes still: the wobble amplitude `amp = 1 - inOut(v, 3.2, 0.4, 5.8, 0.4)` is 0 from 3.6. His eyes show through the rings (seat goal). The lenses glint twice: the rim material flashes #ffffff during 4.5 to 4.65 and 5.0 to 5.15 (a pure function of v; no particles over the face — the `sees` window runs to 5.6). His left hand rests on his chest, pleased: `grandpa.handTo('L', grandpa.at('chest'), k)`, `k = inOut(v, 4.0, 0.4, 5.2, 0.4)`. His head stays still (the `still` goal). |
| 5.2 to 5.8 | his right hand reaches the right hinge again (reach starts 5.2, on it at 5.6; grip `k` up 5.5 to 5.8) and takes the glasses off: the worn window ends 5.8, easing out to the keyed face place by 6.2. |
| 6.2 to 6.9 | he lowers them back to the table: the glasses go from (0.54, 0.79, 0.20) down to (0.34, 0.355, 0.15) by 6.9, the hand carrying them; the grip lets go 6.6 to 7.0 and the hand eases back to his side. The wobble amplitude is 1 again from 6.2 (the world blurs as soon as the glasses leave his eyes). |
| 6.9 to 8.0 | rest: he shakes his head once, puzzled (`grandpa.shake(0.4 * k)`, `k = inOut(v, 7.0, 0.3, 7.5, 0.3)`), both idle; the glasses rest on the table, the kanji wobbles — the loop ends where it started (the sine's period 1.6 divides 8, so the phase matches at the wrap). |

The wobble envelope `amp` and the sine are pure functions of v; before the strokes finish (`pre`) the glyph keeps its
rest rotation.

## Kit calls (the same seconds and positions as the layout)

Imports: `THREE`; `acts, inOut, between` from `./timeline.js`; `actor` from `./model-kit.js`; `spectacles` from
`./kit-worn.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`; `ADULT` from
`./q-common.js`. No other helpers.

Every frame, in this order:

1. `const A = acts(ctx, t, loop)`, `pre = A.u < 0`, `v = pre ? -1 : A.v`; `const loop = 8`.
2. `grandpa.pose('Idle', t)`; `grandpa.group.position.set(B.maxX + 0.54 * u, floor, 0.10 * u)` (rotation stays 0).
3. `grandpa.bow(0.4 * inOut(v, 1.0, 0.4, 1.8, 0.4))`; the head turn toward the kanji (above); the puzzled shake
   (above).
4. The glasses' place by beat: on the table (0.34, 0.355, 0.15) before 1.9 and after 6.9; between 1.9 and 3.2 along
   the two keyed legs (table → (0.45, 0.58, 0.18) by 2.5 → (0.54, 0.79, 0.20) by 3.2, smoothstep each leg); while
   worn (3.2 to 5.8) `grandpa.onEyes(gl, group, { out: 0.024 })`; 5.8 to 6.2 blend from the worn place back to the
   keyed face place with `f = 1 - between(v, 5.8, 0.4)`; 6.2 to 6.9 smoothstep down to the table. The glasses keep
   turn 0 (facing the learner) the whole way; `onEyes` turns them with his head while worn.
5. The grip: `const k = Math.max(inOut(v, 1.6, 0.3, 3.3, 0.4), inOut(v, 5.5, 0.3, 6.6, 0.4))`; while `k > 0`, after
   the glasses are placed: `const hinge = gl.getObjectByName('hingeR').getWorldPosition(w1)`,
   `grandpa.grip('R', hinge, w2.copy(hinge).sub(grandpa.fist('R')).normalize(), 0.012, k)`. The hand never goes
   inside the glasses: the palm rests against the hinge.
6. The left hand on the chest while worn (above).
7. The wobble: `stage.glyph.rotation.z = pre ? 0 : 0.05 * (1 - inOut(v, 3.2, 0.4, 5.8, 0.4)) * Math.sin(2 * Math.PI * v / 1.6)`.
8. The glint: while 4.5 ≤ v ≤ 4.65 or 5.0 ≤ v ≤ 5.15, set the rim pieces' material colour to #ffffff, else #202020
   (keep one material instance for `rims`, `hingeL`, `hingeR`, `arms` so one colour change covers the frame).

## Goals and checks

- The goals are in `plans/qwen/qplans/060-megane/goals.json`: the five wear-face template goals (eyes show 60 while
  worn; a hand within 0.02 of the glasses while they go on; they come up ≥ 0.15; they stay still ≤ 0.03 while worn;
  they show ≥ 2% of the kanji), the glasses resting on the table at the start and the end, grandpa and the kanji in
  view, and nothing passing through grandpa.
- Build, then check in this order: `check_goals` (card w1577670, goals file, loop 8) after every change; `motion`
  (Snaps `none`, the beat timeline against the table above); `seat` with `sees: "grandpa eyes"` and
  `touches: "glasses:grandpa right hand"`; then one full `inspect` run and the orbit render.
- The `sees` goal is the one to protect: if the eyes show under 60, the rim is too thick or a pane too milky — never
  move the rings by hand; keep the pane opacity at 0.1 or less.

## Commit

`眼鏡: grandpa puts his glasses on and the wobbly kanji goes still (plan 060)`, then the report as the README says.