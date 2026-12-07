# Build report: 131b-kakeru-build (掛ける, card w1207610, scene `q-hang-up3`)

Built from `plans/qwen/queue/131b-kakeru-build.md` as written. No other plan, report or loop record for this card was
read. **All 17 goals PASS, no snaps, the loop closes; 7 whole-loop fault lines remain, all of them the coat hanging in
the air or the coat's own layers (see "Faults left").** Four things in the plan could not be built as written and are
listed in "Deviations" with the measurements behind them.

## Files changed

- `src/effects/vignettes/q-hang-up3.js` — the stub replaced with the scene (a comment on top describes it beat by beat).
- `src/effects/vcat-qw.js` — the `'q-hang-up3'` line: description kept, models `['gal3']`, cost `pdc('gal3') + 5`
  (the coat's three draw calls and the stand's two, as the plan says; the peg merges into one).
- Nothing else. `plans/qwen/renders/131b-kakeru-build.jpg` is the orbit sheet (six angles, t+0.5 and t+1.5).

## What is on the card

A woman (`gal3`, ADULT, at x 0.70, z 0.06, turned −20°) stands right of a wooden coat stand (base r 0.12u, post
r 0.022-0.026u, 0.74u tall, at x 0.44 z −0.24) with a brass peg (r 0.013u, 0.22u out toward the learner from z −0.21,
its front end turned up 0.035u) at (0.44, 0.63, −0.21). Her red coat is the library object `coat2` at 1.04 inside a
holder whose origin is its loop (the object shifted down 0.448u), so the scripted place **is** the loop and the swing
turns about the peg, not the hem — the layout's `"pivot": [0, 0.448, 0]`.

Loop 8 s, beats exactly as the plan lists them (`timeline(v, { up: [1.0, 0.9], down: [1.9, 0.6], lift: [6.4, 0.5],
down2: [6.9, 0.5], off: [2.5, 0.4], on: [5.0, 0.4], s1: [2.5, 0.6], s2: [3.1, 0.6], s3: [3.7, 0.6], s4: [4.3, 0.6],
s5: [4.9, 0.5] })`, no `between` anywhere: every beat is back at 0 by 7.4, so the loop closes on its own):

| v | what happens | measured |
|---|---|---|
| 0-1.0 | Idle, her right hand already on the loop at (0.44, 0.58, −0.20) below the peg, breathing and a weight shift, her eyes on the coat (`alive` look at the peg, 0.8-2.6 and 2.9-5.3) | the seat measures her hand touching the coat from t+0.2 |
| 1.0-1.9 | the lift: the loop rises 0.10u to 0.68, above the peg, her torso yawing −0.12 rad toward the stand (`turn('Torso', 0, -0.12, 0)`, easing in and out over 0.4 s inside 1.0-2.5) | the coat moves up 0.1u (goal ≥ 0.06) |
| 1.9-2.5 | onto the peg: the loop drops 0.06u to 0.62, the peg inside the ring, the hem at 0.17 | the coat moves down 0.06u (goal ≥ 0.03) |
| 2.5-2.9 | she lets go (`grip` k 1 → 0), the torso back to 0; from 2.5 on nothing holds the coat | the hand falls to her side (0.37u down over 2.1-3.3 as it leaves the loop and drops) |
| 2.5-5.4 | the swing about the loop: −12° at 3.1 (the hem toward the learner), +8° at 3.7, −5° at 4.3, +2.5° at 4.9, 0° at 5.4 and still from then; her head follows the peg and dips once (`turn('Head', 0.22 * inOut(v, 4.4, 0.5, 4.9, 0.4))`) | the coat turns 12° between 2.5 and 3.1 (goal ≥ 10); still from 5.4 (≤ 0.01u, ≤ 1°); her face up to 32° off the peg (goal ≤ 60°) |
| 5.0-6.4 | her hand eases back onto the loop, on by 5.4; the coat stays hung and still | touching again from t+5.4 |
| 6.4-7.4 | she takes it down: the loop lifts to 0.68 by 6.9 and comes back to 0.58 by 7.4 | up 0.06 then down 0.1 |
| 7.4-8.0 | Idle exactly as at t 0; her reach runs to 8.0 so the hand never drops to the clip at the wrap | no snap through the wrap |

