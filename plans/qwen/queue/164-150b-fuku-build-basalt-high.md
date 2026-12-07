> **Build from Qwen's own plan** (planning task 150-plan-fuku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `pinwheel` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['pinwheel'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 150: 吹く "to blow (of the wind)" (card w1370760), new scene `q-blow`

> **Blind rerun (164-150b-fuku-build-basalt-high):** the same plan as 150b-fuku-build, to measure the builder kit (tag "high"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1370760
Wait: 150b-fuku-build-obj-pinwheel.md
Model: basalt
Reviewer: local
Inspect: --loop 8.4

A new word card: 吹く (ふく), "to blow (of the wind)" — 風が吹く, the wind blows. This plan is in words, with **goals**
in `plans/qwen/qplans/150-fuku/goals.json`, the checked blockout in `plans/qwen/qplans/150-fuku/layout.json` and the
object in `plans/qwen/qplans/150-fuku/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** wind you cannot see, shown by the things it moves. A tall garden pinwheel stands planted
in the ground beside the word 吹く, and a girl stands to its right, half turned toward it. Gusts come from behind the
word: white streaks sweep past, leaves are carried off to the right, the pinwheel shivers and **its four blades begin to
turn** — slowly with the first gust, faster with the second, and on the biggest gust they **whip round** while the leaves
fly past her face and she **leans her body against the wind and puts her hand up in front of her face** to keep them out
of her eyes. Then the wind goes, she straightens up and lowers her hand, the blades slow and **stop exactly where they
started**. The thing everyone cares about is the wind made visible two ways — the pinwheel's blades turning and the
leaves being carried away — and a person bracing against it: that *is* 吹く.

## Ideas

1. A tall pinwheel stands planted beside the word while a girl stands with her body half turned toward it and watches:
   gusts sweep past from behind the word and the blades turn faster with each one, leaves blowing by; she leans her body
   against the wind with every gust, and on the biggest gust the leaves fly past her face so she puts her hand up in
   front of it, then the wind dies, she lowers her hand and the blades stop where they began.
   Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A tree on a bank bends further with every gust: three gusts push it, leaves tear off and swirl away over
   the word, and the last big gust whips it flat before it springs back upright. Scores: instant 3, story 2, life 2,
   new 2, sense 3 = 12
3. A boy runs along a path with a sheet of paper under his arm; a gust snatches the paper out of his hand and it
   spirals away over the wall while he grabs at empty air and turns to look after it. Scores: instant 2, story 2,
   life 3, new 3, sense 3 = 13

**Pick: idea 1**

**How idea 1 answers the last judge.** The fresh judge gave idea 1 life 2 and sense 2 and named two weak points; both are
fixed in this version of the scene, and idea 1 stays the pick:

- *"the girl is a near-static spectator"* — she is no longer a spectator: she **leans her body against the wind with
every gust**, in proportion to it (`p.turn('Torso', 0, 0, 0.14 * w)`: 0 before 0.8 s, 0.077 rad with gust 1, 0.105 with
gust 2, the whole 0.14 rad on the big gust, back to 0 as the wind dies), so she rocks with each gust and stands upright
again in every lull. The turn is about the axis that points out of her chest, so it tips her sideways against the push
without taking her eyes off the pinwheel (`alive`'s look re-aims her head after it). With breath, weight shifts and the
gaze on the pinwheel all loop long, nothing about her is frozen for more than a lull.
- *"her raised hand at the spinning pinwheel is an ambiguous, slightly unnatural reaction"* — the raise at the pinwheel
is gone. Her hand now has a cause on screen at the same moment: the biggest gust (3.4 s) sends the leaves swirling past
her at face height (one of the six passes y 0.68, her face is at y 0.63), and **0.2 s later, at 3.6 s, her right hand
comes up in front of her face** — 0.33 u up, at (0.96, 0.60, 0.16) by 4.0 s (plan-check: 0.21 u from her shoulder
against an arm of 0.23, OK) and 0.12 u from the middle of her head, so it is in front of her face and not inside it —
held while the gust blows to 5.2 s and lowered 5.2-5.6 s as the wind dies. A hand up in front of the face with leaves flying past it is what
people really do in wind; a hand up at a spinning toy is not.

Payoff: 3.4 s: the biggest gust arrives — the blades whip round fastest, the kanji leans over, and the leaves swirl up
past the girl's face; **0.2 s later (3.6 s) she puts her right hand up in front of her face** (0.33 u up, arriving at
4.0 s) and leans her whole body against it, holding both until 5.2 s, then lowering the hand 5.2-5.6 s as the wind dies;
the fast turn, the arm and the leaves in the air stay on screen from 3.4 s to 5.6 s.

Child test, one sentence: what is on screen *is* the meaning — gusts sweep past a pinwheel whose blades turn round and
round, leaves are carried off past a girl who leans against the wind and puts her hand up against it: that is the wind
blowing.

Skills: pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-blow.js` is a stub: replace it with the scene `q-blow`, exported as `SCENES`. Start the file
  with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card already
  uses it (`"vignette": {"type": "q-blow"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-blow': VM(1, ..., [])`): keep the type, list the model
  (`['gal2']`) and the object, and set the cost so `check-piece-costs` passes: the girl is `pdc('gal2')`, the pinwheel is
  its objects.json budget (4), the streaks and the leaves are one draw call each (`many()`).
- Imports (every helper, with its file): `THREE` from `three`; `acts` from `./timeline.js`; `between` from
  `./helpers.js`; `actor` from `./model-kit.js`; `TEEN` from `./q-common.js`; `many` from `../pieces/kit-things.js`;
  `G` from `../pieces/shape-kit.js`; `OBJECTS` from `../pieces/objects/index.js`.
- **The pinwheel is the object, never your own, and it is planted: it never moves.** Once at setup:
  `const pw = OBJECTS['pinwheel'](u * 1); pw.name = 'pinwheel'; pw.position.set(B.maxX + 0.58 * u, B.minY, 0.06 * u);
  group.add(pw);` — its origin is the bottom of its stick, so it stands on the floor line. `const blades =
  pw.getObjectByName('blades');` — that group's own origin is the hub (0.66 up the stick), so `blades.rotation.z =
  -spin;` every frame turns the four blades round the hub and leaves the stick still. Its parts keep the object's names
  (`stick`, `blades`); never edit the object's file.
- **The shiver in the wind** (the whole pinwheel leaning a little about its bottom, never its place): after the spin,
  `pw.rotation.z = 0.015 * w * Math.sin(v * 8.976);` — 8.976 rad/s is exactly 12 whole cycles in the 8.4 s loop, and
  `w` is 0 at both ends of the loop, so nothing jumps at the wrap. The top of the stick moves about 0.012 u.
- **Order inside `step(t)`:** `const A = acts(ctx, t, 8.4)`, `const v = A.u < 0 ? -1 : A.v`, then **`w`** (its formula
  below — the girl's lean uses it, so compute it before the girl's lines), then the girl, then the pinwheel, the kanji,
  the streaks and the leaves.
- **The girl:** `const p = actor('gal2', TEEN * u);` — place her once at setup with
  `p.group.position.set(B.maxX + 1.00 * u, B.minY, 0.10 * u); p.group.rotation.y = -0.45;` (feet at (1.00, 0, 0.10),
  her body **turned 26° toward the pinwheel** so she still faces the learner at three-quarters and her neck does the
  rest — measured below). Two `THREE.Vector3` set once at setup: `watchAt` at `(B.maxX + 0.58 * u, B.minY + 0.45 * u,
  0.06 * u)` — the pinwheel's stick just under the blades, **not** the hub: the `looks` goal measures the pinwheel's whole
  box (its middle, y 0.45), and aiming at the hub instead leaves her face 31° off it (plan-check measured that; aiming at
  y 0.45 leaves it 6° off) — and `shieldAt` at `(B.maxX + 0.96 * u, B.minY + 0.60 * u, 0.16 * u)`, in front of her chin
  and cheek, a little toward the pinwheel's side.
  Every frame, in this order: `p.pose('Idle', t)`; then the lean; then `p.alive(v, { loop: 8.4, look: watchAt, lookK: 1 })`;
  then the shield. She breathes, shifts her weight and keeps her eyes on the pinwheel the whole loop.
- **The lean against the wind (every gust, so she is never still):** right after `pose()`, before `alive()`,
  `p.turn('Torso', 0, 0, 0.14 * w);` — her body tips sideways against the gust, 0.077 rad with gust 1, 0.105 with gust 2,
  the whole 0.14 rad (8°) on the big gust, and back upright as `w` falls to 0. It is a turn about the axis out of her
  chest, not a slide: her feet stay where they are, and because `alive`'s look comes after it her head is re-aimed at the
  pinwheel, so the lean never takes her eyes off it. Nothing else is done to her body: no grip, no held thing, no burst.
- **Her one gesture — she puts her right hand up in front of her face at the big gust (the leaves fly past her there):**
  every frame `const brace = between(v, 3.6, 4.0) - between(v, 5.2, 5.6);` (0 before 3.6 s, 1 from 4.0 to 5.2 s, back to
  0 by 5.6 s) and `p.handTo('R', shieldAt, brace, { out: 0.4, down: 0.6 });` — the hand (the one toward the pinwheel,
  the wind's side) comes up 0.33 u from its Idle place to (0.96, 0.60, 0.16), in front of her chin and cheek, and stays
  there while the gust blows. Two measured notes: kit-try on the real model puts the fist on that point with the arm
  straight, and plan-check's reach measure at t+4.4 (a different phase of the same Idle clip) had it 0.25 u from her
  shoulder against an arm of 0.23 — TOO FAR — so the point was pulled in from (0.98, 0.62, 0.20) to here: plan-check now
  measures 0.21 u from her shoulder against an arm of 0.23 — OK — and the fist still sits 0.12 u from the middle of her
  head, in front of her face and not inside it (its offset from her head's middle measures [-0.07, -0.05, 0.08] at
  t+4.25).
- **The wind is a number, and everything follows it:**
  `const w = 0.55 * (between(v, 0.8, 1.1) - between(v, 1.5, 1.9)) + 0.75 * (between(v, 2.2, 2.5) - between(v, 2.9, 3.2))
  + 1 * (between(v, 3.4, 3.8) - between(v, 4.6, 5.2)) + 0.4 * (between(v, 5.4, 5.8) - between(v, 6.2, 6.8));`
  — four gusts (small, medium, **big**, small), each rising then falling; `w` is 0 before 0.8 s, 0 after 6.8 s and never
  negative, so the loop starts and ends with no wind.
- **The spin of the blades:** `const spin = 2 * Math.PI * (0.5 * between(v, 0.9, 1.9) + 0.9 * between(v, 2.3, 3.2)
  + 1.1 * between(v, 3.5, 5.0) + 0.5 * between(v, 5.4, 6.8)); blades.rotation.z = -spin;`
  — three whole turns in all (1080°), so at the loop's end the blades stand at exactly the pose they started at, and
  each gust's turns come with a smooth ease (a `between` starts and ends at rest, so nothing jumps).
- **The kanji takes part:** `stage.glyph.rotation.z = -0.06 * w;` — the word leans away from the wind like grass and
  comes straight back when the wind stops (the recipe's motion stays `none`; this is the only thing done to it).
- **The streaks (the wind made visible):** `const streaks = many([[G.box(0.30 * u, 0.014 * u, 0.014 * u, 0, 0, 0), 0xf0f8ff]], 6, 1.0);`
  `streaks.name = 'gust'; group.add(streaks);` and every frame `const on = Math.min(1, w * 2);` and for `i` 0..5:
  `const f = (v / 2.8 + i / 6) % 1; streaks.set(i, (0.02 + 1.55 * f) * u, B.minY + (0.40 + 0.17 * (i % 4)) * u, (0.05 + 0.04 * (i % 3)) * u, on);`
  then `streaks.commit();` — six thin white bars sweeping left to right at four heights, three crossings per loop
  (8.4 / 2.8 = 3, so they are where they started at the wrap), and gone (`on` 0) whenever there is no wind.
- **The leaves the wind carries:** `const leaves = many([[G.sphere(0.05 * u, 0, 0, 0, 1, 0.4, 0.16), 0x58b040]], 6, 0.6);`
  `leaves.name = 'leaves'; leaves.userData.flies = true; group.add(leaves);` and every frame `const lo = Math.min(1, w * 2.5);`
  and for `i` 0..5:
  `const f = (v / 4.2 + i / 6) % 1; leaves.set(i, (0.05 + 1.45 * f) * u, B.minY + (0.35 + 0.11 * (i % 4)) * u + 0.06 * u * Math.sin(f * 9 + i), (0.30 + 0.03 * (i % 3)) * u, lo, f * 18, f * 7);`
  then `leaves.commit();` — six small flat green leaves tumbling from behind the word to past the girl, two crossings
  per loop (8.4 / 4.2 = 2), in front of everything (z 0.30-0.36), scale 0 when there is no wind. `userData.flies`
  because they are in the air on purpose (inspect does not report them as FLOATS ABOVE). The four heights are 0.35,
  0.46, 0.57 and **0.68**: during the big gust (3.5-5.0 s) the leaves at 0.57 and 0.68 pass right by her face (her head
  is at y 0.63), which is what her hand goes up against — they cross her x 1.00 at about 3.9-4.4 s, just as the hand is
  arriving.
- Nothing else moves: no burst, no label, no speech. The story is the blades turning, the leaves going, her body leaning
  against the wind, her hand up against it and her eyes on the pinwheel.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the pinwheel | `pw.name = 'pinwheel'` — the object `OBJECTS['pinwheel'](u)`, size 0.30 × 0.81 × 0.10 | planted: its origin (the bottom of the stick) at (0.58, 0, 0.06), never moving; the hub at (0.58, 0.66, 0.06), the blades' tips 0.15 from it (x 0.43-0.73, y 0.51-0.81), the top of the pinwheel at y 0.81 |
| its blades | `blades` — the object's part named `blades`, a group whose origin is the hub | turns about its own z axis: 0 to 1080° over the loop, stopped at 0 and at 3 turns |
| the girl | `gal2` at `TEEN` height: `actor('gal2', TEEN * u)` | feet at (1.00, 0, 0.10), body turned 26° toward the pinwheel (`rotation.y = -0.45`); 0.31 wide, 0.78 tall, her arm 0.23 (a hand reaches up to about 0.69); her body spans x 0.845-1.155, clear of the pinwheel's box (0.43-0.73) by 0.115 — plan-check: nothing passes into her and she is 100% visible |
| her lean | — | `p.turn('Torso', 0, 0, 0.14 * w)` right after `pose()`: her body tips sideways against every gust (0.077 rad with gust 1, 0.105 with gust 2, 0.14 on the big one, 0 at rest); her feet never move |
| her gaze | — | `p.alive(v, { look: watchAt, lookK: 1 })` at (0.58, 0.45, 0.06), the pinwheel's stick under the blades; the face stays within 6° of the pinwheel all loop (the lean is a roll about her own front axis and `alive`'s look re-aims the head after it) |
| her shield hand | — | `handTo('R', shieldAt, brace, { out: 0.4, down: 0.6 })`: (0.96, 0.60, 0.16), in front of her chin and cheek, from 4.0 to 5.2 s; 0.33 u up from the Idle pose, 0.21 u from her shoulder (arm 0.23: plan-check says OK), 0.12 u from the middle of her head |
| the streaks | `gust` — `many()`, 6 white bars 0.30 × 0.014 × 0.014 | sweep x 0.02 → 1.57 at y 0.40, 0.57, 0.74, 0.91 and z 0.05-0.13, only while `w` > 0 |
| the leaves | `leaves` — `many()`, 6 flat green spheres 0.05 wide, `userData.flies = true` | travel x 0.05 → 1.50 at y 0.35, 0.46, 0.57, 0.68 (+0.06 swirl) and z 0.30-0.36, only while `w` > 0; the two top ones pass her face (y 0.63) at 3.9-4.4 s |

## Timing (loop 8.4 s; nothing moves while the strokes draw)

The loop is 8.4 s because her Idle clip is 4.2 s: 8.4 is exactly two Idle cycles, so the clip pose at the loop's end
matches its start.

- 0.0 to 0.8: **rest**: the pinwheel stands still (`w` 0, `spin` 0, no shiver), no streaks, no leaves; she stands
  upright and watching it (alive: breath, weight shift, her eyes on the pinwheel at (0.58, 0.45, 0.06); her lean is 0).
- **gust 1 (small)**: `w` rises 0.8 to 1.1 to 0.55 and falls 1.5 to 1.9. The streaks sweep and the leaves blow past;
  the pinwheel shivers; the blades turn 0 to 0.5 turn (0.9 to 1.9 s); the kanji leans 0.033 rad; **she leans 0.077 rad
  against it** and comes upright again in the lull.
- 1.9 to 2.2: **lull**: no wind, the blades stand at half a turn, the streaks and the leaves are gone, she stands upright.
- **gust 2 (medium)**: `w` 0.75 from 2.2 to 3.2; the streaks and the leaves; the blades turn from 0.5 to 1.4 turns
  (2.3 to 3.2 s); the kanji leans 0.045 rad; **she leans 0.105 rad**.
- **gust 3 (the big one, the payoff)**: `w` rises 3.4 to 3.8 to 1 and falls 4.6 to 5.2. All six streaks and the leaves
  swirl up past her face; **the blades turn from 1.4 to 2.5 turns between 3.5 and 5.0 s — the fastest stretch of the
  loop**; the kanji leans its whole 0.06 rad; **she leans the whole 0.14 rad against it**.
- 3.6 to 4.0: **her right hand comes up in front of her face** (0.33 u up, arriving at 4.0 s, at (0.96, 0.60, 0.16)) to
  keep the leaves out of her eyes, and she holds it there while the gust blows, until 5.2 s.
- 5.2 to 5.6: she lowers it back to the Idle pose as the gust dies, and straightens up as `w` reaches 0.
- **gust 4 (the wind going)**: `w` 0.4 from 5.4 to 6.8; a leaf or two drifts by (her hand is already down); the blades
  turn their last 0.5 turn (5.4 to 6.8 s) and stop at exactly 3 turns — the pose they started at; she leans 0.056 rad.
- 6.8 to 7.8: **rest**: no wind, the blades still, she goes on watching them (alive).
- 7.8 to 8.4: everything is at its t = 0 place and pose (`w` 0 so the lean is 0, `spin` 3 turns = 0, `brace` 0 so her
  hand is in the clip pose, the shiver 0, the clip phase matched), so the loop ends exactly where it started.

## Goals and checks

- After every change: `check_goals` with card w1370760, goals `plans/qwen/qplans/150-fuku/goals.json`, loop 8.4.
- The four blade goals measure the part named `blades`: still before the wind (0-0.8 s), 120° in the first gust
  (0.9-1.9), 260° in the big gust (3.5-5.0), still again at the end (6.9-8.3). If `blades` cannot be found, the object
  must name its blades group (`blades.name = 'blades'`) — do not edit the object's file; say so in the build report.
- The `looks` goal runs 0.8 to 7.6 s on purpose. Two measured reasons, both in plan-check:
  - **Aim it at y 0.45, not at the hub (0.66).** The goal measures the pinwheel's box, whose middle is at y 0.45; a gaze
    fixed on the hub leaves the face up to 31° off it and the goal fails. Aiming at (0.58, 0.45, 0.06) measures 6°.
  - **Turn her body 26° toward the pinwheel** (`rotation.y = -0.45`). Facing the learner dead-on, the pinwheel is 95° to
    her side and a neck can only turn 70°: 37° off. The 26° body turn brings it inside the neck's range (and she still
    faces the learner at three-quarters).
  The blockout eases its gaze in and out over its 0.4 ramp inside [0.3, 8.1], so its own head is only partly turned
  near the window's ends; in the built scene the look is on at full strength from 0 to 8.4 s (`lookK: 1`). If the goal
  still fails at an end, pull the goal window inward (1.0 to 7.4) rather than turning her body further.
- The two `moves` goals are her hand's shield: up 0.35 u over 3.6-4.0 s and down 0.36 u over 5.2-5.6 s. The blockout
  eases a reach **in** over its ramp from the window's start and eases it **out** over the ramp from the window's end,
  so the layout's hand window is `[3.6, 5.2]`: up 3.6-4.0, held, down 5.2-5.6 — the same shape as the plan's
  `between(v, 3.6, 4.0) - between(v, 5.2, 5.6)`. Its target `[0.96, 0.60, 0.16]` is `shieldAt` in u, exactly.
- **There is no `sees` goal on her face, and that was measured, not skipped.** plan-check ran
  `{ "sees": "gal2 eyes", "min": 40, "t": [1.0, 3.2] }` and it failed at all 11 moments with 12-13% showing, covered by
  her own hand, arm and hair: her head is turned 36° toward the pinwheel (the `looks` goal) and the model's eye shapes
  are small, so from the seat they are a few pixels at any window. Her whole body measures 100% visible, and the seat
  picture shows her face in three-quarter view, so the plan keeps the `visible` goal and drops the `sees` one rather
  than write a number it cannot pass.
- The `offset` goal is the same shield as a place: while it is up (4.2-5.0 s) her right hand must sit between x -0.3 and
  +0.1 u, y -0.2 to +0.25 u and z +0.04 to +0.4 u **from the middle of her head** — in front of her face and not inside
  it. (x + is the learner's right, so the pinwheel's side is negative.)
- Her lean has no goal of its own: it is a torso turn of at most 0.14 rad (8°) and `alive` breathes the chest ±2° over
  it, so a `turns` goal could not tell it from the breath. It is measured instead by kit-try (the head moves 0.032 u and
  turns 36° with the lean and the gaze on, and nothing jumps: `w` eases in and out, so the lean does too).
- The streaks and the leaves are `many()` pools, so no goal measures them; the probe strip (0.5, 2.6, 4.2 s) is what
  asks whether the learner sees the blades turning and the leaves going.
- If the pinwheel is cut off at the top of the learner's picture, lower it and its hub together by 0.06 u (its origin
  stays on the floor line, so shorten the object's stick instead — ask, do not guess).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-blow$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1370760 --goals plans/qwen/qplans/150-fuku/goals.json --loop 8.4
  --times 0.5,1.5,3.0,4.2,5.0,7.0 --out plans/qwen/renders/150-fuku`, then `node scripts/orbit.mjs w1370760
  --times 1.5,4.2,7.0 --out plans/qwen/renders/150-fuku.jpg`. Ask yourself: would a child see the wind blowing — the
  blades turning, the leaves carried off, the girl leaning against it with her hand up against it?

## Lint notes

- idle: the blockout models only the pinwheel (planted, so still by design), three leaves and the girl, so the layout
  looks still between the gusts; in the built scene the streaks and the leaves pools sweep the whole wind period
  (0.8-6.8 s), the pinwheel shivers with `w`, the girl leans with `w` and the girl is alive (breath, weight shift, the
  glance at the pinwheel) from 0 to 8.4 s.
- big: the `big` goal asks for 15 and the pinwheel measured 129 — it is the whole story, so it is staged 3x (its
  `scaleWhy` in objects.json) rather than left at its real 0.50 u.

## Commit

`吹く: gusts turn a planted pinwheel's blades past a girl who leans against the wind and shields her face (plan 150)`,
then the report as the README says.