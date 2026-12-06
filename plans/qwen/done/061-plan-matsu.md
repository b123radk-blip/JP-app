# Report: 061-plan-matsu (planning only — no scene code written)

**The idea in one sentence:** a schoolkid stands at a bus stop (a pole with a blue sign carrying a white bus, a strip of
road in front of him) and *waits* — he turns and looks up the road with his hand at his brow, looks again, shrugs with
both hands out ("still not here"), and at the end turns fast and lifts his hand: the bus is coming.

**Why a child gets it:** everything on screen is the meaning: the bus-stop sign says *what* he waits for, the road says
*where*, and his own body is the waiting (looking up the road twice, a restless weight shift, a shrug that needs no
words), with the payoff at the end. There is no clock, no watch, no second person and nobody walks in, so it is a
different story from the kanji 待's card (`q-wait-friend`, 5f85).

**What could still look unnatural (for the builder and Opus):**

- The bus never arrives. An arriving vehicle cannot come back before the loop ends, and one that leaves again looks as
  if it reversed, so the wait itself is the story and the last beat only *suggests* the bus coming (a fast turn and a
  lifted hand). If Opus wants a bus on the card, that is a new design decision, not a number.
- The hand bobs of 6.7 to 6.9 are a builder's touch (±0.02u); they are not in the layout, so no goal measures them.
- The palms of the shrug are not turned (the kit's `handTo` only reaches); the points are what was checked.
- `q-wait` is a stub that draws nothing, so nothing in this run measures a built scene: every number here comes from
  the blockout (`plan_check`) on the real `guy2` model and the made sign and road.

**The last plan-check Goals line:**

```
## Goals the layout can check: 17 of 17 PASS
...
## Faults measured over the whole loop
  no measured faults at any moment
```

All four reaches OK (0.20 / 0.22 / 0.22 / 0.23u from the shoulder against an arm of 0.23u), no TOO FAR, no snap, the
loop ends where it starts. `plan-lint plans/qwen/qplans/061-matsu/plan.md`: **0 errors, 0 warnings**.

Files: `plans/qwen/qplans/061-matsu/plan.md`, `goals.json` (13 goals), `layout.json`, committed as
`Qwen plans 待つ (task 061)`. Not pushed.