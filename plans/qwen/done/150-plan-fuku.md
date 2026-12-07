# Report: 150-plan-fuku

## What I did
Planned the word 吹く "to blow (of the wind)" (w1370760), scene `q-blow`, in `plans/qwen/qplans/150-fuku/`
(plan.md, goals.json, layout.json, objects.json). No scene code was written.

## The idea in one sentence
Four gusts blow past a tall garden pinwheel planted beside the word — its four blades turn a little, then faster, then
whip round on the biggest gust while a girl standing next to it raises her hand at it — and as the wind dies the blades
slow and stop at exactly three whole turns, where they began.

## Why a child gets it
Wind cannot be seen, so the plan shows only what wind does: white streaks sweeping past, leaves torn off and carried to
the right, the word itself leaning away like grass, and a pinwheel whose blades speed up with every gust. The pinwheel
object is described fully (real size 0.18 × 0.50 × 0.06, staged 1.6x with a `scaleWhy`, tell, four `mustHave` lines with
numbers, three probes), its blades in a group named `blades` whose origin is the hub, so turning that group about z is
the whole "wind" beat. The girl does not act out the wind (she cannot); she watches it and lifts one hand at the big
gust, which tells the learner which part of the loop matters.

## What could still look unnatural
- **The blades stop where they started** (3 whole turns in 8.4 s). A real pinwheel would keep going or free-wheel; the
  loop-closing convention wins, and the last small gust is what makes the slowing read as wind rather than a timer.
- **She looks at the pinwheel's stick, not its blades** (the gaze point is (0.58, 0.45, 0.06), under the hub at 0.66).
  The `looks` goal measures the pinwheel's whole box (middle y 0.45); aiming at the hub measured 31° off and failed. The
  difference on screen is a few degrees of head tilt, so the plan keeps the goal honest instead.
- **Her body is turned 26° toward the pinwheel** (`rotation.y = -0.45`), not at the learner dead-on: facing the learner,
  the pinwheel is 95° to her side and a neck can only turn 70°, so the goal measured 37° off. She still reads as facing
  the learner at three-quarters.
- **The streaks are straight white bars** at fixed heights, not curling gusts; six of them at three crossings per loop.
  They read as wind lines in a picture book, but they are a stylisation, and they are only on while `w` > 0.
- The shiver leans the whole pinwheel about its bottom (0.015 rad) rather than bending the stick; the top moves 0.012 u.

## Checks (real last lines)
- `node scripts/plan-lint.mjs plans/qwen/qplans/150-fuku/plan.md`: `plan-lint: 0 errors, 0 warnings`.
- `node scripts/plan-check.mjs w1370760 ... --goals ...`: `## Goals the layout can check: 14 of 14 PASS (6 more only
  once built)`; `PASS moves smoothly: no snaps, the loop ends where it starts: no snaps`; `no measured faults at any
  moment`; the one reach `gal2 right hand -> [0.88, 0.58, 0.12] ... 0.19u from the shoulder, arm 0.23u; OK`.
  Two numbers in the plan came from measured runs, not guessing: the gaze point (31° off at the hub, 6° at y 0.45) and
  the 26° body turn (37° off facing the learner).
- The seat picture (`.cache/plan-check/w1370760/seat.jpg`, t 0.5-7.0): the word, the pinwheel and the girl all sit in
  frame right of the kanji, her raised hand is clear at 4.2-5.0 s and the leaves show at 3.0-5.0 s.

## Notes for the builder
- Six goals are BUILD in the layout (checked once built): the four on the part named `blades` (still 0-0.8 s, 120° in
  gust 1, 260° in the big gust, still again 6.9-8.3 s) and the two probes. The object file must name its blades group
  `blades`; do not edit `src/effects/pieces/objects/` — say so in the build report if the goals cannot find it.
- The loop is 8.4 s because gal2's Idle is 4.2 s (two whole cycles). Both `moves` goals are her one raise: up 0.35 u
  3.6-4.0 s, down 0.36 u 5.0-5.4 s, and the blockout's reach window `[3.6, 5.0]` reproduces that shape (it eases in over
  its ramp from the window's start and out from its end).
- The pinwheel is **planted**: nothing in the plan moves its origin, only `blades.rotation.z` (the spin) and
  `pw.rotation.z` (the 0.015 rad shiver, 12 whole cycles in the loop). If the seat picture shows its top cut off, ask
  before shortening the stick — the blades' 0.15 radius is what the `big` goal (129% measured) needs.

## Last plan-check Goals line
`## Goals the layout can check: 14 of 14 PASS (6 more only once built)`