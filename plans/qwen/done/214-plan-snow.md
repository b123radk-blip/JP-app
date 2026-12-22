# Report: 214-plan-snow

## Idea (one sentence)
A shiba trots through falling snow, gets dusted white on its back, head and tail, shakes hard and sends the snow
flying in rings, then trots back, dusted again.

Why a child gets it: white flakes fall everywhere and the dog visibly collects white on itself, then shakes it off —
the whole scene is snowfall. The winning rough scene (idea 2) was kept: same staging, same ending.

## What I changed (round 2)
Kept the winner's staging (shiba h 0.5, x 0.25 to 0.95, shake roll ±12° at 3.6-5.0, trot back, Idle close) and fixed
the faults the watcher flagged instead of explaining them away: `snowHead` moved from the top of the head (bottom
0.46, offset ±0.27 — ear skin inside the ball) to the forehead ahead of the ears (bottom 0.45, offset ±0.34, touches
the forehead, no ear skin inside); `snowTail` is now `flies: true` (it rides the raised tail tip, bottom 0.34, in the
air) and its t+7.2 key was corrected to dog x + 0.38 = 0.63 (trotting back facing -x) — the old -0.13 swept it
through the dog's head (FITS BADLY at t+7). Shake rings are listed as a new object `snow-ring` (objects.json)
while the layout keeps their 12-sphere `make` groups (a placeholder box would occlude the dog). The `turns` shake
goal was dropped because an unwrapped turn cancels a back-and-forth roll — the three ring `sees` goals prove the shake.

## Checks
- `plan_lint`: 0 errors, 3 warnings (two `big` on the small head/back patches, one `flies` overlap of two hidden
  patches at t+5.4; all answered in plan.md Lint notes).
- `plan_check` (last run): "Goals the layout can check: 15 of 15 PASS (2 more only once built)", no TOO FAR reach,
  "moves smoothly: no snaps, the loop ends where it starts: no snaps", "no measured faults at any moment".

## What could still look unnatural
- The snow patches are plain balls resting on the dog; the builder must keep the head patch on the forehead (bottom
  y 0.45, offset ±0.34) and the tail patch clear of the tail fur (offset ±0.38), as the checked layout does.
- The shake is a root roll only; the Idle clip's own sway may make it read softer than the ±12° keys suggest.
