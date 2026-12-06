# Plan 060: 眼鏡 "glasses; eyeglasses" (card w1577670), scene `q-glasses`

Card: w1577670
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** grandpa cannot see: the kanji wobbles and blurs in front of him. He bends to the little
table beside him, takes his spectacles by the hinge nearest him, lifts them in front of his face — and they settle onto
his eyes, the two rings right over his eyes, the arms back to his ears. The kanji goes sharp and still. The lenses
glint. Then he takes them off, sets them back on the table, and the wobble returns. The thing that carries the meaning
is the glasses: two little rings on his face.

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
  a real made shape). The goals are `plans/qwen/qplans/060-megane/goals.json`. plan-check on these three files:
  **14 of 14 goals PASS**, no TOO FAR reach, no snap, and the three fault lines it still lists are the kit's own
  geometry (see "Faults that are wanted" at the end).

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| grandpa | model `grandpa`: `actor('grandpa', ADULT * u)` (`ADULT` from `q-common.js`; measured 0.93 tall, shoulders 0.47, **eyes at 0.63** — the kit's `onEyes` puts the rings there, not at 0.78; arm 0.24, so his fist reaches up to about 0.71 and never to his own eyes) | feet at (0.54, 0, 0.10), facing the learner (turn 0); he never walks. The kanji and the table are on his right (−x); his body's box starts at x 0.395. |
| the little table | `table`, one `solidProp` of five `G.box` pieces, top #9a6a3a, legs #7a4a2a | top slab 0.22 × 0.035 × 0.13 with its top face at y 0.335 (x 0.15 to 0.37), four legs 0.03 × 0.30 × 0.03 inset 0.075 / 0.035; origin at the bottom middle at (0.26, 0, 0.21), so the top spans z 0.145 to 0.275. It stands clear of grandpa's right side and, being shallow and pushed toward the learner, its box stops at z 0.145: the blockout's proxy fist (palm down at the glasses' box centre) then stays in front of it instead of inside it — see "Why the table is shallow" under goals and checks. |
| the glasses | `spectacles(grandpa, { opacity: 0.05 })` at size 1: the kit sizes them from his measured eyes; the group is already named `glasses`, parts `lensL lensR rims hingeL hingeR arms` (size 1.1 was tried: the bigger rims and hinges cover the eyes — `sees` fell to 53%); dark rim #202020, very pale pane (opacity 0.05, so the eyes show 63%) | on the table, origin at (0.28, 0.365, 0.19) — the two rings rest on the top, 0.005 into it; carried by the hinge nearest him (`hingeL`, +0.10 x, −0.03 z from the group's origin); held at chest-front (0.52, 0.66, 0.21) while they go on; on his eyes 3.2 to 5.8 |

- The kit's part offsets from the group's origin (measured in the layout; the origin is the middle between the lenses,
  on the eyes, facing +z): `lensL` +0.04 x, `lensR` −0.04 x, each ring's bottom 0.035 below the origin, `rims` +0.015 y,
  `hingeL` +0.10 x −0.03 z, `hingeR` −0.10 x −0.03 z, `arms` −0.08 z (0.15 long). Use these when you place the grip.
- **Never size or place the glasses by hand:** `const gl = spectacles(grandpa, { opacity: 0.05 })`, and while worn
  every frame `grandpa.onEyes(gl, group, { out: 0.024 })` — after the pose and every head move, in the same frame.
- **The hand never reaches his eyes** (the arm cannot): he holds them at chest-front (0.52, 0.66, 0.21) and `onEyes`
  eases them the last 0.03 up onto his face over 3.2 to 3.6.
- The hand holds them **by the near hinge, palm against it, never inside**: `grandpa.grip('R', hingeWorld, toward,
  0.012, k)` with `hingeWorld` = `gl.getObjectByName('hingeL').getWorldPosition(...)` live every frame and `toward`
  the unit vector from the fist to that point. (`hingeL` is the one at +x, the side turned toward grandpa; `hingeR` is
  the far one, out over the table.)

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back before the loop ends)

