# Report: 075-plan-haru (plan only — 貼る "to stick; to paste", card w1427900)

I am the planner this run: I wrote `plans/qwen/qplans/075-haru/{plan.md, goals.json, layout.json}` and checked them.
No scene code was written (the card still points at the `q-stick-up2` stub; the builder in 075b builds from the plan).

## The idea in one sentence

A girl presses a bright red poster flat onto a wall, smooths it down and pats it so it stays stuck, then steps back and
nods — the whole meaning of 貼る (to stick / paste something onto a surface) in one look.

## Why a child gets it

What is on screen *is* the meaning: a flat coloured thing, a hand pressing it onto a wall, and it staying there. The
press-and-smooth-down is exactly the act of 貼る (貼るポスター / 貼り紙), the pat is the "it is stuck" moment, and her
satisfied nod is the payoff that it worked. A child who has never seen the word sees someone putting a poster up on a
wall. The poster is large (~35% of the kanji) and high-contrast (red on a warm wall on the day sky), so it reads at a
glance from the seat, to the right of the word.

## What could still look unnatural (for the builder / Opus)

- **The poster is already on the wall** at t=0 and stays stuck the whole loop; the "sticking" is carried by the girl's
  press / smooth / pat rather than by the poster arriving onto the wall. This keeps the loop clean (the poster never has
  to come back, so no fade and no teleport). If a literal "it flies onto the wall" reads better, the sanctioned way is the
  038-kariru fade: the stuck poster fades out where it is and fades back into her hand out of sight before t=7 (with a
  `moves max` goal so it never flies back visibly) — but that adds a carry-reach and a hand-return, so I left it out.
- **The hand contact is tight**: the left-hand reach is 0.27u against her 0.28u arm (OK but near the limit), and the
  contact point must stay a hair *in front* of the poster's face (z ≈ -0.075, the face at -0.135 … -0.11) so the fist
  touches the poster (the `touches` goal) without sinking into it or the wall behind it (the `clear gal2` goal). If a
  `PASSES INTO` line ever shows, pull the contact point toward the learner, never in.
- **The nod** is a small ~15° head dip; `a.nod` can read ~0, so the plan uses `a.turn('Head', 0.26 * inOut(...))`
  (checked with `kit_try`: the head dips at the payoff and nothing snaps).
- **The poster is a plain red rectangle**; a builder may add a simple motif (a white shape or a few lines) so it reads
  even more as a poster / notice, but that is cosmetic and not required.
- **No `looks` goal** (plan-lint warns): the poster is on a wall to her side and a little behind her (~118° off the
  direction she faces the learner), so her face can never point within 35° of it (the neck turns ≤ 75°); a `looks` goal
  measured 111° off and failed. The admire is instead a turn back to the learner and a nod. Explained in plan.md.

## Checks (real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/075-haru/plan.md` → `plan-lint: 0 errors, 1 warning` (the `looks`
  warning above, explained in the plan).
- `node scripts/plan-check.mjs w1427900 …/layout.json --goals …/goals.json --times 1.4,2.2,4.6` →
  **`Goals the layout can check: 12 of 12 PASS`**; reach `gal2 left hand -> [0.8, 0.62, -0.075] … 0.27u from the
  shoulder, arm 0.28u; OK`; `moves smoothly: no snaps, the loop ends where it starts: no snaps`;
  `Faults measured over the whole loop: no measured faults at any moment`.

The 12 passing goals: the poster shows big (35% ≥ 15); the learner sees her (100% ≥ 85) and the kanji (100% ≥ 95); her
left hand presses the poster (touching ≤ 0.015u over t 1.1–2.6); nothing passes through her; the poster stays stuck on
the wall (still, whole loop); plus the motion/realism rules (no snaps, joints in range, alive, nothing slides, the body
works with the hands, tools come back).

Committed as `Qwen plans 貼る (task 075)` (the three plan files) and this report as `Qwen report: 075-plan-haru`.
Not pushed.