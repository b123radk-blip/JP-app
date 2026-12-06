# Report: 079-plan-abiru (浴びる "to dash over oneself; to take", card w1547450)

**The idea in one sentence:** a woman stands under a standing shower and water dashes down from the head over her; she
flinches at the cold, then throws both arms up into the spray and tips her head back — a refreshing shower.

**Why a child gets it:** what is on screen *is* the meaning — a shower head above her, water pouring down onto her, and
her arms thrown up into it. She is *being dashed over* by the water; nothing else has to be explained.

**What could still look unnatural:**
- Her arms only reach to y≈0.83 (head at 0.93), so the "arms up into the water" payoff stays at y≤0.78 — raised and
  outward, not literally above her head. It reads as reaching up into the spray, but it is not a full overhead stretch.
- The layout shows the water as a short stream just above her head (a measuring proxy, marked `flies`); the built scene
  must be the full droplet spray (`many()` of `DROP`) dashing over her head and body, or the "dashing" reads weak.
- The shower is drawn as two pieces in the blockout (grounded pole + pole-mounted head, the head marked `flies`) so the
  bounding boxes stay clear of her; in the built scene they must be joined into one fixture, not two loose pieces.
- plan_lint keeps two warnings, both explained in plan.md: no `looks` goal (the goals-file `looks` key is not filtered by
  `inspect.mjs`, so it would FAIL plan_check; the head-turn lives in the layout `looks` + `a.alive` instead), and the
  `flies` showerhead box meeting the pole box at the bolted joint.

**Last plan-check Goals line:** `## Goals the layout can check: 13 of 13 PASS` — with `## Faults measured over the whole
loop: no measured faults at any moment`, no TOO FAR reach, no snaps. plan_lint: 0 errors, 2 warnings (explained above).

Files: `plans/qwen/qplans/079-abiru/plan.md`, `goals.json`, `layout.json` (committed as "Qwen plans 浴びる (task 079)").