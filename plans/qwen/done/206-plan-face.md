# Report: 206-plan-face

## Idea (one sentence)
A man in a blank teal hood that hides his whole face pulls it back over his head with both hands, shakes his hair free, then turns square-on to the learner: eyes, nose and mouth bare.

## Why a child gets it
The face is the only thing that changes: covered at t 0, uncovered and front-on for 1.8 s at the payoff (eyes measured at 78% visible, needs ≥ 60). The hood is big (37% as big as the kanji) and blank, so there is nothing else to read the scene as.

## What could still look unnatural
- The hood bunched at the back of his neck is a keyed prop, not cloth: from the seat it reads as a hood folded back, but a builder should keep its pitch −40° so the dome tips away from the head, or the head tips into it (plan-check caught this twice: hood moved to z −0.40, y 0.52).
- Both hands hold the hood behind his neck through the whole payoff; that is what keeps it from floating, and it may read as him holding it back rather than a loose hood.
- The re-hood (6.8–7.6) is a reset so the loop closes; it is hand-driven and quick, but a child may see it as a second story. The payoff hold (4.6–6.4) is longer, so the face should be what sticks.

## Checks
- `node scripts/plan-lint.mjs plans/qwen/qplans/206-face/plan.md` → `plan-lint: 0 errors, 1 warning` (the `looks` warning is answered in plan.md's Lint notes: the look target is a learner-side coordinate, and a `looks` goal needs a named track).
- `node scripts/plan-check.mjs w1217730 plans/qwen/qplans/206-face/layout.json --goals plans/qwen/qplans/206-face/goals.json` → last Goals line: `## Goals the layout can check: 23 of 23 PASS (2 more only once built)`; no TOO FAR reach, `PASS moves smoothly: no snaps`. The only remaining whole-loop note is `model guy: 77% visible (23% behind the hood)` while the hood is pulled back — the hood covering his head is the point, and the `visible` goal (min 70) passes.
- The last small-move fix was done with `nudge` (hood −0.042u x, +0.042u y; hand targets followed), then copied into plan.md.
- The two `probe` goals are `blockout: true` and will be asked by the watcher on the blockout, and again on the finished scene.

## Files
- `plans/qwen/qplans/206-face/plan.md`
- `plans/qwen/qplans/206-face/goals.json`
- `plans/qwen/qplans/206-face/layout.json`
- `plans/qwen/qplans/206-face/objects.json` (new object `hood`; no library hood exists)
