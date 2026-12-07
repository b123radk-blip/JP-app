# Report: 147-plan-noboru (登る "to ascend; to go up", card w1352570)

**The idea in one sentence:** a monkey clings to the front of a tall tree trunk, scrambles up to the leafy top, the
leaves scatter as it tops out, and it climbs back down — going *up* the tree *is* 登る.

**Why a child gets it:** monkeys climb trees, and the monkey is seen travelling from the bottom of the trunk to the
top; the whole meaning ("go up") is the upward move, which the `moves: monkey dir up` goal measures (0.30 u up, ≥ 0.25).
The leafy crown and the scattering leaves mark "the top" so the arrival reads, and the two probe questions (what animal
is climbing; what changes from picture 1 to picture 3) are what prove it reads at the seat.

**What could still look unnatural:**
- The monkey is a **static model** (no animation clips), so it is moved as a whole and has no limb motion — it slides
  up the trunk rather than gripping hand over hand. The small side sway and the idle sway keep it from looking frozen,
  but a real scramble would be livelier. It also has no `visible` goal (the seat cannot measure a non-skinned animal),
  so its readability rests on the probe goals; if a probe fails, the plan says to raise it to 0.46 u.
- The climb is **out-and-back** (up, pause at the top with the payoff, then down) so the loop closes; the down-climb is
  a little odd for a word meaning "go up", but the up-climb (0.5–3.5 s) and the pause at the top (3.5–5.0 s) dominate.
- The monkey "FLOATS ABOVE the ground" on the layout because it is up the tree, not on the ground (meant): the plan's
  Code section makes the builder set `m.group.userData.flies = true` on it, so inspect in the built scene reports "in
  the air on purpose" instead of the fault — the blockout just cannot carry `flies` on a model, which is why
  plan-check still lists it. The crown was re-staged in round 2: `leaf2`/`leaf3` now rest on `leaf1`'s upper slopes
  (bottoms y 1.19 against the surface at y 1.20), touching it within tolerance instead of sinking into it.

**Last plan-check Goals line:** `## Goals the layout can check: 8 of 8 PASS (2 more only once built)` — the two BUILD
lines are the probe questions, checked once the scene is built. No snaps; the loop ends where it starts.