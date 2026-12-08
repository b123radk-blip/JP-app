# Report: 167b-suu-build.md

## What I changed

- `src/effects/vignettes/q-inhale.js`: replaced the stub with the scene, built exactly as plan 167 says — a `guy` at
  ADULT height, feet x 0.40 / z 0.14, turned 22°, `Idle` + `alive` every frame; six pale (`0xe4f4ff`) bars (0.14 x
  0.045 x 0.045 u, `rotation.z = 0.22`) in a group named `air` (every mesh named `air`, `userData.flies = true` on the
  group and each mesh) whose origin sits at the fan's middle and slides 0.13u toward him during the inhale; each streak
  travels from its start to 0.10u short of `who.at('mouth')` (computed from the model every frame, converted into group
  space) and shrinks to nothing there; both hands reach to chest height with `handTo` at the plan's world points
  (converted with `group.localToWorld`, since the effect group sits at the kanji's height); chin lift, torso tip-back
  and the gaze ramp as planned; `air` hidden outside 1.2-4.4 so the loop closes.
- `src/effects/vcat-qw.js`: the catalog line is now
  `VM(pdc('guy') + 6, '吸う (guy): a man stands right of the word and takes a deep breath in: pale streaks of air stream in from the right and vanish at his face while his hands rise to his chest, his shoulders lift and he tips back, then he holds the full breath still before settling', ['guy'])`.

Deviations from the plan's literal numbers, all inside the code the plan gave (each one fixed a failing goal or a code
error; see Checks):

1. **Imports**: the plan says `between, smooth` come from `./timeline.js`, but `between` lives in `./helpers.js` and
   `smooth` in `../pieces/util.js` (timeline.js imports it but does not export it). I imported them from where they
   actually are.
2. **`kSlide`**: the plan's `inOut(v, 1.2, 2.9, 4.4, 4.9)` failed the code check ("back at 0 only at 9.3 s, after the
   loop's 7 s"). I used `inOut(v, 1.2, 1.7, 4.4, 0.5)`: the fan still eases up to its full 0.13u slide by 2.9 and
   returns to 0 while the streaks are hidden, before the wrap. The `moves: air` goal passes (0.13u left).
3. **Streak windows**: the plan says every streak is gone by 2.9; with `1 - kI` scaling the fan was already under the
   `big` goal's 6% at t+2.5 (measured 1-3%) and the `sees` goal failed at t+2.9 (0% showing). I staggered each streak's
   end to `3.0 + 0.1 i` (all gone by 3.6, still inside the hidden window from 4.4) and made the shrink `1 - kI²`
   (slow at first, fast as it reaches his face — the streaks still visibly shrink into him and never appear beyond
   his face). Both goals then pass.
4. **`kLook`**: `inOut(v, 1.4, 1.4, 2.9, 0.1)` left the face 51° off the air at t+1.6 (goal needs ≤ 45°); I used
   `inOut(v, 1.3, 0.5, 2.9, 0.1)` (full gaze by 1.8, still eased in and out). Now 17° off at worst.
5. **Hold windows**: the plan's torso/head lines use `until 2.6/2.9`, but its payoff section says everything holds
   until 3.9 and settles over 3.9-4.6. I used `inOut(v, ..., 3.9, 0.4)` for both (back to 0 by 4.3), matching the
   payoff table; the `still` goal passes (0u drift, 5° turn).

## Where I left the plan, and why

Nowhere — every goal passes and the scene is built as described. The only judgement calls are the five numbered
adjustments above, each forced by a goal or the code check, and noted there.

## Checks (paste the real last lines of each)

