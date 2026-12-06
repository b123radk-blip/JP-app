# Report: 067-plan-saku

**The idea in one sentence:** a time-lapse flower beside the word — a closed pink bud on its stem opens six petals
around a gold centre (each swinging ~90° on its own hinge, the flower lifting a little as it opens), a gold sparkle
pops once, two smaller side buds stay closed as the contrast, then the petals fold back up and the loop begins again.

**Why a child gets it:** the thing on screen *is* the meaning — before (bud) → open (flower) → before — with the
closed side buds making the change the only movement; no person, prop or label has to explain anything. It differs
from 花 (`q-flower`: a person, a pot, a growing stem, a bud opening by scaling, a きれい! label): here the opening is
hinge rotation of petals in a vertical fan facing the learner, on a planted stem in a soil bed, personless.

**What could still look unnatural:**
- The closed bud is six near-vertical petals converging over the core — a stylised tulip-spike bud rather than a
  sepal-wrapped one; if it reads oddly the builder can deepen θc slightly (the goals do not check it).
- The petals carry `userData.flies` (they hang on hinges the support scan cannot see); a viewer never sees this, but
  it means petal faults would only show as intersections, which the plan keeps out by geometry (petal inner end 0.06
  vs core radius 0.058).
- The sway (±0.025 rad) is periodic with the 8 s loop by construction; a builder who changes its frequency or
  amplitude breaks the loop seam or the `still` margins (0.05u / 8°) — the plan says so.
- The layout's `bud` is a stand-in ball swapped with `hidden` windows (a blockout cannot hinge petals); the built
  scene has no cut — the plan flags this explicitly so the builder does not copy it.

**Checks:** `node scripts/plan-check.mjs w1297210 plans/qwen/qplans/067-saku/layout.json --goals
plans/qwen/qplans/067-saku/goals.json`: **Goals the layout can check: 12 of 12 PASS**, "moves smoothly: no snaps, the
loop ends where it starts", "no measured faults at any moment" (the open flower shows 27% as big as the kanji, 100%
visible; the word 100% visible). `node scripts/plan-lint.mjs plans/qwen/qplans/067-saku/plan.md`: **0 errors, 0
warnings**. Seat sheet at t+1 / t+3 / t+5: bud → open flower → open flower, word clear beside them.

Committed as "Qwen plans 咲く (task 067)" (`plans/qwen/qplans/067-saku/`: plan.md, goals.json, layout.json). Not
pushed. The build (067b-saku-build.md) can be queued.