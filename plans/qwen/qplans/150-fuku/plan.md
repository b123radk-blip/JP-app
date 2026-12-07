# Plan 150: 吹く "to blow (of the wind)" (card w1370760), new scene `q-blow`

Card: w1370760
Model: basalt
Reviewer: local
Inspect: --loop 8.4

A new word card: 吹く (ふく), "to blow (of the wind)" — 風が吹く, the wind blows. This plan is in words, with **goals**
in `plans/qwen/qplans/150-fuku/goals.json`, the checked blockout in `plans/qwen/qplans/150-fuku/layout.json` and the
object in `plans/qwen/qplans/150-fuku/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** wind you cannot see, made visible by the thing it moves. A girl stands beside the word
holding a big garden pinwheel out to her side. Gusts come from behind the word: white streaks sweep past, leaves blow by,
and **the pinwheel's blades begin to turn** — a little with the first gust, faster with the second, and on the biggest
gust she lifts the pinwheel higher and **the blades whip round** while four leaves swirl up over them. Then the wind
goes, the blades slow and **stop exactly where they started**, and she goes on watching them. The thing everyone cares
about is the pinwheel's blades turning and the leaves being carried off: that *is* 吹く.

## Ideas

1. A girl holds a big pinwheel out to her side; gusts sweep past from behind the word and the blades turn faster and
   faster with each one, leaves blowing by; on the biggest gust she lifts it higher and they whip round, then the wind
   dies and the blades stop where they began. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A tree on a bank bends further with every gust: three gusts push it, leaves tear off and swirl away over
   the word, and the last big gust whips it flat before it springs back upright. Scores: instant 3, story 2, life 2,
   new 2, sense 3 = 12
3. A boy runs along a path with a sheet of paper under his arm; a gust snatches the paper out of his hand and it
   spirals away over the wall while he grabs at empty air and turns to look after it. Scores: instant 2, story 2,
   life 3, new 3, sense 3 = 13

**Pick: idea 1**

Payoff: 3.4 s: the biggest gust arrives — the blades whip round fastest and the four leaves swirl up over the pinwheel;
**0.2 s later (3.6 s) the girl lifts the pinwheel 0.05 u higher into the gust** and holds it there until 4.8 s, so the
lifting is the reaction; the fast turn and the leaves in the air stay on screen from 3.4 s to 5.2 s.

Child test, one sentence: what is on screen *is* the meaning — a girl holds up a pinwheel whose blades turn round and
round while gusts blow leaves past her, which is what wind blowing does.

Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-blow.js` is a stub: replace it with the scene `q-blow`, exported as `SCENES`. Start the file
  with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card already
  uses it (`"vignette": {"type": "q-blow"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-blow': VM(1, ..., [])`): keep the type, list the model
  (`['gal2']`) and the object, and set the cost so `check-piece-costs` passes: the girl is `pdc('gal2')`, the pinwheel is
  its objects.json budget (4), the streaks and the leaves are one draw call each (`many()`).
- Imports (every helper, with its file): `THREE` from `three`; `acts`, `timeline` from `./timeline.js`; `between` from
  `./helpers.js`; `actor`, `TEEN` from `./model-kit.js` (`TEEN` is also in `./q-common.js`); `many` from
  `../pieces/kit-things.js`; `OBJECTS` from `../pieces/objects/index.js`.
- **The pinwheel is the object, never your own:** `const pw = OBJECTS['pinwheel'](u * 1);` once at setup;
  `pw.name = 'pinwheel';` and `group.add(pw);`. It stands on its origin (the bottom of its stick) and it never turns as
  a whole: only its blades part turns. `const blades = pw.getObjectByName('blades');` — that group's own origin is the
  hub, so `blades.rotation.z = -spin;` every frame turns the four blades round the hub and leaves the stick still.
  Its parts keep the object's names (`stick`, `blades`); never edit the object's file.
