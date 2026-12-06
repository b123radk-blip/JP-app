# Report: 070-plan-tsukeru (plan つける "to turn on; to switch on", card w1610400)

## What I wrote

The plan for the new card, in three files under `plans/qwen/qplans/070-tsukeru/` (plan.md, goals.json, layout.json).
No scene code was written — the stub `src/effects/vignettes/q-switch-on.js` and the catalog stub line are untouched;
the plan tells builder 070b exactly what to replace.

**The idea in one sentence:** a woman stands at night beside the word with her left hand resting on a wall switch's
red knob, pushes it **up — and the bulb hanging above the switch lights up** yellow with a halo and a star pop while
she looks at it, nods and hops; then she pushes the knob **back down and the light goes out**, glances once at the
dark bulb, and is Idle exactly as she started, so the loop closes.

**Why a child gets it:** what is on screen *is* the meaning — a hand on a switch, the knob going up, a light coming
on above it: "to turn on". It is unlike every other card: nothing held, worn, hung or given; no key, no door, no
umbrella, no shower; the only mover is the knob, and the light is a bulb on the wall, not a sky or a lamp she carries.

## How it was checked

- `node scripts/plan-lint.mjs plans/qwen/qplans/070-tsukeru/plan.md` → **0 errors, 2 warnings** (both explained in
  plan.md: the layout's idle — the last beat is a head turn the blockout cannot show; and the lamp's box inside the
  wall's box — the arm is fixed to the panel and sticks out toward the learner, the union box swallows the
  sticking-out part).
- `node scripts/plan-check.mjs w1610400 plans/qwen/qplans/070-tsukeru/layout.json --goals .../goals.json` →
  **Goals the layout can check: 13 of 13 PASS**; the reach OK (0.21u from the shoulder, arm 0.28u);
  **no measured faults at any moment**; **no snaps**, the loop ends where it starts; nothing slides, every move has
  the body in it. Last Goals line pasted below.
- seat.jpg read: the word stays fully in view on the left, the woman and the wall play to its right, the knob is at
  her hand's height and the lit bulb with its halo reads above it in the middle moments.

Fixes made along the way (each found by plan_check or plan-lint, not by eye): the halo was first a sphere **around**
the bulb and hid it (opaque kit material — `big: bulb` 0%); it is now a flat disc **behind** the bulb (12% and 8%).
The switch was first at shoulder-plus height and both reaches were TOO FAR (0.34u of 0.28u); lowering it to chest
height and moving the wall back fixed that. `clear: gal3` FAILed twice because the blockout's hand arc (its hardcoded
elbow pole) swings the fist through the wall mid-reach — the fix was the design itself: her hand **rests on the knob
for the whole loop** (the layout's reach runs t 0–7, the built scene's `grip` k is 1 from the first frame), so no arc
exists to fault. The lamp arm + cord read FLOATS ABOVE the knob and SUNK INTO the halo while merged or unflagged;
they are now a separate mesh with `userData.flies = true` (fixed to the panel — the checker only looks down), and the
plan forbids merging them into the wall (the wall's box would then swallow her fist). The halo dropped to y 1.00 so
its box clears the cord's box, and the sparkle moved in front of the bulb (z 0.16) so no box overlaps. The imports
line names `between` from `./helpers.js` (not `./timeline.js`, where it does not live).

## What could still look unnatural

- **Her hand never leaves the knob.** She stands at the switch the whole loop; the first 1.5 s are quiet Idle with
  the hand on the knob. That is deliberate (it keeps the story inside one small reach and the loop seamless) but a
  reviewer may find the opening static — the knob's two pushes and the head beats carry the rest.
- **The layout's hand is a fixed point while the knob slides past the palm** (the blockout's reach is one target);
  in the built scene the `grip` centre is the knob's live middle every frame, so the hand rides the knob up and down
  — the plan says so, and the `touches` goal (0.01u in the layout, ≤ 0.015 allowed) is what the builder must keep.
- **The head turns have no goals.** The blockout cannot turn a head bone, so the look-up at the bulb, the two nods
  and the last glance at the dark bulb are tied to the motion beat timeline in the plan instead of a `turns` goal
  (this is also what the lint's idle warning measures).
- The happy hop lifts her feet 0.02u off the floor on purpose, and a few skin points on the **knob** during a push
  are the intended press (`clear` has `except: ["knob"]`) — both noted in the plan so a reviewer does not chase them.

## Last plan-check Goals line

`## Goals the layout can check: 13 of 13 PASS`

(with `no measured faults at any moment`, `no snaps`, and the reach `OK`).