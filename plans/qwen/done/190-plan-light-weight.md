# Report: 190-plan-light-weight

## What I changed
Wrote the plan (no scene code): `plans/qwen/qplans/190-light-weight/plan.md`, `goals.json`,
`layout.json`, `objects.json`. Idea: gal2 holds a big feather (new object `big-feather`, shown 4x) low
in her right hand; at 2.6 s she lets go and it floats up to (0.55, 1.15, 0.28) while she looks up and
leaps 0.22u, arms up; it drifts back down to her hand by 5.3 s. A grey stone sits still beside her as
the heavy contrast.

## Why a child gets it
A feather floating up out of her hand while a stone never moves is "light" at a glance; her hop says
"feeling light".

## What could still look unnatural
- The feather held in the blockout covers ~22% of her legs, so `visible: gal2` min 85 fails at 78-80%
  while held (four layout tries documented in plan.md's "Known open item"). The built grip (shaft near
  its left end, vane hanging to the learner's left) may fix it; the goal is kept at 85 for the builder.
- The feather's fast return (1.15u to 0.34u between 4.6 and 5.3 s) is a drift, not a slow fall; if it
  reads as dropping, slow the 4.6-5.3 key.
- The hop's FLOATS ABOVE fault at t+3 to t+3.4 is the leap itself, wanted.

## Checks
- `plan_lint`: 0 errors (2 warnings, both answered in plan.md Lint notes: idle rest, rests).
- `plan_check` (last run, on the committed layout): all 4 reaches OK, no snaps; Goals: 21 of 22 PASS
  (2 BUILD probes), the only FAIL being `visible: gal2` above. Full line: "## Goals the layout can
  check: 21 of 22 PASS (2 more only once built)".