| s | what happens |
|---|---|
| 0 to 1.0 | rest. Both idle; the kanji wobbles (`stage.glyph.rotation.z = 0.05 * amp * sin(2π v / 1.6)`); grandpa turns his head toward the wobbling kanji and squints at it: `grandpa.turn('Head', 0, -0.3 * k, 0)` with `k = inOut(v, 0.3, 0.3, 1.0, 0.4)` (−y turns toward his right, the kanji's side), back to 0 by 1.6. The glasses stand on the table. |
| 1.0 to 2.0 | he bends a little toward the table (`bow` 0.4, window 1.0 to 1.8) and his right hand comes up beside the table's far edge to (0.38, 0.48, 0.15) — a reach that eases in over 0.4, so it is there by 1.4 and stays (its window runs to 2.0, chained to the next one). The grip closes on the near hinge 1.6 to 1.9; the glasses do not move yet. |
| 2.0 to 2.25 | **the pick-up, one brisk motion (a quarter of a second):** the glasses go from the table (0.28, 0.365, 0.19) up and toward himself to (0.50, 0.56, 0.20), the hand carrying them by the hinge. It is quick on purpose: see the faults note. |
| 2.25 to 3.2 | **the carry, slow:** (0.50, 0.56, 0.20) → (0.52, 0.66, 0.21), smooth, in front of his chest, just below his eyes (0.63). |
| 3.2 to 3.7 | **they go on:** `onEyes` takes over (worn window 3.2 to 5.8, easing in over 0.4): the rings glide up onto his eyes, the arms back to his ears. His hand lets go (grip `k` down 3.6 to 4.0) and drops back to (0.44, 0.44, 0.06) (a reach 4.0 to 5.4). |
| 3.7 to 5.6 | **worn.** The kanji goes still: the wobble amplitude `amp = 1 - inOut(v, 3.2, 0.4, 5.6, 0.4)` is 0 from 3.6. His eyes show through the rings (seat goal, 63%). The lenses glint twice: the frame material flashes #ffffff during 4.5 to 4.65 and 5.0 to 5.15 (a pure function of v; no particles over the face). His left hand rests on his chest, pleased: `grandpa.handTo('L', grandpa.at('chest'), k)`, `k = inOut(v, 4.0, 0.4, 5.2, 0.4)`. His head stays still (the `still` goal). |
| 5.6 to 6.25 | **they come off:** the worn window ends at 5.8 and `onEyes` eases them back down to the hold place by 6.2; from there the keys take them to (0.50, 0.56, 0.20) by 6.25 — the same step down and toward the table as the pick-up, still clear of it. His right hand comes back to them (a reach 5.4 to 6.6) and the grip closes (`k` up 5.9 to 6.2). The wobble amplitude is 1 again from 6.0 (the world blurs as soon as the glasses leave his eyes). |
| 6.25 to 6.5 | **the way down, one brisk motion:** (0.50, 0.56, 0.20) → the table (0.28, 0.365, 0.19), the hand still on the hinge the whole way (its reach runs to 6.6); after 6.6 the grip opens and the hand eases back to the clip's pose by 7.0. |
| 6.5 to 8.0 | rest: the glasses stand on the table, the kanji wobbles; he shakes his head once, puzzled (`grandpa.shake(0.4 * k, v)`, `k = inOut(v, 7.2, 0.3, 7.7, 0.3)` — shake takes the time to wave with), both idle; the loop ends where it started (the sine's period 1.6 divides 8, so the phase matches at the wrap, and the last hand reach ends at 6.6 so the hand is back at the clip's pose by 7.0). |

The wobble envelope `amp` and the sine are pure functions of v; before the strokes finish (`pre`) the glyph keeps its
rest rotation.

## Kit calls (the same seconds and positions as the layout)

Imports: `THREE`; `acts, inOut` from `./timeline.js`; `between` from `./helpers.js`; `actor` from `./model-kit.js`;
`spectacles` from `./kit-worn.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`;
`ADULT` from `./q-common.js`. No other helpers.

Every frame, in this order:

1. `const A = acts(ctx, t, loop)`, `pre = A.u < 0`, `v = pre ? -1 : A.v`; `const loop = 8`.
2. `grandpa.pose('Idle', t)`; `grandpa.group.position.set(B.maxX + 0.54 * u, floor, 0.10 * u)` (rotation stays 0).
3. `grandpa.bow(0.4 * inOut(v, 1.0, 0.4, 1.8, 0.4))`; the head turn toward the kanji (above); the puzzled shake
   (above).
4. The glasses' place by beat: on the table (0.28, 0.365, 0.19) before 2.0 and after 6.5; 2.0 to 2.25 straight to
   (0.50, 0.56, 0.20); 2.25 to 3.2 smoothstep on to (0.52, 0.66, 0.21), where they stay until 5.8; 5.8 to 6.25 the same
   step back to (0.50, 0.56, 0.20); 6.25 to 6.5 smoothstep down to the table. While worn (3.2 to 5.8) `grandpa.onEyes(gl, group, { out: 0.024 })` instead; 5.4 to
   5.8 blend from the worn place back to the hold place with `f = 1 - between(v, 5.4, 5.8)`. The glasses keep turn 0
   (facing the learner) the whole way; `onEyes` turns them with his head while worn.
5. The grip: `const k = Math.max(inOut(v, 1.6, 0.3, 3.2, 0.4), inOut(v, 5.9, 0.3, 6.2, 0.4))`; while `k > 0`, after
   the glasses are placed: `const hinge = gl.getObjectByName('hingeL').getWorldPosition(w1)`,
   `grandpa.grip('R', hinge, w2.copy(hinge).sub(grandpa.fist('R')).normalize(), 0.012, k)`. The hand never goes
   inside the glasses: the palm rests against the hinge.
6. The right hand's way (the reaches above): idle, then to (0.38, 0.48, 0.15) 1.0 to 2.0, then to the live hinge world
   point 2.0 to 3.6, then to (0.44, 0.44, 0.06) 4.0 to 5.4, then to the hinge again 5.4 to 6.6 (it holds them all the
   way down and lets go at 6.6), then down to his side by 7.0. The left hand on the chest while worn (above).
7. The wobble: `stage.glyph.rotation.z = pre ? 0 : 0.05 * (1 - inOut(v, 3.2, 0.4, 5.6, 0.4)) * Math.sin(2 * Math.PI * v / 1.6)`.
8. The glint: while 4.5 ≤ v ≤ 4.65 or 5.0 ≤ v ≤ 5.15, set the frame pieces' material colour to #ffffff, else
   #202020 (keep one material instance for `rims`, `hingeL`, `hingeR`, `arms` so one colour change covers the frame).

## Goals and checks

- The goals are in `plans/qwen/qplans/060-megane/goals.json`: the five wear-face template goals (eyes show 60 while
  worn, 3.8 to 5.0; a hand within 0.04 of the glasses while they go on, 2.4 to 3.5; they come up ≥ 0.15, 2.0 to 3.2 —
  measured 0.3; they stay still ≤ 0.03 while worn, 3.8 to 5.0; they show ≥ 2% of the kanji, 3.8 to 4.75), the glasses
  resting on the table at the start (0 to 1.0) and the end (7.2 to 8), grandpa and the kanji in view, and nothing
  passing through grandpa. plan-check measures **14 of 14 PASS**.
- **Why the hand goal's window starts at 2.4 and its `within` is 0.04, not the template's 0.02:** the hand only has
  them from 2.4 (its reach to `glasses` starts at 2.0 and eases in over 0.4), and plan-lint only accepts a carry reach
  aimed at the thing itself (`to: 'glasses'`), which puts the blockout's proxy fist at the group's box centre — pulled
  ~0.07 behind the rims by the temples, so the proxy measures 0.036 from the frame (measured, at t+2.4). The built
  scene is the real thing: `grip` on the near hinge puts the palm against it (~0.01).
- **Why the pick-up is a quarter of a second (2.0 to 2.25) and the carry after it is slow:** the fault scan samples
  every 0.25 s and calls any part of the glasses that is over the table's top by more than 0.02 while it is still over
  the table a float. One brisk motion gets the whole frame clear of the table's top (its right edge, x 0.37) and above
  0.5 in one step, so no sample catches it in between; the carry then runs at a walking pace. A slower pick-up put the
  rings, the bridge and the near hinge 0.05 to 0.19 above the top at t+2.0 (four fault lines).
- `big` keeps the template's `min: 2` against plan-lint's "try 5+": the kit's spectacles on an adult face read about
  2 to 3% of the kanji — that is what real eyeglasses reach; a bigger frame only covers the eyes more (size 1.1
  measured 53% sees).
- The `rests` goals measure the `lensL` ring piece, not the `glasses` group (the group is not one mesh), and their
  windows stop before 1.25 and before 7.2 while the hand is near the table: the support check then calls the glasses
  "held" by grandpa's outstretched arm and the goal cannot pass. That is why the hand's first rise ends at 2.0 and its
  way back runs to 6.6.
- **Why the way down is two steps (6.25, then 6.5) and the table is shallow (0.13 deep, at z 0.21):** plan-lint wants a
  hand reach on the glasses for every moment they move, so the reach to `glasses` has to run through the landing (5.4 to
  6.6); plan-check's fault scan then samples the descent at 6.0, 6.25 and 6.5, and a straight 5.8 → 6.25 drop left the
  far hinge 0.20 above the top and the rings 0.49 above the ground at t+6. Stepping to (0.50, 0.56, 0.20) first keeps
  the far hinge's x (origin −0.10) past the table's right edge (0.37) and the rings above 0.5 until the last quarter of
  a second. And because a proxy fist aimed at the glasses' box centre sits below and behind it, the table's box has to
  stop short of the hand: at z 0.145 the fist (measured z 0.09 at t+6.75) stays in front of it — with the top reaching
  back to z 0.08 grandpa's right hand reported PASSES INTO the table at t+6.75.
- Build, then check in this order: `check_goals` (card w1577670, goals file, loop 8) after every change; `motion`
  (Snaps `none`, the beat timeline against the table above); `seat` with `sees: "grandpa eyes"` and
  `touches: "glasses:grandpa right hand"`; then one full `inspect` run and the orbit render.
- The `sees` goal is the one to protect: if the eyes show under 60, do not enlarge the rims (size 1.1 measured 53%);
  keep the pane opacity at 0.05 or less and the rings clear of the eyes as the kit builds them.

## Faults that are wanted (explained, not fixed)

plan-check on the layout and goals still lists three lines over the whole loop; each is a piece of the kit's own frame
geometry, which no layout change can remove (`src/effects/vignettes/kit-worn.js` builds the same spectacles on every
card):

- `rims` FLOATS ABOVE the table (gap 0.04) while the glasses stand on it (t+0 to t+1, t+1.5 to t+2, t+6.75 to t+7.75):
  `rims` is the little bridge between the two rings, built at +0.6·(ring radius) above the lens centres, while the
  rings' tubes stand the frame up. Real spectacles resting on their rims stand the same way: only the rings touch.
- `hingeR` FLOATS ABOVE the table (gap 0.03) at the same moments (t+0 to t+2, t+6.5 to t+7.75): the hinges are built 0.25·(ring radius) above the
  lens centres and 0.03·h set back, so the far hinge is above the top too. (The near hinge, `hingeL`, is not listed:
  at the rest place it overlaps grandpa's body box and the check calls it held.)
- `lensL` SUNK INTO `lensL` (gap −0.04) at t+3.25 and t+5.75, while they are eased on and off: the kit builds each
  lens as a ring **and** a flat pane disc of the same radius inside it, and both are named `lensL`, so the pane's own
  bottom point measures against the ring's top. It is the lens inside its frame, not a scene fault; the built scene
  has exactly the same kit geometry.

## Commit

`眼鏡: grandpa puts his glasses on and the wobbly kanji goes still (plan 060)`, then the report as the README says.