# Plan 060: 眼鏡 "glasses; eyeglasses" (card w1577670), scene `q-glasses`

Card: w1577670
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** grandpa cannot see: the kanji wobbles and blurs in front of him. He bends to a little
table, picks up his glasses by one hinge, lifts them in front of his face — and they settle onto his eyes, the two
rings right over his eyes, the arms back to his ears. The kanji goes sharp and still. The lenses glint. Then he takes
them off, sets them back on the table, and the wobble returns. The thing that carries the meaning is the glasses:
two little rings on his face.

Verb: wear-face
Skills: wear-on-head-or-face, hold-a-prop, animate-beats, pose-a-person, read-from-the-seat
(the goals are copied from `plans/qwen/verbs/wear-face.json`, shifted to these beats; the hand is
his right hand, on the −x side toward the table and the kanji: `SIDE = { R: -1 }`;
read the `wear-on-head-or-face` and `hold-a-prop` skills first)

## Code

- The scene is `q-glasses`: replace the stub `src/effects/vignettes/q-glasses.js` (it already exports `SCENES` and is
  already registered in `qwen-batch.js`). Start the file with a comment describing the scene beat by beat.
- Its catalog line is `'q-glasses': VM(...)` in `src/effects/vcat-qw.js`: keep the description and the models
  `['grandpa']`; set the cost to what is really built (the spectacles are 8 dc, the table one `solidProp`, grandpa's
  `pdc`) so `node scripts/check-piece-costs.mjs vignette "^q-glasses$"` says `0 cost mismatches`.
- The card `content/cards/w1577670.json` currently points at `"vignette": { "type": "q-glasses-qp" }`: set it to
  `{ "type": "q-glasses" }`. Leave the `-qp` file and every other file alone. The rest of the recipe (ivory material,
  draw, `sky:day`) stays; the recipe's motion stays `none` — the scene drives `stage.glyph` itself.
- The layout is checked with plan_check on the real models, and the numbers below are that checked layout:
  `plans/qwen/qplans/060-megane/layout.json` (the glasses there are the real `spectacles(who('grandpa'))`, the table
  a real made shape). The goals are `plans/qwen/qplans/060-megane/goals.json`.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| grandpa | model `grandpa`: `actor('grandpa', ADULT * u)` (`ADULT` from `q-common.js`; 0.93 tall, shoulders 0.47, eyes 0.78, arm 0.24 — his hand reaches up to about 0.71, never to his own eyes) | feet at (0.54, 0, 0.10), facing the learner (turn 0); he never walks. The kanji and the table are on his right (−x). |
| the little table | `table`, one `solidProp` of five `G.box` pieces, top #9a6a3a, legs #7a4a2a | top slab 0.24 × 0.035 × 0.18 with its top face at y 0.335, four legs 0.03 × 0.30 × 0.03 inset 0.085 / 0.055; origin at the bottom middle at (0.30, 0, 0.19). It stands 0.02 clear of grandpa's right side so his arm and shin never cross it. |
| the glasses | `spectacles(grandpa, { opacity: 0.05 })` at size 1: the kit sizes them from his measured eyes; the group is already named `glasses`, parts `lensL lensR rims hingeL hingeR arms` (size 1.1 was tried: the bigger rims and hinges cover the eyes — `sees` fell to 53%); dark rim #202020, very pale pane (opacity 0.05, so the eyes show 63%) | on the table top, origin at (0.30, 0.365, 0.19) — the rings rest on the top, 0.005 into it; carried by its right hinge (`hingeR`, 0.10 to grandpa's right of the middle, 0.01 up, 0.03 back); held at chest-front (0.54, 0.60, 0.22) while they go on; on his eyes 3.2 to 5.8 |

- **Never size or place the glasses by hand:** `const gl = spectacles(grandpa, { opacity: 0.05 })`, and while worn
  every frame `grandpa.onEyes(gl, group, { out: 0.024 })` — after the pose and every head move, in the same frame.
- **The hand never reaches his eyes** (the arm cannot): he holds them at chest-front (0.54, 0.60, 0.22) and `onEyes`
  eases them the last 0.18 up onto his face over 3.2 to 3.6.
- The hand holds them **by the right hinge, palm against it, never inside**: `grandpa.grip('R', hingeWorld, toward,
  0.012, k)` with `hingeWorld` = `gl.getObjectByName('hingeR').getWorldPosition(...)` live every frame and `toward`
  the unit vector from the fist to that point.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back before the loop ends)

