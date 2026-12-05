# Plan 042: 池 "pond" (card w1421700), scene `q-pond-qp`

> **Plan test (build 047-ike-qplan):** this plan was written by Qwen 4 itself (task 042, then fixed after Opus's plan review), not by Opus. Build it exactly as written. The scene is `q-pond-qp` (a stub now); the card points at it on this branch. Do not look at `q-pond.js` or any earlier plan, report or loop record for this card.

Card: w1421700
Model: qwen4
Reviewer: local
Inspect: --loop 6

A new scene for the word 池 (いけ, "pond"). This plan is checked with the real models before anyone builds it:
`node scripts/plan-check.mjs w1421700 plans/qwen/qplans/042-ike/layout.json --goals plans/qwen/goals/047-ike-qplan.json
--loop 6 --times 0.5,1.25,2.6` — every goal it can check passes, and the two faults it lists are the blockout's own limits
(below, in "What the blockout cannot show"). Read `plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a small round pond of still blue water, tilted so you can see into it, with a duck
floating on it. A fish suddenly leaps clean out of the water in an arc, flips over the pond and slaps back in — splash!
— and rings of ripples run out across the water. Everything in it says "pond": the pool, the duck, the fish, the ripples.

## Code

- `src/effects/vignettes/q-pond-qp.js` holds the scene, exported as `SCENES = { 'q-pond-qp': pond }`; it is already registered
  (`qwen-batch.js`) and the card's recipe already uses `{"type": "q-pond-qp"}`. Start the file with a comment that says the
  scene beat by beat, with its seconds.
- Its catalog line is in `src/effects/vcat-qw.js`. Keep the two models and set the line to:
  `'q-pond-qp': VM(12, '池 (fishOrange, duck): a round pond tilted toward you; a duck floats and bobs on it, an orange fish
  leaps out of the water in an arc and splashes back in, and rings of ripples spread', ['fishOrange', 'duck'])`.
  The 12 is the dc of this plan's pieces (8 of its own + the two models); set it to whatever
  `node scripts/check-piece-costs.mjs vignette "^q-pond-qp$"` measures.
- The recipe under it stays as it is (`material ivory`, `backdrop sky:forest`). The scene must not move the glyph: no
  `stage.glyph`, no stroke offsets.
- `Skills: animate-beats, read-from-the-seat, fix-a-failing-goal`. No person, nothing worn, no verb template — so no
  other skill.

## The pieces (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name in the code | Size | Where |
|---|---|---|---|
| the pond | `pond.name = 'pond'`, one `solidProp` | a disc r 0.42, 0.07 thick (`G.cyl`), plus a stone rim (a `G.torus` R 0.42, tube 0.022) merged into the same mesh so it reads as a basin and not as a blue table top; the water #2f6fa8, the rim #8d8577, the underside darker | the disc's base centre at **(0.62, 0.215, 0)**, tilted **30° toward the learner** (`rotation.x = 30 * D`); its lowest point is 0.005 above the ground line |
| the duck | the model `duck`, `duck.group.name = 'duck'` | height **0.22** (`createModel('duck', { height: 0.22 * u })`); 0.12 wide, 0.25 deep | its feet at **(0.45, 0.355, −0.12)**, turned **20°** (`group.rotation.y = 20 * D`): the back left of the water |
| the fish | the model `fishOrange` | height **0.14**; 0.36 long along its local z by design, **0.42 as measured** on the model, 0.05 wide | its leap, below; pitch it **inside a pivot group at its body's centre**, not at `createModel`'s bottom |
| the rings on the water | `ripple1`, `ripple2`, `ripple3` | `G.torus(0.3 * u, 0.012 * u)`, pale #cfe9f5 | see "the rings" |
| the rings at the landing | `splashRing1`, `splashRing2` | the same | see "the rings" |
| the splash | `splash`, `many(DROP(u, 0x9fd8f0), 12)` from `pieces/kit-things.js` | 12 drops | out of the water at **(0.48, 0.28, 0.08)**, the pool carrying `userData.flies = true` (the rings section) |
| the reeds | `reeds.name = 'reeds'`, one `solidProp` of three blades (`G.capsule(0.012 * u, 0.28 * u)` in #5f8f3a, #4e7a30, #6fa648, splayed 8°, 12° and 5°, 0.30, 0.36 and 0.26 tall) | about 0.1 wide | standing on the ground line at **(1.14, 0, 0.02)**, the right edge of the pond |

- **The water's top face is a tilted plane.** With the pond's base centre at (0.62, 0.215, 0) and `rotation.x = 30°`, the
  top face is at height **y = 0.276 − 0.577 · (z − 0.035)** above the ground at depth z. That is where the duck's feet
  (z −0.12 → 0.365), the fish's leap lane (z 0.08 → 0.25) and the rings sit. Use the formula, not a number you pick.
- **The duck's feet are a hair *under* the water, never above it.** The surface at z −0.12 is 0.365, and the feet are at
  **0.355**, 0.01u below it; the breath (beat 2) and the startle (beat 10) only ever lift it, by at most 0.015, so its
  lowest point stays between 0.01u under and 0.015u over the water the whole loop. Both ends matter: the inspection
  counts a gap over 0.02u as `FLOATS ABOVE` and a skin point deeper than 0.03u as `PASSING INTO`.
- **The fish is never shown under the water.** Between its leaps it is hidden (scale 0), not sunk in the pond, and while
  it is out the pop and the dive keep its whole body — tail and nose alike — clear of the surface (beats 3 and 7).
- Everything sits to the right of the kanji (x 0.2 to 1.2); the kanji and its meaning label stay clear
  (`visible kanji ≥ 95` is a goal).

## The rings (all five the same way)

Each ring is a mesh named in the table above, built as `G.torus(0.3 * u, 0.012 * u)` with `mesh.rotation.x = Math.PI / 2`,
added to a small group placed at the ring's centre on the water with `group.rotation.x = 30 * D` (the pond's tilt), so
the ring lies flat on the surface. Grow it with `mesh.scale.set(k, k, 1)` (`k = R / 0.3`, so the band keeps its width)
and fade `material.opacity`. Never let a ring reach the pond's rim (R 0.38 is the most).

- **The three that are always there** are centred on the pond's middle, (0.62, water, 0.035): `ripple1` lives 0 to 2 s,
  `ripple2` 2 to 4 s, `ripple3` 4 to 6 s, each running R from 0.08 to 0.36 over its 2 s, fading in over its first 0.15 s
  and out over its last 0.4 s. Three lives of 2 s fill the 6 s loop exactly, so the loop closes.
- **The two at the landing** are centred where the fish went in, (0.48, water, 0.08): `splashRing1` from 1.8 to 3.4 s,
  `splashRing2` from 2.1 to 3.7 s, each R from 0.05 to 0.30, fading out at the end.
- **Every ring and the splash are flying effects: set `userData.flies = true` on `ripple1..3`, `splashRing1/2` and the
  `splash` pool** (kit-things' own flying pieces already carry it, so building the pool with its `flies()` is the same
  thing). A torus tilted 30° with the water has its bounding box's bottom 0.18u below the pond's middle, and the
  inspection judges a mesh by that point, so without the flag every ring reads `SUNK INTO pond (gap −0.18u)`.
  `flies` also skips the motion check's snap test, which is what the rings need anyway: a ring appearing at R 0.08 is a
  fade, not a jump.

## The beats (loop 6 s; nothing moves while the strokes draw)

`const A = acts(ctx, t, 6), v = A.v < 0 ? 0 : A.v` — while the strokes are drawing the scene is exactly its v = 0 pose.

1. **0.0, calm.** The duck floats at the back left, `ripple1` already spreading. The fish is hidden.
2. **0.0 to 6.0, the duck breathes.** With its feet already 0.01 under the water (0.355 against the surface's 0.365),
   `duck.group.position.y += 0.01 * (0.5 - 0.5 * Math.cos(2π v / 3))` and
   `duck.group.rotation.z = 0.05 * Math.sin(2π v / 3 + 1)`. A 3 s period, so at 6 s it is where it started, and the bob
   never lifts its feet more than 0.01 over the surface.
3. **0.7 to 0.85, the fish comes out of the water** at x **0.84**, z 0.08 — inside the pond's right edge (the rim is at
   x 1.04): its scale goes 0 to 1 (`pop(fish.group, between(v, 0.7, 0.85), ...)`), so it grows out of the surface
   instead of appearing, and while that k runs its **middle** sits at `y = water(z) + 0.16 * k` — half its measured
   length (0.21) × sin 50° — so the tail stays on the surface as the fish grows out of it. That is the same 0.16 the
   arc below starts from.
4. **0.7 to 1.8, the arc across the pond.** Every number here is the fish's **middle** (the pivot at its body's centre),
   not `createModel`'s bottom: the curve runs through **(0.84, 0.25) at 0.7**, **(0.80, 0.60) at 1.1**, **the apex
   (0.70, 0.63) at 1.25**, **(0.60, 0.56) at 1.45**, **(0.53, 0.42) at 1.7** and **(0.50, 0.385) at 1.8**, which is
   water 0.25 + 0.135 (0.21 × sin 40°), its nose still on the surface as it dives. z stays 0.08 the whole way (the
   layout's straight keys are only a stand-in for this curve). From 0.85 the curve takes over from the pop's lift.
5. **The fish's heading:** its nose leads. It crosses right to left, so `group.rotation.y = -90 * D` the whole leap
   (its long axis is z at turn 0), pitched nose up about 50° as it leaves the water, level at the top of the arc, nose
   down about 40° as it dives — **the pitch about the pivot at the fish's middle**, inside a group that carries the
   position above, never about the model's bottom, or the tail swings under the water while the body is over it.
   Check the signs with `node scripts/look.mjs w1421700 --recipes ... --times 1,1.4` — a fish swimming tail-first is the
   mistake to look for.
6. **`fish.group.userData.flies = true` while 0.7 ≤ v ≤ 1.9** (it is in the air on purpose: without it the inspection
   calls the leaping fish floating above the water), false the rest of the time.
7. **1.8 to 1.9, it goes under:** its scale goes 1 to 0 (`pop` with k = 1 − between(v, 1.8, 1.9)) and while k runs the
   middle moves to **(0.47, 0.25)**, so the nose stays on the surface as the fish shrinks into it. It stays hidden from
   1.9 to 6.0 and before 0.7.
8. **1.8 to 2.6, the splash:** the 12 drops of the `splash` pool fly out of (0.48, 0.28, 0.08), each with its own
   direction — `rand(i, 0)` for the angle round the pond, `rand(i, 1)` for the height (0.08 to 0.16), `rand(i, 2)` for
   the reach (0.04 to 0.14) — up and back on a parabola, all of them back at the water and scaled to 0 by 2.6. The pool
   shows nothing outside 1.8 to 2.6.
9. **1.8 to 3.7, the two landing rings** spread (above).
10. **2.0 to 2.6, the duck startles:** `bump(v, 2.0, 0.6)` lifts it 0.015 and rocks it 10° to one side and back, on top
    of the breath from beat 2 — 0.01 + 0.015 is the most it is ever over the water, inside the inspection's 0.02u.
11. **2.6 to 6.0, calm again**, the breath and the three rings going on.
12. **6.0 is 0.0:** the duck's breath is at the same phase, the three ring lives have handed over cleanly, the fish is
    hidden, the splash is gone. Nothing that moves has a beat that does not come back.

## Goals and checks

- After every change: `check_goals` with card w1421700, goals `plans/qwen/goals/047-ike-qplan.json`, loop 6. Then
  `node scripts/motion.mjs w1421700 --goals plans/qwen/goals/047-ike-qplan.json --loop 6` and hold its timeline
  against the beats above (the fish up at 0.7-1.1, about 0.35; left at 1.0-1.7, about 0.28; down at 1.45-1.8, about
  0.175; Snaps `none`).
- Then `node scripts/seat.mjs w1421700 --goals plans/qwen/goals/047-ike-qplan.json --times 0.5,1.25,2.6`: the pond must
  show at least 40% as big as the kanji (it shows about 150%) with its top turned at least 20° toward the learner (it
  measures 23°), and the duck must be on the picture, above the water and covered by nothing.
- Then the usual: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-pond-qp$"`, and one full inspect run:
  `node scripts/inspect.mjs w1421700 --goals plans/qwen/goals/047-ike-qplan.json --loop 6 --times 0.5,1.25,1.8,2.2,2.6,4 --out plans/qwen/renders/042-ike`,
  then `node scripts/orbit.mjs w1421700 --times 0.5,1.25,2.2 --out plans/qwen/renders/042-ike.jpg`.
- Two faults the blockout lists and the built scene must not have, and for two different reasons:
  - `fishOrange FLOATS ABOVE pond` goes away because beat 6 sets `flies` while the fish is out of the water.
  - `fishOrange PASSES INTO pond`: **`flies` does not clear this one.** The inspection's rests check (FLOATS ABOVE /
    SUNK INTO) honours `userData.flies`; its PASSES INTO check does not look at it at all. It stays away only because no
    part of the fish goes under the surface: the pop and the dive hold its middle half a fish-length above the water
    while it grows and shrinks (beats 3 and 7), and the leap starts at x 0.84 so the pitched tail never reaches past the
    rim at x 1.04. `blockout.js` marks `flies` only on shapes, never on a model, and cannot pitch a model inside a pivot
    group at its body's centre, so the layout still lists the fault; the built scene must not. If `PASSES INTO pond`
    shows up once built, the fish really is under the water.
  - The lone green cylinder `reeds` in the layout is the place and the height of the clump of three blades, not its look.
- Ask before you finish: could a child who has never seen 池 say "a pond"? The water, the duck on it and the fish coming
  out of it are what carry it. If the pond reads as a blue table, deepen the rim or the underside, not the tilt.

## Commit

`池: a fish leaps out of the pond a duck is floating on (plan 042)`, then the report as the README says.