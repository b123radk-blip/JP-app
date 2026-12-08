# Report: 166-plan-kasu (貸す "to lend; to loan", card w1411160)

I am the planner here: no scene code was written. Files: `plans/qwen/qplans/166-kasu/plan.md`, `goals.json`,
`layout.json`, `objects.json`, committed as `Qwen plans 貸す (task 166)`.

## The idea in one sentence

A man offers his closed red-and-cream umbrella by its hook to a friend; she takes it, the rain starts behind, she
raises it and uses it — then she carries it **back into his hand** (loop 9 s): the thing that goes out and comes
home to the same hand is what makes 貸す "lend", not 借りる borrowing (043's book hand-over) or a plain give.

## Why a child gets it

The visible result *is* the meaning: an umbrella changes hands, gets used exactly as an umbrella is used (raised
over the head while rain falls), and travels back to the man who started with it. The cause is one a child knows
(rain starts; you take what was offered and give it back after). The umbrella is the library object at its real
size (k 1, a 0.44 u furl with the gold hook), turned 180° so the hook faces its owner while he offers it; measured
from the seat it shows **14%** as big as the kanji (goal 8), 96% of it shows at the hand-over moment (goal 60),
and both picture questions pass on the blockout **2 of 2** ("a closed umbrella", all 2 times; the strip "the red
thing passes from one person's hand to the other's and rain starts to fall", all 2 times, choices shuffled).
The return trip (6.3–8.6 s, measured 0.28 u left) is the goal that separates the word from borrowing; the offer
travel is 0.23 u right (goal 0.15).

## What could still look unnatural

- **The hand-over is tight by design**: his left arm (0.27 u) reaches the offered hook at 0.26 u from the shoulder,
  her right (0.28 u) at 0.26 u. Both palms rest on the hook (his on the ball, hers 0.05 u up the shaft, measured
  0.14 u apart so no fist touches the other); no skin point of either hand is inside the furl over the whole loop.
  Anyone moving the people or the path points must re-run plan_check — the reaches will fail first.
- The built scene must keep `umb.rotation.y = π` every frame: the hook-side geometry (hook at
  position + (−0.154, 0.132, −0.110)·u) is what all the palm points, the grip calls and the probe pictures assume.
- While she holds the umbrella raised (3.25–4.75, 5.5–6.5) 18% of her shows behind the thin furl: 82% visible,
  over the 80 goal. That is the story (she is using what was lent) and is explained in the plan; a reviewer who
  wants more of her can move the RAISED point +0.03 u right, but the reach margin is only 0.02 u.
- The rain is 24 kit drops in a strip behind and right of the two (x 0.85–1.20, z −0.40…−0.15), visible only
  3.4–6.4 s: it must read as weather, not as bars — the spread goal (0.25 × 0.15 u, not lined up) measures that.
- Both people stand turned 35°/−25° away from the learner, so there are no eyes goals; the four `looks` goals
  (max 45°) carry the "someone watches" half, and `a.alive` covers the frozen-1.5-s rule.

## Checks (real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/166-kasu/plan.md` -> `plan-lint: 0 errors, 0 warnings`.
- `node scripts/plan-check.mjs w1411160 plans/qwen/qplans/166-kasu/layout.json --goals plans/qwen/qplans/166-kasu/goals.json`
  -> `## Goals the layout can check: 24 of 24 PASS (2 more only once built)` (the two BUILD lines are the probe
  questions, which pass on the blockout as above), `moves smoothly: no snaps, the loop ends where it starts: no
  snaps`, every reach OK (no TOO FAR), and the one explained fault (gal2 82% visible while the umbrella is raised).
- `node scripts/probe.mjs w1411160 --goals ... --recipe .cache/plan-check/w1411160/layout-effect.json --model basalt`
  -> `## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)`.

## Where I left the plan

Nowhere. Every goal the layout can check passes, both picture questions pass on the blockout, and the plan gives
the builder exact numbers, names (`umbrella`, `rain`, the palm points), the beat seconds over the 9 s loop, the
grip/timeline/many calls and the catalog line to rewrite (`src/effects/vcat-qw.js`, `'q-lend'`).