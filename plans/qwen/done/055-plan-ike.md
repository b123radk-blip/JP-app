# Report: 055-plan-ike

**The idea in one sentence:** a round pond of water tilted towards the learner — a duck floats on its surface, an
orange fish swims under it, bursts out in an arc and splashes back in, and rings of ripples spread over the water.

**Why a child gets it:** what is on screen *is* the meaning: a shallow bowl of blue water you can see the top of
(tilted 28°, so the surface reads as water, not as a blue disc seen edge-on), a duck sitting on it, a fish leaping out
of it and dropping back, white ripple rings spreading from the splash point, reeds at the side. Nothing has to be
labelled; the whole loop is one event (the leap) inside a still pond, so the eye always has water and its inhabitants
on screen.

**Files:** `plans/qwen/qplans/055-ike/plan.md` (story, beats, numbers, code notes), `goals.json` (10 goals),
`layout.json` (blockout). No scene code was written, per the task.

**What could still look unnatural, for the builder and the reviewer:**

- The fish is a static pose of the `Swim` clip driven along straight key legs: the leap is piecewise linear between
  six keys, so the arc is a hexagon rather than a parabola. The beats are slow enough (0.35 s legs) that it should
  read, but if it looks steppy the builder may round the leap with a sine on y between 1.2 and 2.3 without changing
  the goals' windows.
- The duck is a static model (no clip, no bones): its "paddle" is a straight drift and its bob a sine on y. It will
  look like a toy sliding a little; that is accepted (it is 0.24u tall and reads as a floating duck), but the
  startled drift is the weakest beat — if it reads as sliding, slow it or shrink it, keeping the drift ≥ 0.04u so the
  goal still passes.
- The rings are static tori in the blockout; in the built scene they must scale up and fade (the plan gives the
  seconds). If the builder forgets the fade they will pop in and out at 2.3/5.0.
- The water is see-through (opacity 0.8): the fish under the surface will be faint, which is intended; the inspection
  will list the fish SUNK INTO / PASSES INTO the pond at the surface crossings and FLOATS ABOVE it during the leap —
  the plan explains all of these and the builder must not "fix" them.
- The duck cannot carry a `visible` goal (static model: the seat watcher has no entry for it by name, its mesh is
  called `base`), so plan-lint warns about it; the plan explains this and checks the duck by an offset goal (its
  middle on the water at the pond's left) plus the render.

**Checks:**

- `node scripts/plan-lint.mjs plans/qwen/qplans/055-ike/plan.md`: `plan-lint: 0 errors, 5 warnings` — every warning
  is answered in plan.md (duck has no `visible` goal because it is a static model; the fish's goal is named `fish`
  and matches the `fishOrange` entry; the three rings lie on the water surface on purpose, ripples half in the water).
- `node scripts/plan-check.mjs w1421700 plans/qwen/qplans/055-ike/layout.json --goals .../goals.json`:
  last run `Goals the layout can check: 14 of 14 PASS`, `moves smoothly: no snaps, the loop ends where it starts: no
  snaps`, and the only faults left are the fish-in-water / fish-in-air ones the plan explains (SUNK INTO and PASSES
  INTO the pond at t+1.25 and t+2.25, 47% visible there, FLOATS ABOVE the pond t+1.5 to t+2.0).
  The Goals line, verbatim: **`Goals the layout can check: 14 of 14 PASS`**.
- One fix came out of the checks and is in the committed files: the pond rim torus was first written as
  `G.torus(..., 0, 0.05*u, 0).rotateX(...)`, which turns the lift into a sideways shift and sank the rim 0.05u into
  the ground (plan-check: `SUNK INTO the ground line (gap -0.05u)`); it is now rotated flat first and then lifted,
  and the rim touches the ground. The fish's launch and entry were also moved inboard (x 0.76 and 0.48) so its 0.42u
  body never pokes through the pond rim, and the splash and rings moved with the entry point.