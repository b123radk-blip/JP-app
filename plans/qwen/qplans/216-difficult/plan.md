## Ideas
1. A boy sits behind a desk facing us, a white sheet of paper and a pencil in front of him. He bends over it, scratches his head, and big yellow question marks pop up over his head one after another; a crumpled paper ball flies off, then another, until a heap lies beside the desk and three huge question marks hang over him while he holds his head in both hands. Staging: the desk in the middle and low so his whole face shows, the question marks at least 0.25 tall (made from a torus arc, a short bar and a ball), the paper heap on the right; the last two seconds are the held head, the question marks and the heap. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
2. A man stands facing us beside a big wall with one round hole in it and holds a red square block that is plainly too wide. He pushes the block at the hole and it stops, turns it and tries again, leans his whole weight on it and it still stops; sweat drops fly off his head and he looks at the block, puzzled, under one big question mark. Staging: the hole and the block both face the learner side by side so the square and the round shape are seen at once, block 0.3 wide and bright, man on the left, wall on the right; it ends with the block still outside. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
3. A woman holds a big cube made of small red, blue, yellow, green and white squares, all mixed up, in front of her chest. She twists one layer, then another, faster and faster, and the colours stay mixed; she turns it round, tilts her head, and big question marks pop up on both sides of her head. Staging: she faces us, the cube is 0.35 wide and turned three-quarters so three mixed sides show, her face free above it; the last seconds are the still-mixed cube, sweat drops and the question marks. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12

**Pick: idea 3**

Settled: idea 3 (tested on a fresh model before the plan)

## Beats (loop 8 s, ramp 0.4 s, payoff at 6.2 s)
All times are seconds after the last stroke. Every beat is a yaw of one horizontal
layer of the cube; the twist sticks (it does not twist back), so each window nets
more than 30 degrees. The cube never leaves her chest and the colours never solve.

- 0.0–1.0: she holds the mixed cube at her chest (Idle), both hands on the side faces of the middle layer, cube
  yawed 15 degrees so front and side faces show. Nothing moves yet.
- 1.0–1.3: top layer twists 15 to 48 degrees. First attempt, still mixed.
- 1.3–2.2: hold at 48 degrees.
- 2.2–2.5: middle layer twists 15 to -18 degrees. Second attempt, still mixed.
- 2.5–4.5: hold.
- 3.6–3.9: top layer twists back 48 to 15 degrees. Faster, still mixed.
- 4.5–4.9: middle layer twists -18 to 26 degrees. Still mixed.
- 4.9–5.9: whole cube settles to yaw -18 degrees (bottom layer joins at 5.9); sweat drops appear above her head
  from 5.0 (four small blue drops, head height).
- 5.4–5.9: left question mark pops up beside her head (x 0.138, y 0.62 to 0.88).
- 5.7–6.2: right question mark pops up (x 0.72, y 0.62 to 0.88).
- 5.8–7.6: she rolls her head 9 degrees toward the learner (payoff tilt) and looks at the cube (layout `looks` window 5.8–7.6).
- 6.0–7.6: payoff hold — still-mixed cube, sweat drops, question marks on both
  sides of her head. Both hands stay on the same side faces of the middle layer
  for the whole loop.

Payoff: 6.2: both question marks are up beside her head, she is head-rolled
toward the learner, and the cube is still mixed — the twist attempts have
changed nothing.
- 7.6–8.0: cube yaw eases back to 15 degrees, head roll returns to 0. The loop
  closes on the opening pose.

## Layout (plans/qwen/qplans/216-difficult/layout.json, checked with plan_check)
Units are u (the kanji's height). Person: `gal2`, ADULT, at [0.45, 0, 0], facing
the learner, Idle clip, roll 0 then 9 degrees from 5.8 to 7.6, back to 0 at 8.

Cube: three horizontal layers built as separate things, each 0.34 u across, dark
grey body, one row of three 0.10 u coloured squares (red, blue, yellow, green, white)
on each of its four side faces — the three layers together make a 3x3 grid per
cube face — plus a grid on the top of the top layer and on the bottom of the
bottom layer. Stacked at x 0.46, z 0.29: bottom centre y 0.355, middle y 0.47,
top y 0.585. Yaws per the beats above; all three layers are `flies: true` (held,
not standing). Cube is the biggest thing in the scene (28.8% of the kanji's
size at the payoff, whole-loop minimum 28.0%, goal at least 15).

Hands: left hand to [0.62, 0.46, 0.19], right hand to [0.30, 0.46, 0.19], for
the whole loop (0–8 s) — each on the side face of the middle layer nearest its
own shoulder (left shoulder at x 0.582, right at x 0.389), never crossed. Both
are 0.25–0.26 u from the shoulder against an arm of 0.28 u, and the `touches`
goals pass at every moment. The middle layer is listed before cubeTop and
cubeBottom in layout.json so the grip is attributed to the middle layer, not to
a neighbouring layer's box.

Question marks: `qmarkL` at [0.138, 0.88, 0.22] and `qmarkR` at [0.72, 0.88,
0.22] at the payoff, hidden before 5.4 / 5.7, 14.6% of the kanji's size (goal
at least 8). They sit beside her head (head bone at y 0.63, top 0.93), clear of
her face.

