---
name: animate-beats
description: Turn the plan's beat list into motion (timeline, easing, clip changes, the loop closing on itself) and fix snaps. Use for every scene you build or change, and whenever the motion check lists a snap or a beat comes at the wrong time.
---

# Animating the beats

## Write the beats exactly as the plan lists them
- One beat per plan line, same seconds: `const T = timeline(v, { lift: [1.0, 0.7], open: [2.3, 1.0, 'out'] });`
  then use `T.lift` (0 -> 1) to drive the move: `lerp(start, end, T.lift)`. Never invent your own clock.
- Something that changes and must come back (glasses on then off, a door open then shut):
  `inOut(v, at, dur, until, back)` from timeline.js: 0, eases to 1, holds, eases back to 0.
- A one-off bounce or flash: `bump(v, at, dur)`. An impact shake: `wobble(v, at)`.
- Nothing faster than about 0.3 s: a learner can't follow it.

## The loop must close
The action repeats every `loop` seconds. The last frame (v just under loop) must look like the first (v = 0).
- Every beat that moves something must have a matching beat that brings it back BEFORE the loop ends.
  `between(v, 2.2, 3)` alone stays at 1 to the end and jumps back to 0 at the wrap: that's a snap.
- `pre` (the strokes still drawing): show the scene exactly as it is at v = 0, or the scene jumps when the strokes finish.
  `const v = pre ? 0 : A.v` is the safe default.
- Clip changes jump the feet: never switch `pose('Walk')` to `pose('Idle')` in one frame. Blend over ~0.25 s:
  `a.poseBlend('Idle', t, 'Walk', v - 4, k)` with k easing 0 -> 1 (and back) around the switch.
- Something that must vanish and come back (a thrown ball, a person walking off): fade it, scale it to 0 with `pop`, or
  move it outside the picture first. Only then move it back.

## Random-looking things (rain, sparkles, crowds)
Use `rand(i, k)` from timeline.js: a fixed number in [0, 1) per thing i, with a different k for each use
(`x = rand(i, 0)`, `z = rand(i, 1)`, `phase = rand(i, 2)`). Never `Math.random`, and never take x, z and the phase
from one number: the drops line up on one diagonal (plan 025).

## Units: convert once
`u` is the kanji's height in world units. A number from the plan "0.3u" becomes `0.3 * u` once. A value you already
got in world units (from `a.at(...)`, `a.local(...)`, a prop's `position`, `B.maxX`) must NOT be multiplied by u or
have B.maxX added again (plans 026 and 030 both did this: the rain missed the umbrella and the key's grip was 3x off).

## Check it
1. `motion` tool: the beat timeline. Hold every line against the plan's beat list: right thing, right time (±0.2 s),
   right direction. A beat missing from the timeline didn't happen.
2. The Snaps section must say `none`. For each snap: the line names the part and the moment; find the value in your code
   that changes at that moment and ease it (above). "at the loop's wrap" = something doesn't come back.
3. `check_goals` again: the plan's `moves` / `turns` / `still` goals and "moves smoothly" must PASS.
