# Report: 197-plan-busy

## Idea

A woman writes at a desk; the phone rings, so she grabs it with her free hand and talks while her
other hand keeps writing — two jobs at once, with a clock on the wall.

Why a child gets it: one hand is on the phone at her ear and the other never leaves the paper. Doing
two things at the same time because a third thing (the ringing phone) demands attention is what busy
looks like. The payoff (phone at her ear, pen still moving, 3.4-5.2 s) is the last thing that matters
before she hangs up and goes back to writing.

## Checks

- `plan-lint`: **0 errors, 0 warnings**.
- `plan-check` (last run): **Goals the layout can check: 21 of 21 PASS** (2 more only once built:
  the two picture probes). No TOO FAR reach (both hands OK: left 0.28u, right 0.27u against a 0.28u
  arm), no snaps, loop closes. Faults: one note only — at t+3.6 to t+4.75 she measures 84% visible,
  13% behind the phone held in front of her toward the learner; the `visible` goal passes as close
  enough and the plan says explicitly not to chase 85% by moving the phone behind her.
- `guess_meaning` on the three ideas: idea 1 **PICKED** (chosen over the judge's own guesses, both
  times); idea 2 LOST (reads as "waiting" — dropped, as planned); idea 3 GUESSED but scored lower.

## What could still look unnatural

- The phone is shown at 4x real size (needed: at 2x it measured 2.51% as big as the kanji against the
  8% floor; at 4x it measures ~21%). It is still held by its middle against her ear, but a builder
  should double-check the fist does not sink into the phone's face in the built scene (`clear: gal2`
  skips a fist on a held thing in plan-check).
- Her left hand writes from t+0.5 to t+7.4 with no break; the `write` gesture wiggle has to sell it.
  If it looks frozen, split the writing into two reaches with a short rest — but then the
  `touches: paper` window [1.0, 7.0] must shrink with it.
- The clock is static decoration (`wall-clock2`, setting). The busyness comes from the phone and the
  writing, not from moving clock hands; a spinning minute hand would help but the library object has
  no animated hand in the blockout.
