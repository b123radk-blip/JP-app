# NOT DONE (written by qwen-watch)

pi ended (0) after 11.2 min without a report. Last lines of its output:

```
Done. Card 212 (みんな, `w1202150`) is planned and committed as `0b0af760` (not pushed), in `plans/qwen/qplans/212-everyone/`: `plan.md`, `goals.json`, `layout.json`, `objects.json`.

**The scene (winner idea 1, preserved):** a line left to right — woman, three coloured figures (red, blue, green), girl — arms rising one by one (1.5, 2.5, 3.5 s) until the whole line waves together at the payoff (5.2 s). The three figures are now a reusable `row-figure` object (`objects.json`: 0.27 × 0.81 u, origin at bottom middle, shoulder point at x +0.11 / y 0.58, `opts.colour` 0/1/2), each with a separate animated arm cylinder.

**What the checks forced:**
- People and figures share one depth plane → idle arms clip the figures. Staggered in depth instead: people at z 0.3, figures at z 0.5 (figures in front, so the girl isn't hidden behind fig3 from the seat, and the woman can actually turn her head to fig1).
- The `looks` goal measures toward the figure's box centre (y 0.40), not its head — aiming at the head left her face 47° off; aiming at (0.46, 0.45, 0.5) leaves her 6° off.
- Her raised elbow swings into fig1's box when she looks; the final fix was nudge moving the woman to x 0.078.

**Final state:** `plan_check` 27/27 PASS (2 are BUILD-only picture questions for once built), no faults, no TOO FAR reaches, no snaps. `plan_lint`: 0 errors, 5 warnings — all the documented `flies` box-overlap notes (0.27 u placeholder box vs 0.18 u real body).

```