Her hand is `a.grip('R', <the coat's live loop point>, TOWARD = (0,0,-1), 0.032 * u, k)` every frame while k > 0 —
the palm against the ring's front, never inside it, and the coat's place is scripted from the loop point, so nothing is
`a.hold`'d.

## Checks (in the order the task lists them)

- `node --check` on both changed files: silent.
- `npm test`: 90 tests, 89 pass, 1 skipped (no ffmpeg), **fail 0**; content check ok (855 cards: 282 kanji, 573 words);
  deck n5 855 recipes, **0 pairs at or above 0.72**; recipe check ok.
- `node scripts/check-piece-costs.mjs vignette "^q-hang-up3$"`: **736 recipes, 0 cost mismatches**. The card's whole
  effect builds at 24 draw calls, 2 point lights, 0 particles (budget 160 / 3).
- `node scripts/motion.mjs w1207610 --goals plans/qwen/qplans/131-kakeru/goals.json`: **Snaps: none** ("everything moves
  smoothly, through the wrap and the strokes finishing"), **11 of 11 motion goals PASS**. The beat timeline lines up
  with the plan's list within 0.2 s: the coat up over 1.2-1.7 (beat 1.0), down over 2.07-2.33 (beat 1.9), tipping over
  2.57-4.73 (beats 2.5/3.1/3.7/4.3/4.9), the hand back up over 5.0-5.63 (beat 5.0), up over 6.43-6.8 and down over
  6.97-7.37 (beats 6.4 and 6.9), the head over 4.43-5.7 (beat 4.4).
- `check_goals` w1207610, goals `plans/qwen/qplans/131-kakeru/goals.json`, loop 8: **17 of 17 PASS**, code check on the
  scene 0 errors 0 warnings. The two picture questions are the plan's `probe` goals: they need a vision model and the
  watcher asks them once every measured goal passes, which is now the case (all 15 measured goals pass).
- `node scripts/orbit.mjs w1207610 --out plans/qwen/renders/131b-kakeru-build.jpg`, and I looked at it: from the front
  the word 掛ける stays in view with the scene to its right, the red coat reads as a coat (collar, buttons, sleeves)
  hanging on its stand with its hem clear of the floor, and the woman beside it reaching for the loop.
- `seat` at t+0.5, 2, 3.2, 4.4, 7 (kanji x 32.4-65.7 on the picture): the woman 69.7-79.8 (136% of the kanji's height,
  100% visible), the coat 67.7-73.8 (64-65% of the kanji's height, 43-46% as big as the kanji against the 15% goal,
  92-99% visible), the stand and the peg on the picture inside her box while her arm is out to the coat (the peg alone
  from t+3 on, when her hand is down). Her hand to the coat: touching at t+0.2-1.0 (16-47 of 475 skin points within
  0.01u) and at t+5.4-6.3, 0.004u at t+3.2 and t+7 where she is not holding it.

## Deviations (numbers the plan could not be built with as written)

1. **The coat's loop is at z −0.20, not −0.16.** The plan's Timing prose says −0.16 for every key, but its own hang note
   says "the loop's middle is at the peg's axis (0.44, 0.63, **−0.20**)" and every coat key in `layout.json` is z −0.2;
   the −0.16 is the *hand's* point (`layout.json`'s reach targets are (0.44, y, −0.16), 0.04 in front of the loop).
   Built at −0.16 as the prose reads, `clear: gal3` FAILED at t+1 to t+3 and t+5.5 — her resting right hand (measured
   at x 0.63, z −0.09 when the arm hangs) and forearm sat inside the coat's slab, 22-24 skin points inside the back mesh
   and 10 inside the front one, which is exactly what the plan's own reach note warns about ("at x 0.62-0.69 the resting
   hand and elbow clip the coat"). At −0.20 (the layout's key, the ring's back 0.005u into the post's face, on the rod's
   root) the coat clears her arm at every moment and `clear: gal3` PASSES. The coat's back slab does touch the post by
   ~0.016u, which is where a hung coat meets a stand and is invisible from the seat (the coat is in front of the post).
