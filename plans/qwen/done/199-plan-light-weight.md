# Report: 199-plan-light-weight

**Idea (one sentence):** a girl lifts a little empty box out at a straight arm and raises it easily, looking at it in
delighted surprise — it weighs almost nothing, so 軽い (light) lands without a word.

**Why a child gets it:** children read *weight-light* as obvious ease — she holds a whole box out at a straight arm and
lifts it with no strain, and her face says "wow, this is nothing". I first tried a balloon rising, but a fresh judge read
that as *float*, not *light*; the effortless one-armed lift is what a judge (and a child) read as "light (軽い)". The
scene ends on the meaning (the light thing, lifted with ease), and the girl's surprised look is the payoff.

**What could still look unnatural:** holding the box out at a full straight arm to the side is a slightly showy pose (it
is a little past her arm, stopping 0.04u short — that is meant); the builder should grip a thin side wall, never the open
top, and the surprise/bounce at the payoff is described but not pinned to a clip, so a builder may need to add a nod or
`Victory` for the delight.

**Checks:**
- `plan-lint`: 0 errors, 0 warnings.
- `plan_check` Goals: `Goals the layout can check: 16 of 16 PASS (2 more only once built)` — the two BUILD lines are the
  picture questions (probes), asked once the scene is built. No snaps ("moves smoothly: no snaps, the loop ends where it
  starts"), no faults ("no measured faults at any moment"), and the reach is OK (a straight arm, stops 0.04u short).
- `guess_meaning`: the pick reads as "light (in weight) — 軽い" first (READS).

**Files:** `plans/qwen/qplans/199-light-weight/{plan.md, goals.json, layout.json, objects.json}`.