- **The girl:** `const p = actor('gal2', TEEN * u);` standing with her feet at `(B.maxX + 1.06 * u, B.minY, 0.10 * u)`,
  turned to face the learner: `p.group.rotation.y = 0;` every frame. `p.pose('Idle', t)` first every frame, then
  `p.alive(v, { loop: 8.4, look: hubAt, lookK: 1 })` where `hubAt` is one `THREE.Vector3` set once at setup to
  `(B.maxX + 0.82 * u, B.minY + 0.80 * u, 0.18 * u)` (the hub's place at rest): she breathes, shifts her weight and
  **looks at the pinwheel the whole loop** (the `looks` goal).
- **She holds the stick with her right hand, and the pinwheel follows her fist.** One number per frame is the height of
  her fist: `const hy = 0.44 + 0.05 * lift;` where `const lift = between(v, 3.6, 4.0) - between(v, 4.8, 5.4);` (0 at
  rest, 1 while she holds it up in the big gust). Then, every frame, in this order:
  1. `p.grip('R', new THREE.Vector3(B.maxX + 0.82 * u, B.minY + hy * u, 0.18 * u), new THREE.Vector3(-1, 0, 0), 0.0175 * u, 1);`
     — the point on the stick's axis at her fist's height, the palm facing the stick (`toward` runs from her hand to the
     stick), `r` the stick's radius (0.035 wide), full amount: the palm rests **against** the stick, never inside it.
  2. `pw.position.set(B.maxX + 0.82 * u, B.minY + (hy - 0.12) * u, 0.18 * u); pw.rotation.set(0, 0, 0);`
     — her fist is 0.12 u up the stick from its bottom, so the stick's axis runs through her fist and the pinwheel
     stays upright (it never tips, never turns as a whole).
  3. `blades.rotation.z = -spin;` with `const spin = 2 * Math.PI * (0.5 * between(v, 0.9, 1.9) + 0.9 * between(v, 2.3, 3.2)
     + 1.1 * between(v, 3.5, 5.0) + 0.5 * between(v, 5.4, 6.8));`
     — three whole turns in all (1080°), so at the loop's end the blades stand at exactly the pose they started at, and
     each gust's turns come with a smooth ease (a `between` starts and ends at rest, so nothing jumps).
- **The wind is a number, and everything follows it:**
  `const w = 0.55 * (between(v, 0.8, 1.1) - between(v, 1.5, 1.9)) + 0.75 * (between(v, 2.2, 2.5) - between(v, 2.9, 3.2))
  + 1 * (between(v, 3.4, 3.8) - between(v, 4.6, 5.2)) + 0.4 * (between(v, 5.4, 5.8) - between(v, 6.2, 6.8));`
  — four gusts (small, medium, **big**, small), each rising then falling; `w` is 0 before 0.8 s, 0 after 6.8 s and never
  negative, so the loop starts and ends with no wind.
- **The kanji takes part:** `stage.glyph.rotation.z = -0.06 * w;` — the word leans away from the wind like grass and
  comes straight back when the wind stops (the recipe's motion stays `none`; this is the only thing done to it).
- **The streaks (the wind made visible):** `const streaks = many([[G.box(0.30 * u, 0.014 * u, 0.014 * u, 0, 0, 0), 0xf0f8ff]], 6, 1.0);`
  (`G` from `../pieces/shape-kit.js`), `streaks.name = 'gust'; group.add(streaks);` and every frame:
  `const on = Math.min(1, w * 2);` and for `i` 0..5:
  `const f = (v / 2.8 + i / 6) % 1; streaks.set(i, (0.02 + 1.55 * f) * u, B.minY + (0.40 + 0.17 * (i % 4)) * u, (0.05 + 0.04 * (i % 3)) * u, on);`
  then `streaks.commit();` — six thin white bars sweeping left to right at four heights, three crossings per loop
  (8.4 / 2.8 = 3, so they are where they started at the wrap), and gone (`on` 0) whenever there is no wind.
- **The leaves the wind carries:** `const leaves = many([[G.sphere(0.05 * u, 0, 0, 0, 1, 0.4, 0.16), 0x58b040]], 6, 0.6);`
  `leaves.name = 'leaves'; leaves.userData.flies = true; group.add(leaves);` and every frame:
  `const lo = Math.min(1, w * 2.5);` and for `i` 0..5:
  `const f = (v / 4.2 + i / 6) % 1; leaves.set(i, (0.05 + 1.45 * f) * u, B.minY + (0.35 + 0.11 * (i % 4)) * u + 0.06 * u * Math.sin(f * 9 + i), (0.30 + 0.03 * (i % 3)) * u, lo, f * 18, f * 7);`
  then `leaves.commit();` — six small flat green leaves tumbling from behind the word to past the girl, two crossings
  per loop (8.4 / 4.2 = 2), in front of everything (z 0.30-0.36), scale 0 when there is no wind. `userData.flies`
  because they are in the air on purpose (inspect does not report them as FLOATS ABOVE).
- Nothing else moves: no burst, no label, no speech. The story is the blades turning, the leaves going and her watching.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `TEEN` height: `actor('gal2', TEEN * u)` | feet at (1.06, 0, 0.10), facing the learner; her arm is 0.23, her right shoulder about (0.94, 0.58, 0.10), so the grip point (0.82, 0.44, 0.18) is 0.20 from it — inside her arm (plan-check: OK) |
| the pinwheel | `pw.name = 'pinwheel'` — the object `OBJECTS['pinwheel'](u)`, size 0.32 × 0.64 × 0.10 | its origin (the bottom of the stick) at (0.82, 0.32, 0.18) at rest, (0.82, 0.37, 0.18) when she lifts it; the hub at (0.82, 0.80, 0.18), the blades' tips reaching 0.16 from it (x 0.66-0.98, y 0.64-0.96), the top of the pinwheel at y 0.96 (1.01 lifted) |
| its blades | `blades` — the object's part named `blades`, a group whose origin is the hub | turns about its own z axis: 0 to 1080° over the loop, stopped at 0 and 3 turns |
| the streaks | `gust` — `many()`, 6 white bars 0.30 × 0.014 × 0.014 | sweep x 0.02 → 1.57 at y 0.40, 0.57, 0.74, 0.91 and z 0.05-0.13, only while `w` > 0 |
| the leaves | `leaves` — `many()`, 6 flat green spheres 0.05 wide, `userData.flies = true` | travel x 0.05 → 1.50 at y 0.35-0.68 (+0.06 swirl) and z 0.30-0.36, only while `w` > 0 |

## Timing (loop 8.4 s; nothing moves while the strokes draw)

The loop is 8.4 s because her Idle clip is 4.2 s: 8.4 is exactly two Idle cycles, so the clip pose at the loop's end
matches its start.

- 0.0 to 0.8: **rest**: she stands holding the pinwheel out to her side at (0.82, 0.44, 0.18), the blades still
  (`spin` 0), no wind, no streaks, no leaves; she looks at the blades (alive: breath, weight shift).
- **gust 1 (small)**: `w` rises 0.8 to 1.1 to 0.55 and falls 1.5 to 1.9. The streaks sweep and two leaves blow past;
  the blades turn 0 to 0.5 turn (0.9 to 1.9 s); the kanji leans 0.03 rad.
- 1.9 to 2.2: **lull**: no wind, the blades stand at half a turn, the streaks and the leaves are gone.
- **gust 2 (medium)**: `w` 0.75 from 2.2 to 3.2; the streaks and three leaves; the blades turn from 0.5 to 1.4 turns
  (2.3 to 3.2 s); the kanji leans 0.045 rad.
- **gust 3 (the big one, the payoff)**: `w` rises 3.4 to 3.8 to 1 and falls 4.6 to 5.2. All six streaks and the leaves
  swirl; **the blades turn from 1.4 to 2.5 turns between 3.5 and 5.0 s — the fastest stretch of the loop**; the kanji
  leans its whole 0.06 rad.
- 3.6 to 4.0: **she lifts the pinwheel 0.05 u** (her fist 0.44 → 0.49) into the gust and holds it up until 4.8.
- 4.8 to 5.4: she lowers it back to 0.44 as the gust dies.
- **gust 4 (the wind going)**: `w` 0.4 from 5.4 to 6.8; one or two leaves drift by; the blades turn their last 0.5 turn
  (5.4 to 6.8 s) and stop at exactly 3 turns — the pose they started at.
- 6.8 to 7.8: **rest**: no wind, the blades still, she goes on watching them (alive).
- 7.8 to 8.4: everything is at its t = 0 place and pose (`w` 0, `spin` 3 turns = 0, her fist at 0.44, the clip phase
  matched), so the loop ends exactly where it started.

## Goals and checks

- After every change: `check_goals` with card w1370760, goals `plans/qwen/qplans/150-fuku/goals.json`, loop 8.4.
- The four blade goals measure the part named `blades`: still before the wind (0-0.8 s), 120° in the first gust
  (0.9-1.9), 260° in the big gust (3.5-5.0), still again at the end (6.9-8.3). If `blades` cannot be found, the object
  must name its blades group (`blades.name = 'blades'`) — do not edit the object's file, ask for the name in the build.
- The touches goal (0.1-7.6 s) is measured on the blockout against the pinwheel's **box** (0.32 × 0.64 × 0.10), so it
  passes with room; on the built pinwheel her palm must rest **against the stick's surface** (0.0175 u radius), never
  inside the stick. If it fails, `measure` (`what: "gal2 right hand,pinwheel"`) and move the grip point, never the hand
  off the stick.
- The two `moves` goals are her fist's 0.05 u lift (3.6-4.0) and its coming back (4.8-5.4); the reach eases over 0.4 s,
  so the goals start where the lift starts.
- If "nothing passes through the girl" faults with a blade tip near her shoulder (the blades reach x 0.98 at y 0.80 and
  her head is at (1.06, 0.70)), step **her** 0.02 u back (+x) or the pinwheel 0.02 u toward the word (−x); never let a
  blade pass into her body.
- If the pinwheel is cut off at the top of the learner's picture, lower the whole pinwheel and her fist together by
  0.04 u (fist 0.40, hub 0.76); keep the 0.12 u from her fist to the stick's bottom.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-blow$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1370760 --goals plans/qwen/qplans/150-fuku/goals.json --loop 8.4
  --times 0.5,1.5,3.0,4.2,5.0,7.0 --out plans/qwen/renders/150-fuku`, then `node scripts/orbit.mjs w1370760
  --times 1.5,4.2,7.0 --out plans/qwen/renders/150-fuku.jpg`. Ask yourself: would a child see the wind blowing — the
  blades turning, the leaves carried off, the girl watching?

## Lint notes

- idle: the blockout models only the pinwheel, three leaves and the girl, so the layout looks still between the gusts;
  in the built scene the streaks and the leaves pools sweep the whole wind period (0.8-6.8 s) and the girl is alive
  (breath, weight shift, the glance at the pinwheel) from 0 to 7.8 s.

## Commit

`吹く: a girl holds up a pinwheel whose blades whip round in the gusts while leaves blow past (plan 150)`, then the
report as the README says.