Sweat: four small light-blue drops around [0.45, 0.90, 0.18], hidden before 5.0,
4.3% of the kanji's size at 6–7 (goal at least 3).

Measured by plan_check: 24 of 26 goals PASS (the two probes are BUILD, asked
once built), woman 55% visible (goal 50), kanji 100%, cube seen 100% at t+0,
both question marks 100% seen, no snaps, loop closes, all four twist windows
net 33–38 degrees, and the faults list is empty apart from the visibility note.

## Goals (plans/qwen/qplans/216-difficult/goals.json)
26 goals: visibility of woman and kanji, cube size and seen, both question marks
size and seen at the payoff, sweat size, `clear: gal2`, both hands `touches:
cube`, four `turns` windows (min 30 degrees, measured 33–38), `looks` at the payoff
(face within 45 degrees of the cube, measured 13), plus two picture probes asked once built
(what she is holding at t 2; how she looks at the payoff). 24 of 26 pass on the
layout; the two probes are BUILD (only once built).

## Objects (plans/qwen/qplans/216-difficult/objects.json)
- `mixed-cube`: 0.34 u true cube, three layers, 3x3 grids on every face, five
  colours mixed so no row or column is one colour, dark grey body. Built in the
  layout as three layer things (cubeBottom / cube / cubeTop); a builder may make
  one cube group with three twistable layer groups instead, as long as the
  layers twist independently and the grids stay on the faces.
- `qmark`: 0.36 u tall orange question mark, hook of chunky segments, slanted
  stem, round dot below. Two copies.

## Build notes
- Name the meshes exactly as the goals use them: `x.name = 'cube'` (middle
  layer), `x.name = 'cubeTop'` (top layer), `x.name = 'cubeBottom'` (bottom
  layer), `x.name = 'qmarkL'`, `x.name = 'qmarkR'`, `x.name = 'sweat'`.
- Every frame, right after `a.pose('Idle', t)`, call `who.alive(v, { loop, look, lookK })`
  so she breathes and glances instead of standing frozen.
- Grip the SIDE faces of the middle layer with `a.grip`, each hand on the side
  nearest its own shoulder, passing the prop's live middle every frame (the
  middle layer yaws, so a fixed grip point would slide off the face). Keep both
  hands on the middle layer for the whole loop; twist the top and middle layers
  by yaw only, never by moving the cube. A front-face grip at z 0.29 would be
  0.44 u from the shoulder against an arm of 0.28 u — the side faces are what
  make the reach work.
- The cube stays at chest height (middle layer y 0.47) so her face (above y
  0.63) stays free. Do not raise the cube to make the grip easier.
- During the payoff (5.8–7.6) look at the cube with `a.lookAt`, as the layout's
  `looks` window does; the head roll alone leaves the face up to 54 degrees off
  the cube.
- Question marks pop with a short scale-up (about 0.3 s), they do not slide in.
  Sweat drops may burst outward with `burst` if it is easy, but the layout's
  static drops at head height already pass; keep them off her face.
- Keep the recipe's motion `none`; all motion is the vignette.

## Lint notes
- loop: the question marks end the loop at y 0.88 and their first key is y 0.62,
  but they are hidden from 0 to 5.4 / 5.7, so the drop back happens while
  hidden; plan_check reports no snap at the wrap.
- big: the sweat goal asks only 3% of the kanji's size because the sweat is
  four small drops at head height (measured 4.3% together); the size work at
  the payoff is done by the two question marks (14.6% each).
- flies: all three cube layers are `flies: true` because they are held at chest
  height, not standing; each layer's side tiles are flat on its faces and would
  otherwise be flagged as floating. The layers touch face to face all loop and
  are never inside each other's boxes.
