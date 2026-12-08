# Report: 165-plan-magaru (曲がる "to bend; to curve", card w1239730)

I am the planner here: no scene code was written. Files: `plans/qwen/qplans/165-magaru/plan.md`, `goals.json`,
`layout.json`, `objects.json`, all committed as `Qwen plans 曲がる (task 165)`.

## The idea in one sentence

A tall green reed stands to the right of the word, a gust blows past, it **bows far over into a deep C-curve and
holds it** while two leaves shake loose, then whips back upright, unbroken, and stands straight again (loop 6.5 s).

## Why a child gets it

The visible result *is* the meaning: a straight green line turns into a big arch and back, in front of a plain day
sky, with a cause a child knows (a thin thing bows in the wind) and a payoff that also says the half of the word
that separates 曲がる from 折れる — it springs back instead of breaking. The reed is 0.80 u tall against a 1 u kanji,
stands 0.36 u to the word's right (never over a stroke) and bows right-and-toward-the-learner so the curve is seen
broadside; measured from the seat it shows **28%** as big as the kanji (the goal asks 8) and 100% of both the reed
and the word are visible.

## What could still look unnatural

- The blockout tips a *rigid* cylinder 45° as a stand-in for the built stalk's arc, so the plan's tip numbers (0.48 u
  right, 0.24 u down) are the rigid proxy; the built arc (60° of tip turn, length kept at 0.80 u) lands further, at
  (0.90, 0.42, 0.44). If the builder's arc reads as too extreme or too shallow, the one number to change is `TH`.
- The reed is plain kit shapes, not an object task's shape, because the meaning rests on a *deformation*: an object
  can only be a straight reed or a bent reed, never the bend. `objects.json` is `[]` and plan-lint's "the layout draws
  kit shapes" rule is answered under "## Lint notes" in the plan. A reviewer may still want the reed made as an
  object; then the bend has to stay builder-side geometry either way.
- A wind is invisible: if the three pale streaks read as three floating bars rather than air, the fix is thinner and
  more of them (the plan gives 0.30 x 0.012 x 0.012 u), not more motion.
- The idle sway (±0.008 u) and the tremble in the held curve (0.012 u) add to 0.02 u, the most the `rests` rule
  allows: a builder who adds a bigger breath will make the reed float off its root.
- No person is in the scene, so there is no `looks` goal and no `a.alive` call; the "someone reacts" half of the
  skill is carried by the two leaves shaking loose 0.15 s after the curve lands.

## Checks (real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/165-magaru/plan.md` ->
  `plan-lint: 0 errors, 2 warnings` (both warnings — `rests` and `flies` — answered under `## Lint notes`).
- `node scripts/plan-check.mjs w1239730 plans/qwen/qplans/165-magaru/layout.json --goals plans/qwen/qplans/165-magaru/goals.json`
  -> `## Goals the layout can check: 15 of 15 PASS (2 more only once built)`, `moves smoothly: no snaps, the loop ends
  where it starts: no snaps`, `nothing slides by itself: ... every move has a cause`, and under `## Faults measured
  over the whole loop`: `no measured faults at any moment`. No TOO FAR (there are no reaches: no hands in this scene).
- The two BUILD lines are the picture questions (the key thing at t 2.9, the payoff as the strip [0.4, 2.9, 5.0]),
  which only exist once the scene is built.

## Where I left the plan

Nowhere. Every goal the layout can check passes, and the plan gives the builder exact numbers, names (`reed`,
`reedTip`, `gust`, `leaves`), the arc formula, the beat seconds and the kit calls.