# Plan report 053: 眼鏡 "glasses; eyeglasses" (card w1577670)

**The idea in one sentence:** an old man takes his round spectacles up with both hands, shows the two rings to the
learner just under his chin, puts them on over his eyes and holds still with his eyes showing through them, then takes
them off again — one action that says "glasses".

**Why a child gets it:** a thing is carried by two hands to a man's eyes and stays there, you can see his eyes through
the two rings, and the rings come off at the end. Nothing else moves: one man, one prop, no camera or glyph motion, so
the only reading available is "he put his glasses on".

**Files:** `plans/qwen/qplans/053-megane/plan.md`, `goals.json`, `layout.json` (blockout, loop 9 s, ramp 0.4).

**What could still look unnatural (the builder must watch these):**
- The wire is thin, so a fist centred on the arm of the frame is the only contact that measures: `touches` passes with
  the fist on the wire (102 of 475 skin points within 0.01u). If the built scene switches to `grip` with the palm
  against the wire, re-check `touches` (≤ 0.02u) and `clear grandpa`.
- The two rims measure 0.1% apart on the picture (they are 0.05u apart in the world); the `apart` goal is set to 0.05
  instead of the wear-face template's 0.5, which no pair of glasses can reach. Widening the rims to make `apart` 0.5
  would put the rings over his temples, and a radius of 0.07 makes the rims touch on screen and fail the goal.
- `big` measures pixels the glasses really draw: wire gives 1% of this two-glyph word's ink, and even a solid plate the
  size of his face would only reach 2.8%. The goal asks 1 (plan-lint warns below 5; the plan says why). Readability
  rests on `sees` and `apart` instead.
- `sees` (his eyes showing) is 61% against a 60% floor: it drops to 55% with a 0.010u wire and to 51% with rings that
  sit closer to the eyes. Keep the wire at 0.007u and the ring centres at ±0.086u.
- The scene has no head motion and no kanji motion on purpose: the blockout has none, and the goals measure the eyes
  and the worn glasses, so a nod or a wobble would have to be re-checked before it goes in.
- Nothing was checked in a headset; the built scene still needs `inspect` (`held.jpg` above all: whether the arms reach
  his ears) and the orbit render.

**Last plan-check:** `## Goals the layout can check: 14 of 14 PASS`, `no measured faults at any moment`,
`PASS moves smoothly: no snaps`, every reach `OK` (the furthest 0.21u against a 0.24u arm). `plan-lint`: 0 errors,
1 warning (the `big` floor, explained above).