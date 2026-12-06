# Report: 091-plan-matsu (round 2)

**The idea in one sentence:** a shiba stands waiting beside a bus-stop sign, head turned down the empty road, until a
red city bus (library object `bus2`) pulls up and stops in front of it — and the dog darts up to it with joy (two
ground dashes): someone waited, and the thing waited for arrived.

**Why a child gets it:** a dog waiting at the kerb is *the* picture of waiting, and the payoff lands 0.15 s after the
bus stops (two dashes toward it, 4.35–4.9): the meaning is on screen as action, not as a label. The wait half
(0.8–2.8: the head down the road, the body craning toward sounds) shows nothing comes — then the bus does.

**What could still look unnatural:**
- the bus leaves the way it came (backs out to the right, 5.8–6.8): the loop must end where it started and the bus may
  not drive on past the word; the plan says the builder may ease it as "pulling off", but a viewer could notice the
  reversal.
- the dashes are 0.10–0.11u at this scale; the `gesture-positive` blend (tail/ears) carries the joy as much as the
  dashes — **the dog's feet must stay on the ground** (no y keys): a leap would report FLOATS ABOVE (gap > 0.02u) in
  the fault scan. If the joy reads weak, make the dashes faster, not higher.
- two `probe` goals are BUILD until the scene is built; the strip's picture 2 (t+3.5) shows the bus still entering.

**Round 2 (this commit):** the watcher's fault `model shiba: FLOATS ABOVE the ground line (gap 0.05u)` at t+4.5–4.75
is gone — the payoff changed from two vertical hops (a leaping dog is a fault: the blockout's `flies` marker does not
apply to model entries) to two excited dashes toward the stopped bus along the ground (x keys 0.40 → 0.51 by 4.52,
back by 4.64, 0.50 by 4.76, back by 4.88). The goals and plan.md agree: the leap goal is now
`moves shiba dir right min 0.08 t [4.35, 4.55]`, the probe strip ends at t+4.5 (mid-dash), and plan.md warns the
builder not to turn it back into a leap.

**Checks:** `plan_lint`: 0 errors, 0 warnings. `plan_check` (w1410590, layout, goals):
`## Goals the layout can check: 13 of 13 PASS (2 more only once built)` — the two BUILD lines are the probes;
`no measured faults at any moment`; `moves smoothly: no snaps, the loop ends where it starts`; `nothing slides by
itself: every move has a cause`. The bus moves left 1.35u and stands still at the stop, the dog dashes right 0.1u,
the dog shows 29% and the bus 39–42% of the kanji's size, everything 100%/86% visible at the stop.

**Files:** `plans/qwen/qplans/091-matsu/{plan.md, goals.json, layout.json, objects.json}` (plan 091, committed as
"Qwen plans 待つ (task 091)"). objects.json reuses the library `bus2`; nothing new needs making.