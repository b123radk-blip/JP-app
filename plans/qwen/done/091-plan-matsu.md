# Report: 091-plan-matsu

**The idea in one sentence:** a shiba stands waiting beside a bus-stop sign, head turned down the empty road, until a
red city bus (library object `bus2`) pulls up and stops in front of it — and the dog leaps with joy: someone waited,
and the thing waited for arrived.

**Why a child gets it:** a dog waiting at the kerb is *the* picture of waiting, and the payoff lands 0.2 s after the
bus stops (two hops, 4.35–4.9): the meaning is on screen as action, not as a label. The wait half (0.8–2.8: the head
down the road, the body craning toward sounds) shows nothing comes — then the bus does.

**What could still look unnatural:**
- the bus leaves the way it came (backs out to the right, 5.8–6.8): the loop must end where it started and the bus may
  not drive on past the word; the plan says the builder may ease it as "pulling off", but a viewer could notice the
  reversal.
- the leap is 0.04–0.05u (small at this scale); the `gesture-positive` blend (tail/ears) carries the joy more than the
  hops — if it reads weak, raise the hops a little (the layout's keys are the measure).
- the whole-loop fault `shiba FLOATS ABOVE (0.05u)` at 4.5–4.75 is the leap itself, wanted (plan.md explains it).
- two `probe` goals are BUILD until the scene is built; the strip's picture 2 (t+3.5) shows the bus still entering.

**Checks:** `plan_lint`: 0 errors, 0 warnings. `plan_check` (w1410590, layout, goals):
`## Goals the layout can check: 13 of 13 PASS (2 more only once built)` — the two BUILD lines are the probes; the
faults list holds only the wanted leap (above); `moves smoothly: no snaps, the loop ends where it starts`;
`nothing slides by itself: every move has a cause`. Seat at t+1/3/5: the dog waits by the blue sign, the bus pulls up
beside it at t+5, the kanji and the dog 100% visible, the dog shows 29% and the bus 42% of the kanji's size.

**Files:** `plans/qwen/qplans/091-matsu/{plan.md, goals.json, layout.json, objects.json}` (committed as
"Qwen plans 待つ (task 091)"). objects.json reuses the library `bus2`; nothing new needs making.