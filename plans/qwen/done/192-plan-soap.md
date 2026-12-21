# Report: 192-plan-soap

## Idea

gal2 holds a big pale-yellow bar beside her body and rubs it with her other hand; bubbles gather around
her hands and swell big at 4.4 s.

Why a child gets it: a bar that makes bubbles when you rub it *is* soap — the bar (shown 5.5x, like a
picture book, pitched 25° so its stripe and top show) is the thing on screen, and the bubbles are the
result of rubbing it.

## What could still look unnatural

- The one goal that does not pass in plan-check is `her eyes show` (52-58% vs min 60): turning her head
  toward the bar puts her own hair/arm in the eye rays. Recorded in plan.md's "Known limit": try
  `alive(..., lookK: 0.6)` in the built scene, then re-measure; do not lower the goal.
- The two `probe` picture questions are BUILD-only (asked once built).
- The built bubble pool must stay at least 0.02u clear of her skin (plan says above/sides of the bar, not
  inside the fists) or the whole-loop scan will list PASSES INTO faults that the layout's single
  representative bubble cannot show.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/192-soap/plan.md` → `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1382590 plans/qwen/qplans/192-soap/layout.json --goals plans/qwen/qplans/192-soap/goals.json`
  → `Goals the layout can check: 17 of 18 PASS (2 more only once built)`; every reach OK (worst 0.28u
  against a 0.28u arm); `moves smoothly: no snaps`; `Faults measured over the whole loop: no measured
  faults at any moment`. The only FAIL is `her eyes show` (above).
