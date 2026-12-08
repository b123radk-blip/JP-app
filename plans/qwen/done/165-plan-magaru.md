# Report: 165-plan-magaru (曲がる "to bend; to curve", card w1239730)

I am the planner here: no scene code was written. Files: `plans/qwen/qplans/165-magaru/plan.md`, `goals.json`,
`layout.json`, `objects.json`, committed as `Qwen plans 曲がる (task 165)`; the round-2 fix below is committed on top.

## The idea in one sentence

A tall green reed stands to the right of the word, a gust blows past, it **bows far over into a deep C-curve and
holds it** while two leaves shake loose, then whips back upright, unbroken, and stands straight again (loop 6.5 s).

## Why a child gets it

The visible result *is* the meaning: a straight green line turns into a big arch and back, in front of a plain day
sky, with a cause a child knows (a thin thing bows in the wind) and a payoff that also says the half of the word
that separates 曲がる from 折れる — it springs back instead of breaking. The reed is 0.80 u tall against a 1 u kanji,
stands 0.36 u to the word's right (never over a stroke) and bows right-and-toward-the-learner so the curve is seen
broadside; measured from the seat it shows **28%** as big as the kanji (the goal asks 8) and 100% of both the reed
and the word are visible. The deepest curve now turns the stalk's tip **80°** (TH 1.4 rad), past horizontal —
"far over", not a lean.

## Round 2: the probe fix

The watcher's picture question ("What is the green stalk beside the writing doing?") failed twice: the model saw
"standing perfectly straight and still" — the old blockout was **one rigid cylinder tipped 45°**, which from the
seat is a tilted stick, a straight diagonal line, with no curve anywhere. Fixes, all in the plan and the layout:

- The blockout reed is now **five jointed cylinder segments** (`reed1` … `reed5`) plus the tip box: every key puts
  each segment's bottom on the built arc and rolls it by the arc's tangent there, so at the held curve the stalk is
  a visible **fan of joint angles — a curve**, with the tip's own direction past horizontal. Mid-keys at 2.05 and
  3.75 ride the same arc so the bow and the whip travel it, not a straight line. The probe picture at t 2.9 is now
  the arch itself, and the question passes (2 of 2, both answers, choices shuffled).
- The bend deepened to match: TH 1.05 → **1.4 rad (80°)**, tip at (0.75, 0.56, 0.33) at the deepest curve.
- The arc formula in the plan's builder code was wrong (the height and sideways components were swapped: it put the
  tip at the wrong height). Corrected: `R sin φ` is the height gained, `R (1 − cos φ)` the sideways reach.
- The gust streaks now run at z 0.16 – 0.20, **in front of** the reed (they used to cross through the resting
  stalk: inspect called reed4 SUNK INTO gust at t 1.25).
- `reed2` … `reedTip` carry `"flies": true` in the layout only — a blockout exemption: when the stalk is arched a
  ray straight down from a middle segment misses the segment below, and inspect called them FLOATS ABOVE / SUNK
  INTO. The built reed is one continuous arc rooted at y 0; `rests` still measures `reed1` (not exempt), which
  touches the ground line at every moment.

## What could still look unnatural

- The blockout segments are rigid: between keys the arc is approximated by straight spans (joint misalignment
  ≤ 0.03 u, under the 0.028 u segment radius, so the rims overlap and no gap shows). The built stalk is the true
  arc from the plan's formula; if its bend reads too extreme or too shallow, the one number to change is `TH`.
- The reed is plain kit shapes, not an object task's shape, because the meaning rests on a *deformation*: an object
  can only be a straight reed or a bent reed, never the bend. `objects.json` is `[]` and plan-lint's "the layout
  draws kit shapes" rule is answered under "## Lint notes" in the plan. A reviewer may still want the reed made as
  an object; then the bend has to stay builder-side geometry either way.
- A wind is invisible: if the three pale streaks read as three floating bars rather than air, the fix is thinner and
  more of them (the plan gives 0.30 x 0.012 x 0.012 u), not more motion.
- The idle sway (±0.008 u), the tremble in the held curve (0.012 u) and the settling sway (0.02 u) never overlap in
  time, so the base never lifts more than 0.02 u; a builder who adds a bigger breath will make the reed float off
  its root (plan-lint warns on the sum, answered in Lint notes).
- No person is in the scene, so there is no `looks` goal and no `a.alive` call; the "someone reacts" half of the
  skill is carried by the two leaves shaking loose 0.15 s after the curve lands.

## Checks (real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/165-magaru/plan.md` ->
  `plan-lint: 0 errors, 1 warning` (the `rests` warning — answered under `## Lint notes`: the three lifts never
  overlap, the most the base lifts at one moment is 0.02 u).
- `node scripts/plan-check.mjs w1239730 plans/qwen/qplans/165-magaru/layout.json --goals plans/qwen/qplans/165-magaru/goals.json`
  -> `## Goals the layout can check: 15 of 15 PASS (2 more only once built)`, `no measured faults at any moment`,
  `moves smoothly: no snaps, the loop ends where it starts: no snaps`, `nothing slides by itself: ... every move has
  a cause`. No TOO FAR (there are no reaches: no hands in this scene). The tip moves right 0.39 u, toward the
  learner 0.27 u and down 0.23 u while it bows, holds still (0 u, 0°) from 2.7 to 3.25 and comes back left 0.39 u.
- `node scripts/probe.mjs w1239730 --goals ... --recipe .cache/plan-check/w1239730/layout-effect.json --model basalt`
  -> `## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)`: "bent far over in a
  curve by the wind" all 2 times, and the strip "the stalk is straight, then arched far over, then straight again"
  all 2 times, choices shuffled.

## Where I left the plan

Nowhere. Every goal the layout can check passes, both picture questions pass on the blockout, and the plan gives
the builder exact numbers, names (`reed1` … `reed5`, `reedTip`, `gust`, `leaves`), the corrected arc formula, the
beat seconds and the kit calls.