2. **The grip radius is 0.032u, not the plan's 0.024u.** At 0.024u ("the loop's own radius, so the palm rests on the
   ring's front") her right *forearm* passed into the coat's front-top corner during the lift: `clear: gal3` still
   FAILED at t+1.5 with 5 skin points near LowerArmR. At 0.032u the palm sits a hair further off the ring, the forearm
   is clear at every moment, and both touch goals still pass (touching, 16-47 skin points within 0.01u, gap ≤ 0.015u).
   Two tries, as the README allows.
3. **The catalog's models list is `['gal3']`, not `['gal3', 'coat2']`.** `models` is a list of GLB names that
   `loadModelsFor` feeds to `loadModel` (`src/effects/models.js`), which rejects anything not in `model-list.js`: with
   `'coat2'` in it the card never built at all (`Error: unknown model coat2` — inspect then reports the misleading
   "card never got ready"). `coat2` is an object-library object (`pieces/objects/`), the same as `bus2` in `q-wait3` and
   `shower-column` in `q-shower3`, and both of those lines list only their person. The cost still counts the coat's
   three draw calls (`pdc('gal3') + 5`), so the cost check is unaffected.
4. **Imports**: `acts, timeline, inOut` only — `bump` was not needed and `between` would only paper over a beat that
   does not return to 0; every beat does, so the loop closes without it (motion: no snaps, the end meets the start).

One thing built as described but worth naming: the swing is `hanger.rotation.x`, i.e. the coat pitching about its loop
in the plane facing the learner (−12° at 3.1 puts the hem toward the learner, as the Timing prose says). `layout.json`
calls the same key `roll`; the pitch reading is the one the prose and the `turns` goal describe.

## Faults left (7 lines over the whole loop, none of them a goal)

- `mesh white/black (the coat's lining and collar) FLOATS ABOVE the stand (0.22u)` and `FLOATS ABOVE the ground line
  (0.2u)`, `mesh black FLOATS ABOVE the stand (0.16u)` — the coat hangs: its hem is 0.17-0.20u above the floor while it
  is on the peg, which is the meaning of the card. It cannot rest on anything without stopping being 掛ける.
- `mesh peg FLOATS ABOVE the coat's collar (0.24u)` — the peg is a horizontal rod on the post at y 0.63; nothing is
  under it but the coat hanging below.
- `mesh black / brown-red / white-black SUNK INTO each other (−0.36 to −0.4u)` at t+3.5-5 — the coat's own layers
  (back slab, body, lining) overlap while it swings: `coat2` builds a layered garment whose parts sit a couple of
  centimetres apart in z, so one part's lowest vertex is inside another's box once it turns. It is the library object's
  geometry, not a number I can move, and the plan's Lint notes list "the coat overlapping itself while it swings" among
  the artefacts it expects.

I did **not** set `userData.flies` on the coat to silence them: the flag also takes the coat out of the
bodies-passing-through scan (`scripts/lib/inspect-page.mjs`), which would blind the goal this plan cares most about
(`clear: gal3`, her arm through the coat's slab) — the very fault that was real here before the two fixes above.

## What nobody can check from here

- The two picture questions (`the coat reads as a coat on its own` at t+2, `the payoff` over t+1.2/3.2/4.4) are not
  answered: they need `scripts/probe.mjs` with a vision model, which the watcher runs.
- The headset: how the swing reads in motion, whether her reaching arm hides the peg at t+0.5 (the seat says the peg's
  box sits inside hers on the picture while her arm is out), and whether the coat's hem clearing the floor by 0.18u
  reads as "hung" rather than "floating".