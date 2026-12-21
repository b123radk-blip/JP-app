# Report: 190-plan-light-weight

## What I changed (round 2)
Fixed the two problems from the round-1 plan-check, no scene code. The feather is now held at
(0.42, 0.38, 0.21), turned 15° toward the learner, and rises up and to the learner's left to
(0.28, 0.95, 0.26) at 2.6 s instead of across her torso; it comes back down the left side via
(0.30, 0.80, 0.26) at 5.0 s. `visible: gal2` now passes at every moment (86% at t+0, was 78-80%).
The `looks` goal window was shortened to [1.2, 2.2] (0.4 s before the layout gaze eases out at 2.8)
and now passes at 9° worst. plan.md was rewritten to match the new keys (nine flight keys, grip
targeting the live flight point, stone at bottom middle (1.05, -0.01, -0.22)).

## Why a child gets it
A feather floating up out of her hand while a stone never moves is "light" at a glance; her hop says
"feeling light".

## What could still look unnatural
- The only plan-check fault left is the hop itself: `FLOATS ABOVE` for gal2 at t+3 to t+3.4, gap
  0.22u, exactly the leap height the leap goals require (≥ 0.2u). It is intended, documented in
  plan.md, and must not be "fixed" by lowering the hop or switching to the `Jump` clip (tried:
  snap at the clip switch, leap `moves` goals read 0u, feather through her head).
- The feather's descent (1.15u to 0.38u between 4.6 and 5.3 s) is a drift, not a slow fall; if it
  reads as dropping, slow the 4.6-5.3 keys.

## Checks
- `plan_lint`: 0 errors (2 warnings, both answered in plan.md Lint notes: idle rest across the wrap,
  rests).
- `plan_check` (final run): all 4 reaches OK, no snaps; Goals: 22 of 22 PASS (2 more only once built).
  Full line: "## Goals the layout can check: 22 of 22 PASS (2 more only once built)".
