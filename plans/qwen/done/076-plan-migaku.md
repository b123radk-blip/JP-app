# Report: 076-plan-migaku (plan task, card w1523940 磨く)

## What I wrote
- `plans/qwen/qplans/076-migaku/plan.md` — the plan for scene `q-polish2`: ideas with scores, beat table (loop 6 s),
  prop sizes/colours/names in u, kit-call notes with the same seconds, checks and the commit line.
- `plans/qwen/qplans/076-migaku/goals.json` — 8 goals (big, visible, still, strokes, two cloth-near-shoe points,
  turns, clear).
- `plans/qwen/qplans/076-migaku/layout.json` — the blockout: stool, made shoe, made flying cloth with its full keyed
  path (hover → settle → 6 scrub legs → 360° flip → settle back, ending exactly where it starts).

## The idea in one sentence
A magic white cloth floats down onto a dusty brown shoe on a little stool, scrubs it back and forth, flips happily —
and the shoe turns shiny dark leather under a golden sparkle burst.

## Why a child gets it
What is on screen *is* the meaning: a cloth rubbing something (polishing) until it shines, with the shine paid off by
the colour change and sparkles — the same action as the card's own sentence 靴をよく磨いてくれ. No person, no arm to
misread, and the scene never covers the word.

## What could still look unnatural
- The cloth hovers and moves by itself (it is magic, and the plan says so with `userData.flies` / `userData.moves`);
  a reviewer who wants a hand on it should prefer idea #1 (a girl polishing), which the plan scores and leaves out.
- The shoe is three boxes (sole, upper, toe piece); at 12% of the kanji it must read as a shoe mostly by its long
  low silhouette and the scrubbing cloth — if the render says "box", the builder may round the toe (a `G.cyl` end)
  without moving anything else.
- The shoe's dull→glossy colour lerp and the sparkle burst are not measurable; only the plan's words carry them.

## Checks (last lines, real output)
- `node scripts/plan-lint.mjs plans/qwen/qplans/076-migaku/plan.md` → `plan-lint: 0 errors, 1 warning`. The warning
  (the flying cloth "inside the shoe's box" at 1.1 s) is lint's centre-vs-centre heuristic not knowing the made
  shoe's real size: at every scrub moment the cloth's bottom (y 0.40) is 0.02u above the shoe's top (y 0.38). The
  plan says so in its Kit calls note.
- `node scripts/plan-check.mjs w1523940 plans/qwen/qplans/076-migaku/layout.json --goals
  plans/qwen/qplans/076-migaku/goals.json --times 2.0,4.0` → **12 of 12 PASS**, no snaps, the loop closes, no faults:

```
## Goals the layout can check: 12 of 12 PASS
  PASS the shoe shows big: 24 moments, e.g. t+0: shows 12% as big as the kanji (needs ≥ 9)
  PASS the learner sees the kanji: 24 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the shoe stays on its stool, never moving (t+0 to t+6): shoe drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+0)
  PASS the cloth polishes: at least 3 strokes out and back along the shoe, each 0.08-0.35u (t+1.1 to t+3.4): cloth makes 3 back-and-forth strokes (legs 0.14, 0.2, 0.2, 0.2, 0.2, 0.1u; needs ≥ 3, each 0.08-0.35u)
  PASS the cloth stays on the shoe while it scrubs (a hair above, never off it) (t+1.1 to t+3.4): 9 moments, e.g. t+1.25: 0.02u apart (needs ≤ 0.05)
  PASS the cloth hovers over the shoe the whole loop (t+0 to t+6): 24 moments, e.g. t+0: 0.06u apart (needs ≤ 0.3)
  PASS the cloth does a full happy flip when the shoe shines (t+3.4 to t+4.6): cloth turns 360° (unwrapped; 0° between where it began and ended) (needs ≥ 180)
  PASS nothing passes into the stool: 24 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps

## Faults measured over the whole loop
  no measured faults at any moment
```

- `seat.jpg` (`.cache/plan-check/w1523940/`, t+2.0 and t+4.0): the word 磨く is fully in view with the meaning label
  clear, and the stool + shoe + cloth sit to its right inside the frame — at t+2.0 the cloth is on the shoe, at t+4.0
  it is mid-flip above the shiny stage.

## Notes for the builder (076b)
- Nothing failed, so nothing was left for a 4-try stop; every goal the layout can check passes with margin except
  `big` (12% against min 9) and `strokes` (3 against min 3 — the six legs are fixed by the layout's keys, so ease
  each leg but keep every corner at its keyed x).
- The plan's KEYS list and the layout's keys are the same seconds; the builder walks them piecewise with `smooth`
  easing so the direction changes at each corner stay position-continuous (the motion check measures no snaps only
  for exactly this).