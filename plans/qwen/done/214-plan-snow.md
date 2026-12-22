# Report: 214-plan-snow

## Idea (one sentence)
A shiba trots through falling snow, gets dusted white on its back, head and tail, shakes hard and sends the snow
flying in rings, then trots back, dusted again.

Why a child gets it: white flakes fall everywhere and the dog visibly collects white on itself, then shakes it off —
the whole scene is snowfall. The winning rough scene (idea 2) was kept: same staging, same ending.

## What I changed
Kept the winner's staging (shiba h 0.5, x 0.25 to 0.95, shake roll ±12° at 3.6-5.0, trot back, Idle close) and made
it exact: Idle clip at 0-0.3 so the loop opens on the clip it closes on; snowHead/snowTail keys re-derived from the
dog's x (the rough layout had the tail patch at x 1.27 at t+7.2 while the dog was at x 0.25); head patch moved to
the top of the head (y 0.46, offset ±0.27, r 0.05) and the tail patch to the tail tip (y 0.34, offset ±0.38,
r 0.04) so they sit on the fur instead of in the ears/body. Shake rings are listed as a new object `snow-ring`
(objects.json) while the layout keeps their 12-sphere `make` groups (a placeholder box would occlude the dog).
Goals written from the checked layout; the `turns` shake goal was dropped because an unwrapped turn cancels a
back-and-forth roll — the three ring `sees` goals prove the shake instead.

## Checks
- `plan_lint`: 0 errors, 2 warnings (both `big` on the small head/back patches; answered in plan.md Lint notes).
- `plan_check` (last run): "Goals the layout can check: 15 of 15 PASS (2 more only once built)", no TOO FAR reach,
  "moves smoothly: no snaps, the loop ends where it starts: no snaps".

## What could still look unnatural
- The snow patches are plain balls resting on the dog; plan_check still flags skin points inside snowHead/snowTail
  (ears and tail fur) — expected for patches sitting on fur, explained in plan.md. The builder must keep them on
  the surface, not sunk into the body.
- The shake is a root roll only; the Idle clip's own sway may make it read softer than the ±12° keys suggest.
- snowTail "FLOATS ABOVE" at t+2.5-3.5 is the patch riding the tail tip in the air, attached to the dog.
