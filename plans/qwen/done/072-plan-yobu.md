# Report: 072-plan-yobu (planner run, card w1266440 呼ぶ)

**The idea in one sentence:** a schoolgirl stands beside the word and calls her dog — her hand cupped to her mouth,
three white voice arcs fly from it to the dog, which answers with a happy pose and trots over to her; she calls once
more and it happily trots back home, so the loop closes where it started.

**Why a child gets it:** what is on screen *is* the meaning — she opens her hand to her mouth and calls, the white
arcs (the ")))" of a sound icon) travel from her mouth to the dog, and the dog *comes when it is called*; the second
call sends it home, so the call is the cause of both moves. The payoff (4.6 s: the dog's happy pose, her both hands
up, a burst above the dog) is the moment the calling works.

**What could still look unnatural (for the builder to watch in the renders):**
- the dog is a cube-pet with no head bone: its "answer" is the `gesture-positive` pose and the trot, not a head
  turn; if the pose reads as a shrug rather than joy, the burst and her hands-up carry it.
- the dog's turn keys pass through 360° (its face sweeps past the learner) at 6.3–6.8 and 7.5–7.9: a half-turn while
  it stands. If that reads as a snap or a spin, ease the two turn windows wider (0.5 s) — the goals do not measure them.
- the cupped hand sits at the live `a.at('mouth')` landmark; with the head turned 59–61° toward the dog the fist can
  cover part of her face from some angles. The offsets (0.02, −0.01, 0.05) keep it below the eyes; check `held`-style
  close-ups in the build's inspect run.
- the voice arcs are flat rings in the xy plane: from a side angle they thin to a wire. The seat view (front) is what
  counts; the orbit sheet's side tiles will show them edge-on and that is fine.

**Checks:** `plan_lint`: 0 errors, 0 warnings. `plan_check` (layout on the real models, whole loop):
**## Goals the layout can check: 20 of 20 PASS**, "no measured faults at any moment", "no snaps, the loop ends where
it starts", all four reaches OK (0.20–0.24u against a 0.23u arm). `kit_try` on the real gal2: no snap at 1.2 / 4.6 /
5.7, head turn 59–61° (limit 75°), hips 0u. `npm test`: 78 pass, 0 fail (after the tooling fix below).

**One tooling fix outside the plan files** (committed separately): `scripts/lib/goals.mjs`'s `motionGoal` did not list
`looks`, so inspect.mjs judged a `looks` goal itself and printed a bogus "unknown goal" FAIL even though
`scripts/lib/body.mjs` (`BODY_GOAL`) and `scripts/lib/motion.mjs` (`MOTION_GOAL`) treat `looks` as a motion goal.
Added `g.looks != null` to the list so inspect skips it and motion.mjs checks it, as plan 071's notes assumed.