- `node --check` on both changed files: prints nothing (OK).
- `npm test`: `ℹ pass 90 / ℹ fail 0`, `content check ok: 855 cards ... recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-inhale$"`: `751 recipes, 0 cost mismatches`.
- `check_goals` (final run, with the plan's goals file, loop 7): **All checks: 16 of 16 PASS**. The Goals lines:
  - PASS the learner sees the man: 14 moments, e.g. t+0: 100% visible (needs ≥ 85)
  - PASS the learner sees the word: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  - PASS the stream of air shows big: 3 moments, e.g. t+1.5: shows 18% as big as the kanji (needs ≥ 6)
  - PASS nothing passes through the man: 14 moments, e.g. t+0: nothing passes into it
  - PASS moves smoothly / joints / alive / nothing slides / body with hands / tools come back (6 motion goals)
  - PASS the air streams in toward him, not away: air moves left 0.13u (needs ≥ 0.1)
  - PASS his hands rise with the breath: guy right hand moves up 0.26u (needs ≥ 0.08)
  - PASS he holds the breath in, still: drifts up to 0u and turns up to 5° (needs ≤ 0.02u, ≤ 10°)
  - PASS he settles back down: guy right hand moves down 0.25u (needs ≥ 0.05)
  - PASS he watches the air come to his face: face up to 17° off air (needs ≤ 45°)
  - PASS the learner sees the stream of air: t+1.6: 100% shows (needs ≥ 50)
  - PASS code check: 0 errors, 0 warnings
  (the two `probe` goals in the goals file are answered by the watcher's picture probe, not by check_goals; they are
  listed in the file and left to it.)
- `motion` (loop 7): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`. The beat
  timeline matches the plan: hands up t+0.77-1.87 (plan 0.9-1.6, the reach eases in over 0.4 s), gaze turn 0.73-2.8
  and settles 3.93-4.5, hands down t+4.97-5.4 (plan 5.0-5.5), no streak motion listed because they are air on purpose.
- `seat` at 0.5/1.8/2.2/3.4/5.2: kanji and guy 100% visible at every moment; at t+1.8 the fan shows 9.6% box area
  (18% at t+1.5 per the goal), at t+2.2 7.1%, at t+3.4 the streaks are down to slivers at his face (the held moment),
  at t+5.2 gone. No overlaps except 4% air-over-guy at t+2.2 (the streaks passing near his shoulder by design).
- `inspect` (`--loop 7 --times 0.5,1.8,3.4,5.2`, with the goals): `## Goals: 4 of 4 PASS`, `No measured faults` at
  every moment; hands at chest height (right 0.2u from left shoulder, left 0.11u from right shoulder), guy touches
  the ground line.
- `orbit`: rendered to `plans/qwen/renders/167-suu.jpg` (six angles, t+1.8 and t+3.4).

## What I see in the render (each of the six views, one line each, and any fault left)

- front: the man right of 吸う with both hands up at his chest and six pale streaks slanting down-left toward his face; at t+3.4 the streaks are gone and he holds it. Clean.
- right side: the man from his right, hands raised, the streaks edge-on behind his head; the review camera's guide wires cross the tile (not scene geometry). Clean.
- top: birds-eye; the fan and the man sit right of the word, nothing collides; guide wires again. Clean.
- back-left: from behind, the streaks still point at his head and his hands stay up. Clean.
- front-right: the full word plus the man and the fan — the scene reads beside the word without covering it. Clean.
- low front: same read from below; the man is fully in the picture. Clean.
- Learner-seat pictures (inspect): t+1.8 shows the streaks clearly between the man and the frame edge; t+3.4 shows the held breath with the streaks vanished at his face. No fault left.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last inspect run lists no POSSIBLE FAULTS section at all — every moment says `No measured faults`:

> `No measured faults. Still look at the pictures: the numbers cannot see everything.` (at t+0.5, t+1.8, t+3.4, t+5.2)

What each moment confirms: the guy touches the ground line at every moment (no float, no sink); no body passes into
anything; his right hand rests 0.2u from his left shoulder and his left hand 0.11u from his right shoulder at chest
height (the plan's reach points, empty hands); the air streaks are in the air on purpose (`flies`, never touching the
ground or his body); guy and kanji are 100% visible from the seat at every moment. Nothing is left.