| s | what happens |
|---|---|
| 0 to 1.0 | rest. Both idle; the kanji wobbles (`stage.glyph.rotation.z = 0.05 * amp * sin(2π v / 1.6)`); grandpa turns his head toward the wobbling kanji and squints at it: `grandpa.turn('Head', 0, -0.3 * k, 0)` with `k = inOut(v, 0.3, 0.3, 1.0, 0.4)` (−y turns toward his right, the kanji's side), back to 0 by 1.6. |
| 1.0 to 1.9 | he bends a little toward the table (`bow` 0.4, window 1.0 to 2.2) and his right hand rises to (0.40, 0.48, 0.10) (1.0 to 1.5, up beside the table's front edge — it never crosses the slab), then reaches down to the glasses on the table (1.5 to 1.9): the palm settles against the right hinge. |
| 1.9 to 3.2 | **the lift and carry.** The grip closes (1.8 to 2.1) and the glasses go from the table (0.30, 0.365, 0.19) up to (0.46, 0.55, 0.21) by 2.5 and on to (0.54, 0.60, 0.22) by 3.2 — smooth, the hand carrying them by the hinge, in front of his chest, below his eyes. |
| 3.2 to 3.7 | **they go on:** `onEyes` takes over (worn window 3.2 to 5.8, easing in over 0.4): the rings glide the last 0.18 up onto his eyes, the arms back to his ears. His hand lets go (grip `k` down 3.2 to 3.6) and drops to his side. |
| 3.7 to 5.8 | **worn.** The kanji goes still: the wobble amplitude `amp = 1 - inOut(v, 3.2, 0.4, 5.6, 0.4)` is 0 from 3.6. His eyes show through the rings (seat goal, 63%). The lenses glint twice: the frame material flashes #ffffff during 4.5 to 4.65 and 5.0 to 5.15 (a pure function of v; no particles over the face). His left hand rests on his chest, pleased: `grandpa.handTo('L', grandpa.at('chest'), k)`, `k = inOut(v, 4.0, 0.4, 5.2, 0.4)`. His head stays still (the `still` goal). |
| 5.2 to 6.2 | he reaches for them again: the hand rises to (0.40, 0.50, 0.10) (5.2 to 5.6), then to the right hinge (5.6 to 6.0); the grip closes 5.9 to 6.2. The worn window ends 5.8: `onEyes` eases them back down to the chest-front hold place by 5.8–6.2, where the hand holds them. |
| 6.2 to 6.9 | he lowers them back to the table: the glasses go from (0.54, 0.60, 0.22) down to (0.30, 0.365, 0.19) by 6.9, the hand carrying them (its reach runs to 6.9); the grip lets go 6.7 to 7.1. The wobble amplitude is 1 again from 6.0 (the world blurs as soon as the glasses leave his eyes). |
| 6.9 to 8.0 | the hand rises back and away to (0.44, 0.42, 0.03) (6.9 to 7.5, above the table, never through it) and down to his side; he shakes his head once, puzzled (`grandpa.shake(0.4 * k, v)`, `k = inOut(v, 7.2, 0.3, 7.7, 0.3)`), both idle; the glasses rest on the table, the kanji wobbles — the loop ends where it started (the sine's period 1.6 divides 8, so the phase matches at the wrap). |

The wobble envelope `amp` and the sine are pure functions of v; before the strokes finish (`pre`) the glyph keeps its
rest rotation.

## Kit calls (the same seconds and positions as the layout)

Imports: `THREE`; `acts, inOut` from `./timeline.js`; `between` from `./helpers.js`; `actor` from `./model-kit.js`; `spectacles` from
`./kit-worn.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`; `ADULT` from
`./q-common.js`. No other helpers.

Every frame, in this order:

1. `const A = acts(ctx, t, loop)`, `pre = A.u < 0`, `v = pre ? -1 : A.v`; `const loop = 8`.
2. `grandpa.pose('Idle', t)`; `grandpa.group.position.set(B.maxX + 0.54 * u, floor, 0.10 * u)` (rotation stays 0).
3. `grandpa.bow(0.4 * inOut(v, 1.0, 0.4, 1.8, 0.4))`; the head turn toward the kanji (above); the puzzled shake
   (above: `grandpa.shake(0.4 * inOut(v, 7.2, 0.3, 7.7, 0.3), v)` — shake takes the time to wave with).
4. The glasses' place by beat: on the table (0.30, 0.365, 0.19) before 1.9 and after 6.9; 1.9 to 2.5 smoothstep up
   to (0.46, 0.55, 0.21); 2.5 to 3.2 smoothstep on to (0.54, 0.60, 0.22), where they stay until 6.2; 6.2 to 6.9
   smoothstep down to the table. While worn (3.2 to 5.8) `grandpa.onEyes(gl, group, { out: 0.024 })` instead; 5.4 to
   5.8 blend from the worn place back to the hold place with `f = 1 - between(v, 5.4, 5.8)`. The glasses keep turn 0
   (facing the learner) the whole way; `onEyes` turns them with his head while worn.
5. The grip: `const k = Math.max(inOut(v, 1.8, 0.3, 3.2, 0.4), inOut(v, 5.9, 0.3, 6.7, 0.4))`; while `k > 0`, after
   the glasses are placed: `const hinge = gl.getObjectByName('hingeR').getWorldPosition(w1)`,
   `grandpa.grip('R', hinge, w2.copy(hinge).sub(grandpa.fist('R')).normalize(), 0.012, k)`. The hand never goes
   inside the glasses: the palm rests against the hinge.
6. The left hand on the chest while worn (above).
7. The wobble: `stage.glyph.rotation.z = pre ? 0 : 0.05 * (1 - inOut(v, 3.2, 0.4, 5.6, 0.4)) * Math.sin(2 * Math.PI * v / 1.6)`.
8. The glint: while 4.5 ≤ v ≤ 4.65 or 5.0 ≤ v ≤ 5.15, set the frame pieces' material colour to #ffffff, else
   #202020 (keep one material instance for `rims`, `hingeL`, `hingeR`, `arms` so one colour change covers the frame).

## Goals and checks

- The goals are in `plans/qwen/qplans/060-megane/goals.json`: the five wear-face template goals (eyes show 60 while
  worn, 3.8 to 5.0; a hand within 0.04 of the glasses while they go on, 2.0 to 3.4; they come up ≥ 0.15, 2.0 to
  3.2; they stay still ≤ 0.03 while worn, 3.8 to 5.0; they show ≥ 2% of the kanji, 3.8 to 4.75 — at t+5 a head sway
  turns them edge-on and they read 1%), the glasses resting on the table at the start (0 to 1.0) and the end (7.2
  to 8), grandpa and the kanji in view, and nothing passing through grandpa.
- **Why the hand goal's `within` is 0.04, not the template's 0.02:** plan-lint only accepts a carry reach aimed at the
  thing itself (`to: 'glasses'`), and blockout then puts the fist at the glasses' box centre — which the temples
  (0.15 back) pull ~0.07 behind the rims, so the proxy fist measures 0.033–0.036 from the frame. The built scene is
  the real thing: `grip` on the right hinge puts the palm against it (~0.01). The 0.04 window covers the proxy;
  four layout forms were tried (hinge aim ×2, box-centre aim, window shifts) before settling here.
- `big` keeps the template's `min: 2` against plan-lint's "try 5+": the kit's spectacles on an adult face read about
  2 to 3% of the kanji — that is what real eyeglasses reach; a bigger frame only covers the eyes more (size 1.1
  measured 53% sees).
- The `rests` goals measure the `lensL` ring piece, not the `glasses` group (the group is not one mesh), and their
  windows stop before 1.25 and before 7.2 while the hand is near the table: the support check then calls the glasses
  "held" by grandpa's outstretched arm and the goal cannot pass. That is why the hand's first rise starts at 1.0 and
  its way back runs to 7.5.
- Build, then check in this order: `check_goals` (card w1577670, goals file, loop 8) after every change; `motion`
  (Snaps `none`, the beat timeline against the table above); `seat` with `sees: "grandpa eyes"` and
  `touches: "glasses:grandpa right hand"`; then one full `inspect` run and the orbit render.
- The `sees` goal is the one to protect: if the eyes show under 60, do not enlarge the rims (size 1.1 measured 53%);
  keep the pane opacity at 0.05 or less and the rings clear of the eyes as the kit builds them.

## Faults that are wanted (explained, not fixed)

- `rims` and `hingeR` FLOATS ABOVE the table by 0.03–0.04 while the glasses rest on it: the glasses stand on their
  two rings, like real ones; the bridge and the hinges sit above the top by design.
- while carried (t+2.25, t+6.5) the lens pieces read FLOATS ABOVE the table / ground line: they are in the hand, but
  the layout's proxy fist sits at the group's box centre (0.036 off the frame — see the goals note), too far for the
  fault scanner to call it held; the built `grip` on the hinge holds them for real.
- `lensL`/`lensR` SUNK INTO their own panes (−0.04): `kit-worn.js` builds each lens as a ring with a flat pane disc
  of the same radius inside it — that is the kit's own geometry on every card, not a scene fault.

## Commit

`眼鏡: grandpa puts his glasses on and the wobbly kanji goes still (plan 060)`, then the report as the README says.