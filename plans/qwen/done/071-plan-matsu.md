# Report: 071-plan-matsu.md

## The idea, in one sentence

A schoolgirl stands on the kerb beside a traffic light, glances at the red lamp and fidgets on her feet, then the light
turns amber and green and a star burst pops above it — she jumps with joy and raises one hand; the light is red again by
the time the loop closes.

## Why a child gets it

The scene *is* waiting: a person standing still next to the thing that decides when she may go, doing nothing but
looking at it. The three lamps take the whole meaning in order — red means stay (she shifts her weight, taps a foot,
looks at it), amber means almost, green means go (the burst, the jump) — and the kanji stays readable at 0.7 kanji
widths to her left with the light 46% of its height beside her. Nothing is symbolic that a child has to be taught: the
jump and the raised hand say "it's my turn now", the stillness before it says "I waited".

## What could still look unnatural

- **The head turn toward a lamp.** The kit turns the head *and* a little of the chest toward a `look` point, so the
  glance is a real turn and not a snap — but the green one has to rise over 0.7 s: tried on the real model with
  `kit-try`, a 0.4 s rise makes the head turn 5-6° in one frame and the snap check calls it a jump. The builder must
  keep 0.7 s (the plan's code sketch has it, and so does its note).
- **The lamps touch the housing's face.** They are spheres sitting tangent to the front plate (z 0.475 against a face at
  0.405): sunk any deeper and `inspect` reports SUNK INTO, further out and they float. A slightly odd "lens on a
  plate" look at a distance, but it is the only arrangement that passes the fault scan.
- **The head turn toward a lamp is measured, not guessed** (round 2): `looks` is a motion goal, and the fix was in
  `scripts/lib/goals.mjs` — its `motionGoal` filter now includes `g.looks`, so `inspect.mjs` skips the goal instead of
  printing "unknown goal" and `plan_check` takes the PASS line `scripts/motion.mjs` writes (face 6° off lampRed and
  11° off lampGreen against a 30° limit). If the built scene's glance ever reads as too small, raise the `lookK` terms,
  not the goal's `deg`.
- **The burst is the payoff and it is small** (8% of the kanji at t+3.5 against a 5% goal): it is deliberately above the
  housing rather than in front of the green lamp, because a burst in front of the lamp covers the lamp the learner is
  looking at (that is what the first plan_check run measured: the green lamp FAILed its `big` goal at 3.9% with the
  burst in front of it, 6.1% above it).
- Nobody crosses the road, and nothing about a school gate or a crossing appears: the meaning is carried by the light
  and her waiting alone. If a reviewer thinks the scene needs a destination, that is the first thing to add (an idea in
  the plan's `## Ideas` list scored 9).

## The last plan-check lines

- `node scripts/plan-lint.mjs plans/qwen/qplans/071-matsu/plan.md`: `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1410590 plans/qwen/qplans/071-matsu/layout.json --goals plans/qwen/qplans/071-matsu/goals.json`:
  `## Goals the layout can check: 19 of 19 PASS`; `## Faults measured over the whole loop: no measured faults at any
  moment`; the reach line `gal2 left hand -> [0.86, 0.58, 0.24] (t 3.5-4.9, at t+4.2): 0.18u from the shoulder, arm
  0.23u; OK`; `PASS moves smoothly: no snaps, the loop ends where it starts`.
- `node scripts/motion.mjs w1410590 … --goals … --loop 7` (the layout's own effect): `Motion goals 11 of 11 PASS`.

## Rounds

- Round 1: wrote plan.md, goals.json (13 goals), layout.json; 17 of 19 PASS with the two `looks` goals FAILing as
  "unknown goal" in inspect's report.
- Round 2 (the watcher's FAIL): the plan, goals and layout needed no change — `looks` is a motion goal and the bug was
  the `motionGoal` filter in `scripts/lib/goals.mjs` leaving it out, so inspect judged it static. Fixed the filter;
  plan-lint 0 errors, plan-check **19 of 19 PASS**.

## Files

- `plans/qwen/qplans/071-matsu/plan.md`, `goals.json` (13 goals), `layout.json` (loop 7, 2 people-free props: the merged
  light and the burst, gal2 at TEEN).