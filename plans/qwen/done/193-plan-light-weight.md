# Report: 193-plan-light-weight

## Idea (one sentence)

A girl strains to lift a big black iron weight with one hand, manages only a little and gives up, then picks up a
small white parcel with one hand and leaps into the air.

## Why a child gets it

The contrast does the work: the same girl, the same one-handed lift, and the heavy weight barely moves while the
light parcel goes up easily and earns a jump. Heavy = hard, light = easy and fun, with no words needed. Both
objects are large from the seat (26% and 19% as big as the kanji in the layout) and sit beside her, never in front
of her face.

## What could still look unnatural

- The weight lift is one-handed, so the strain rests on a single bent arm: if the grip on the handle reads as a
  fist inside the bell in the build, the `touches`/`clear` goals on the girl will say so and the grip point must
  move up to the thin handle bars.
- The jump is a straight 0.12u rise on the Idle clip; a builder may want a small leg bend at take-off, but the
  layout keys already close the loop cleanly.
- The parcel's feather sticking out of the top is a new object detail; if it reads as a stick, the light parcel
  still reads by its ribbon, but the "feather" detail probe will fail for the object task.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/193-light-weight/plan.md`:
  `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1252560 plans/qwen/qplans/193-light-weight/layout.json --goals plans/qwen/qplans/193-light-weight/goals.json`:
  `Goals the layout can check: 27 of 27 PASS (2 more only once built)` (the 2 BUILD goals are the picture
  probes, asked once built). No TOO FAR reach, no snap (`moves smoothly: no snaps`).
- The only whole-loop fault is the intended jump: at t+5.5 the girl FLOATS ABOVE the ground by 0.12u, as planned.
