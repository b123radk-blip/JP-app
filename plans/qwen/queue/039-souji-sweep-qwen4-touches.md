# Plan 037: 掃除 "cleaning; sweeping" (card w1399790), new scene `q-sweep`

> **Blind rerun (039-souji-sweep-qwen4-touches):** the same plan as 037-souji-sweep, to measure the builder kit (tag "touches"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1399790
Model: qwen4
Reviewer: local
Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat
Inspect: --loop 8

A card nobody has built before. A man sweeps a pile of dust into a dustpan with a broom held in **both** hands. This plan
is in words, with **goals** in `plans/qwen/goals/039-souji-sweep-qwen4-touches.json` (position, motion and seat goals). Read
`plans/qwen/CHEATSHEET.md` first and use your tools (`check_goals`, `motion`, `seat`, `measure`, `try_value`). The
layout is checked with the real man (`plans/qwen/layouts/037-souji-sweep.json`; there the broom is only its head).

**The idea a child should get:** a man sweeps the floor: push, push, push, and the little pile of dust slides into the
dustpan. Clean!


**Grip goals in this run are `touches`** (new): the gap from the hand's skin to the prop's surface, at most 0.015u, at every
moment of the window. Check them with the `seat` tool (`touches: "handle:guy2 right hand"`): when one is off it says how far and which way
the prop would have to move to meet the hand. Hold the prop there (`grip` + `hold` with the right radius), not just near.

## Code

- `src/effects/vignettes/q-sweep.js` is a stub: replace it with the scene `q-sweep`, exported as `SCENES`. Start the file
  with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-sweep': VM(...)`). Keep the description and models; set the cost
  so the cost check passes.
- Examples: `src/effects/vignettes/q-umbrella.js` (`grip` on a long prop each frame), `many()` in
  `src/effects/pieces/kit-things.js` for the dust.

## The man, the broom, the dust and the pan (lengths in u: x from the kanji's right edge, y up, z toward the learner)

There is only about 1u of room right of this two-glyph word: keep everything between x 0.1 and 1.0.

- **The man:** `actor('guy2', ADULT * u)`, feet at x 0.72, z 0, turned toward the kanji (`rotation.y = −1.05`, about
  60°), so the learner sees him three-quarters. His arm is 0.28u. `Idle` all loop (feet planted).
- **The broom** is one `THREE.Group` named `broom` (pivot: the bottom of the handle) with named solidProps:
  - `handle`: a cylinder, radius 0.012u, 0.62u long, light wood #c8a070;
  - `bristles`: a block 0.22u wide (across the sweep), 0.07u tall, 0.07u deep, straw #d8b040, at the handle's
    bottom, its bottom edge on the floor (y 0 to 0.01) while it pushes.
  The handle leans back up toward him at about 55° from the floor.
- He holds it with **both hands**, every frame `grip` on the handle: the **right** hand near the top (about 0.5u up
  the handle, hand at about (0.66, 0.55, 0.12)), the **left** hand lower (about 0.3u up, hand about (0.60, 0.38, 0.15)).
  The palms against the handle, never round it (r = 0.012u). The handle passes beside his body, never through it.
- **The dust** (`dust`, `many()` of 18 small grey #8a8070 lumps, each about 0.035u): a little heap 0.16u wide on the
  floor in front of him, starting at x 0.50, z 0.25 (each lump at a fixed spot in the heap from `rand(i, k)`).
- **The dustpan** (`dustpan`, blue #3070c0): a flat plate 0.22 × 0.18u with a low back wall 0.08u high and a short
  handle, on the floor at x 0.22, z 0.28, its open edge facing the man (toward +x), tilted 20° toward the learner so its
  inside shows.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle`, the broom held at rest, bristles on the floor just right of the dust.
- 1.0 to 5.0: **four pushes**, one a second. Each: 0.6 s pushing the bristles along the floor toward the pan (−x),
  moving the dust heap with them 0.065u (the heap moves only while the bristles touch it), then 0.35 s lifting the
  bristles 0.03u and bringing them back to just right of the heap. His arms follow the handle (the grips do that); he
  leans into each push a little (`lean`, small).
- After the fourth push (5.0) the heap is on the pan; 5.0 to 5.4 the lumps sink into it (scale down to 0: they are in
  the pan).
- 5.4 to 7.0: he stands the broom up beside him (the bristles lift, the handle nearly upright), one hand on it,
  pleased; a small sparkle (`burst`) over the clean floor at 5.6.
- 7.0 to 8.0: the broom back to the start pose, and the dust heap grows back in place (scale 0 → 1 over 0.6 s), so the
  loop ends where it started. No snaps (the `motion` tool tells you).

## Goals and checks

- After every change: `check_goals` with card w1399790, goals `plans/qwen/goals/039-souji-sweep-qwen4-touches.json`, loop 8.
- "Nothing passes through him" checks the broom against his body and his hands against the handle. If it FAILs, `measure`
  his hands and the handle at the failing moment and move the grip point or turn the palm.
- Floor things are seen nearly edge-on: if the dust or pan `sees` goal fails, make them taller or bring them toward the
  learner (z), don't shrink anything.
- When every goal passes: `node --check`, `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-sweep$"`, then
  `review_numbers`. Ask: would a child see a man sweeping dust into a pan?

## Commit

`掃除: a man sweeps dust into a pan (plan 037)`, then the report as the README says.
