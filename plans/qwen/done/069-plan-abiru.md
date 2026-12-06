# Report: 069-plan-abiru (plan 浴びる "to dash over oneself; to take", card w1547450)

## What I wrote

The plan for the new card, in three files under `plans/qwen/qplans/069-abiru/` (plan.md, goals.json, layout.json).
No scene code was written — the stub `src/effects/vignettes/q-shower.js` and the catalog stub line are untouched;
the plan tells builder 069b exactly what to replace.

**The idea in one sentence:** a woman stands under a shower stand while water pours from the shower head onto her
head — she throws both hands up beside her head, tips her face back into the water and bounces twice with joy, then
the water stops and she is Idle again, so the loop closes.

**Why a child gets it:** what is on screen *is* the meaning — a fixture above her, a narrow stream of drops landing
on her head, her face tipped back and hands up in joy: taking a shower / water dashing over oneself. It is unlike
every other card: nothing held, worn, hung or given; no umbrella or sky-rain (傘's girl stays dry under a canopy —
here the water falls **on** her from a fixture and she loves it).

## How it was checked

- `node scripts/plan-lint.mjs plans/qwen/qplans/069-abiru/plan.md` → **0 errors, 0 warnings**.
- `node scripts/plan-check.mjs w1547450 plans/qwen/qplans/069-abiru/layout.json --goals .../goals.json` →
  **Goals the layout can check: 15 of 15 PASS**; both hand reaches OK (0.28u and 0.26u from the shoulder, arm 0.28u);
  **no measured faults at any moment**; **no snaps**, the loop ends where it starts; nothing slides, every move has
  the body in it. Last Goals line pasted below.
- seat.jpg read: the word stays fully in view on the left, the woman and the stand play to its right, the drops sit
  over her head and her hands are up in the middle moments.

Fixes made along the way (each found by plan_check, not by eye): the layout's drops were first placed without `*u`
(so they sat 3.7u up); `sHead` read FLOATS ABOVE her head until it carries `userData.flies` (it hangs cantilevered
from the pipe's arm — the plan says the builder must do the same); the `still` hand goals needed `maxTurn: 30` (the
fist's rotation sways with Idle under the IK while its place holds: 0u drift, up to 27°).

## What could still look unnatural

- **The head tip has no goal.** The blockout cannot tip a head bone, so a `turns: "gal2 head"` goal could only ever
  measure Idle's ~1° sway (it FAILed at 1°). The plan says so and tells the builder to hold the tip (~17°, 1.2–2.0,
  back by 5.6) against the motion beat timeline instead.
- The water column is narrow (±0.08u, her head's width) so that no drop ever falls beside her body where a raised arm
  or her shoulder could be hit — that is what keeps `clear: gal2` true. It may read slightly sparse; the plan allows
  widening to ±0.10 and never more.
- The two bounces lift the feet 0.025u off the floor on purpose (a hop, not a fault) — noted in the plan so a
  reviewer does not chase it.

## Last plan-check Goals line

`## Goals the layout can check: 15 of 15 PASS`

(with `no measured faults at any moment`, `no snaps`, and both reaches `OK`.)