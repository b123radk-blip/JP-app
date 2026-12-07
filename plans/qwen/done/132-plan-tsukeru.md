# Report: 132-plan-tsukeru

## What I changed
Four new files, no scene code:
- `plans/qwen/qplans/132-tsukeru/plan.md` — the plan (idea, three scored ideas with the pick, the payoff, the people
  and props with sizes/positions/names, the beats over an 8 s loop, the goals and checks, the kit calls, lint notes).
- `plans/qwen/qplans/132-tsukeru/goals.json` — 10 goals (big, two visible, the button point, the touch, the hand's
  move, looks, clear, two picture questions).
- `plans/qwen/qplans/132-tsukeru/layout.json` — the blockout: `desk` and `tv2` library objects at real size, `gal3`
  at ADULT with her three reaches, her bow, her glances and her body sway.
- `plans/qwen/qplans/132-tsukeru/objects.json` — two reused library objects (`tv2`, `desk`); nothing new to make.

## The idea in one sentence, and why a child gets it
A woman beside a low desk presses the flat TV's power button with one finger and its dark screen lights up at once
with a bright picture while she takes her hand off and watches it. A child gets it because the cause (her finger on the
button), the result (a dark screen becoming a bright picture, the power light red → green) and the reaction (she turns
to it and nods) are all on screen, and it is the card's own sentence (テレビをつけて). The loop returns to its start
with a second press at 7.0 s, so t = 8 looks like t = 0.

## What could still look unnatural
- The TV's `on` state is a build-time option of `tv2`, so the switch is two instances of the object (dark and bright)
  with a plain visibility flip at 2.20 s, hidden by a warm burst; if the flip reads as a hard cut, the burst is the fix.
- She presses a button at the bezel's bottom-right corner (y 0.456) from a standing pose: the plan gives her a small
  torso bow and an aim point measured to touch the surface (0.25u reach against a 0.28u arm). If the built hand sinks
  into the bezel or misses, move the aim point, never her feet.
- The second press near the end is only the loop closing; a viewer could read it as 消す. It is 0.6 s of hand motion.

## Checks
- `node scripts/plan-lint.mjs plans/qwen/qplans/132-tsukeru/plan.md` → `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1610400 … --goals … --times 1,2.2,3.4`:
  `## Goals the layout can check: 9 of 9 PASS (7 more only once built)` — every reach OK (right 0.25u and 0.28u,
  left 0.28u against a 0.28u arm, no TOO FAR), `touches` 20 of 475 skin points within 0.01u, `looks` 49° worst,
  `moves smoothly: no snaps, the loop ends where it starts: no snaps`, every realism line PASS.
- The one FAIL is plan-check's own picture pass: `FAIL inspect did not finish`. On this card (a kana-only word)
  `inspect.mjs --recipe <blockout> --goals <goals> --times <moments>` throws inside the app's kanji reveal
  (`reveal.js` → `tube.js` `pointAt`); the same run without `--goals`, or with `--scan 0.5` and the goals, finishes.
  So `seat.jpg` and the fault list were not produced by that pass; the plan tells the builder the workaround.

## The last plan-check Goals line
`## Goals the layout can check: 9 of 9 PASS (7 more only once built)`
