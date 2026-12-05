# Plan 041: 掃除 "cleaning; sweeping" (card w1399790), new scene `q-sweep`, swept like a real person

Card: w1399790
Model: qwen4
Reviewer: local
Verb: sweep
Skills: act-it-out, hold-a-prop, pose-a-person, animate-beats, read-from-the-seat
Inspect: --loop 8

A man sweeps a little heap of dust into a dustpan with a broom held in **both** hands. This card was built before
(plans 037, 039) and passed every goal, but brad saw what no goal measured: the broom stood almost upright and only
crept left in tiny nudges, his body never moved, and the dust slid along as one block, pieces behind the broom
moving with it. This plan is about acting it out like a real person. Read your skill **act-it-out** first: the motion
check now fails all three of those things, and this plan's goals include the `sweep` verb's goals
(`plans/qwen/verbs/sweep.json`: the broom's slant, real strokes out and back, the dust ending on the pan).

Goals: `plans/qwen/goals/041-souji-sweep-real.json`. Start from the stub in `src/effects/vignettes/q-sweep.js`: write the
scene fresh from this plan, not from an older version in git history (those have the faults above).

**The idea a child should get:** a man sweeps the floor: swish, swish, swish, and the little pile of dust is pushed
into the dustpan. Clean!

## Code

- `src/effects/vignettes/q-sweep.js` is a stub: replace it with the scene `q-sweep`, exported as `SCENES`. Start the file
  with a comment describing the scene beat by beat. It is registered and the card uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-sweep': VM(...)`). Keep the description and models; set the cost
  so the cost check passes.
- Examples: `src/effects/vignettes/q-umbrella.js` (`grip` on a long prop each frame), `many()` in
  `src/effects/pieces/kit-things.js` for the dust.

## The man, the broom, the dust and the pan (lengths in u: x from the kanji's right edge, y up, z toward the learner)

Keep everything between x 0.1 and 1.0 (about 1u of room shows right of a two-glyph word).

- **The man:** `actor('guy2', ADULT * u)`, feet at about x 0.66, z 0.05, turned toward the kanji (`rotation.y` about
  −1.05) so the learner sees him three-quarters. `Idle` with his feet planted. His arm is 0.28u: his body has to help
  him reach (lean and turn into each push, skill act-it-out), and you may move his feet a little (x 0.6-0.7) if a hand
  can't reach the handle.
- **The broom** is one `THREE.Group` named `broom` with two named solidProps:
  - `handle`: a cylinder, radius 0.012u, 0.62u long, light wood #c8a070; its own y axis along its length (the `tilt`
    goal measures that axis);
  - `bristles`: a block 0.22u wide (across the sweep, along z), 0.07u tall, 0.07u deep (along x), straw #d8b040, at
    the handle's bottom, its bottom edge on the floor (y 0 to 0.01) while it pushes.
  The handle leans up and back toward his hands at **about 45° off the floor** (35-60° all the time; the goal checks
  every moment), mostly leaning away from the learner (−z) and a little toward him (+x).
- He holds it with **both hands**, every frame `grip` on the handle: the right hand near the top (about 0.5u up the
  handle), the left lower (about 0.3u up). Palms against the handle, never round it (r = 0.012u). The handle passes
  beside his body, never through it.
- **The dust** (`dust`, `many()` of 18 small grey #8a8070 lumps, each about 0.035u): a little heap on the floor in
  front of him, x 0.36 to 0.50, z 0.18 to 0.32, each lump at a fixed spot from `rand(i, k)`. Remember: `many()`
  positions are in the dust group's own space, so multiply offsets by u like everything else.
- **The dustpan** (`dustpan`, blue #3070c0): a flat plate 0.22 × 0.18u with a low back wall 0.08u high and a short
  handle, on the floor at x 0.20, z 0.25, its open edge facing the man (+x), tilted 20° toward the learner so its
  inside shows. It never moves.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle`, the broom at rest, the bristles' front edge just right of the heap (bristles centre x about 0.56).
- 1.0 to 5.0: **four strokes, one a second**. Each stroke: 0.55 s pushing the bristles 0.16u left along the floor
  (centre 0.56 → 0.40, then 0.52 → 0.36, 0.48 → 0.32, 0.44 → 0.28), then 0.45 s lifting them about 0.03u and bringing
  them back 0.12u right (to 0.52, 0.48, 0.44) to start the next one. With each push he leans into it and his chest
  turns a little toward the push, easing back on the return (skill act-it-out, rule 2).
- **The dust moves only when the bristles' front edge reaches it** (skill act-it-out, rule 1): each lump stays where it
  lies until the front edge gets to it, then is pushed along just ahead of the edge, and stays put when the bristles
  go back. Lumps gather along the front edge. A lump pushed past the pan's open edge (x below 0.31) rides up onto the
  pan. After the fourth push (5.0) most lumps are on the pan.
- 5.3 to 5.6: the lumps on the pan sink into it (scale down to 0); 5.4 to 7.0 he stands the broom up beside him, pleased;
  a small sparkle (`burst`) over the clean floor at 5.6.
- 7.0 to 8.0: the broom back to its start pose (lifted, not dragging), and the heap grows back in place (scale 0 → 1
  over 0.6 s), so the loop ends where it started. No snaps.

## Goals and checks

- After every change: `check_goals` with card w1399790, goals `plans/qwen/goals/041-souji-sweep-real.json`, loop 8. Its
  first lines are the realism rules ("nothing slides by itself", "the body works with the hands", "tools go and come
  back") and the verb's goals (slant, strokes, dust on the pan): each FAIL says what moved, when, by how much.
- Hands: if a `touches` goal fails, use the `seat` tool (`touches: "handle:guy2 right hand"`): it says how far and which
  way the handle would have to move.
- When every goal passes: `node --check`, `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-sweep$"`, then
  `review_numbers`. Ask: does he sweep like a real person, and would a child see dust swept into a pan?

## Commit

`掃除: a man sweeps dust into a pan, like a real person (plan 041)`, then the report as the README says.
