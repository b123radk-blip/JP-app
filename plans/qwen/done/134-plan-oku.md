# Report: 134-plan-oku (planning task, no scene code written)

**The idea in one sentence:** a man at the entryway carries his closed umbrella over, sets it standing upright in the
middle of the straw mat on the low wooden step by the wall, lets go and stands back — it stays there in its place, and
he nods at it.

**Why a child gets it:** the meaning is not a pose but a change of state you can watch: the thing leaves his hand, it
lands **in a marked spot** (a round mat on a step, in the middle of it), his hand comes away and leaves the frame of
the action, and the umbrella stays standing there for 2.2 s of the 8 s loop while he looks at it and nods. Nothing else
in the scene competes: one man, one umbrella, one mat. The umbrella is a real library object at its real size beside a
real person (0.196 × 0.482 u), red and cream with a gold hook, so it reads as an umbrella from the seat (plan-check:
87% visible at the carry, 5% of the kanji's size while it stands — thin, so the `big` goal asks 5, not 15).

**Files** (`plans/qwen/qplans/134-oku/`): `plan.md` (three ideas, the pick, the beat table with seconds, the kit calls,
the Lint notes), `goals.json` (11 goals), `layout.json` (the checked blockout), `objects.json` (the umbrella, reused
from the library; nothing new to make).

**Checks, last runs**
- `node scripts/plan-lint.mjs plans/qwen/qplans/134-oku/plan.md` → `plan-lint: 0 errors, 2 warnings` (both answered in
  the plan's `## Lint notes`: the layout draws the umbrella with `make` instead of `"object"` because the library
  object comes back leaning 55° at `closed: 1`; and the payoff's 0.012 u settle).
- `node scripts/plan-check.mjs w1421850 .../layout.json --goals .../goals.json` →
  `## Goals the layout can check: 15 of 15 PASS (2 more only once built)` — the two BUILD lines are the picture probes.
  No snap (`PASS moves smoothly: no snaps, the loop ends where it starts`), all three reaches OK (0.11u, 0.26u, 0.14u
  against a 0.28u arm), and every motion / realism line PASS (alive, nothing slides by itself, the body works with the
  hands, joints in a human range).

**What could still look unnatural**
1. **The fist on the shaft.** plan-check's one remaining fault is `guy2 PASSES INTO umbrella`, 6-12 skin points near
   `FistL`. That is a blockout artifact: a layout reach aims the fist's *centre* at a point, and there is no palm there.
   The built scene must call `a.grip('L', gripPoint, toward, 0.013 * u, k)` so the palm rests on the shaft's skin — the
   plan says so and the goals file leaves `clear` out for that reason (on the layout it can only fail). If the builder
   grips inside the shaft, inspect will report it as "its own: the hand is inside what it holds".
2. **The umbrella's lean.** The library object at `closed: 1` is built to lean 55° so it reads standing on its own;
   the plan's setup code counter-rotates it about the same axis (−0.9599 rad on (−√½, 0, √½)) and re-seats it on its
   hook. I measured that in node: upright it is 0.196 × 0.482 × 0.196 u resting at y = 0. If a builder skips it, the
   scene shows a slanted bundle in the mat, not an umbrella standing in its place.
3. **The loop's tail.** The umbrella has to come back into his hand for the loop to close, so from 4.6 s he picks it up
   again and holds it to the end. It is a real action (he came to put it away, then takes it up again), but a reviewer
   may still find the second half weaker than the first; the payoff (3.0-5.2 s) is the part that carries the meaning.
4. **Look-alikes.** 傘 cards already exist (`q-umbrella`: a girl opens a red umbrella in the rain). This scene is a
   closed umbrella standing on a mat with a man beside it, a different pose, prop state and cast, but it is worth a
   glance on the contact sheet next to those.

**Last plan-check Goals line:** `## Goals the layout can check: 15 of 15 PASS (2 more only once built)`