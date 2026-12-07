# Report: 132-plan-tsukeru

## What I changed
Four plan files, no scene code:
- `plans/qwen/qplans/132-tsukeru/plan.md` — the plan (idea, three scored ideas with the pick, the payoff, the people
  and props with sizes/positions/names, the beats over an 8 s loop, the goals and checks, the kit calls, lint notes).
- `plans/qwen/qplans/132-tsukeru/goals.json` — 10 goals (big, two visible, the button point, the touch, the hand's
  move, looks, clear, two picture questions).
- `plans/qwen/qplans/132-tsukeru/layout.json` — the blockout: `desk` and `tv2` library objects at real size, `gal3`
  at ADULT with her three reaches, her two bows, her glances and her body sway.
- `plans/qwen/qplans/132-tsukeru/objects.json` — two reused library objects (`tv2`, `desk`); nothing new to make.

This is the revised plan (round 2). Fixed since the first commit:
- **The inspector crash** (`plan-check` exiting 2 at `inspect.mjs`): the two probe goals carried a bare scalar
  `"t": 3.2`, but `inspect.mjs` reads `g.t[0]` and `g.t[1]`, so the moment went NaN and the kanji reveal threw inside
  `tube.js` `pointAt`. A single moment is now written as a list (`"t": [3.2, 3.2]`); `inspect` runs clean with
  `--goals`, so `plan-check`'s picture pass finishes and writes `seat.jpg`.
- **The desk / TV clips** (`gal3 PASSES INTO desk` and `tv` at the press): the desk is scaled 1 → 0.9 and moved to
  x 0.29 (its top drops 0.38 → 0.344), the TV is lowered to y 0.344 to sit on it, and the right-hand reach target and
  the goals' button point drop 0.04 to match. The right hand is 0.27-0.28u from the shoulder against a 0.28u arm
  (still OK) and clears the desk.
- **The `looks` margin**: the second look window widened [2.8, 5.4] → [2.6, 5.8], so the gaze is held through the whole
  goals window; her face now measures at most 1° off the TV (it had been sitting exactly on the 60° limit at the
  window's end).

## The idea in one sentence, and why a child gets it
A woman beside a low desk presses the flat TV's power button with one finger and its dark screen lights up at once
with a bright picture while she takes her hand off and watches it. A child gets it because the cause (her finger on the
button), the result (a dark screen becoming a bright picture, the power light red → green) and the reaction (she turns
to it and nods) are all on screen, and it is the card's own sentence (テレビをつけて). The loop returns to its start
with a second press at 7.0 s, so t = 8 looks like t = 0.

## What could still look unnatural
- The TV's `on` state is a build-time option of `tv2`, so the switch is two instances of the object (dark and bright)
  with a plain visibility flip at 2.20 s, hidden by a warm burst; if the flip reads as a hard cut, the burst is the fix.
- She presses a button at the bezel's bottom-right corner (0.518, 0.418, −0.173) from a standing pose: the plan gives
  her a small waist bow (`a.bow(0.3)` on the press, `a.bow(0.2)` on the loop's return) and an aim point
  (0.535, 0.42, −0.14) measured to touch the surface (0.27u reach against a 0.28u arm). If the built hand sinks into
  the bezel or misses, move the aim point, never her feet.
- The `tv2` object's own screen decal reads `FLOATS ABOVE` the body by 0.03u in the inspect pass. That is a property
  of the library object (the decal is stuck to the bezel's front, inset within its frame), so the built scene shows
  the same line; the plan's lint notes explain why it is not a placement error and why the decal must not be moved.
- The second press near the end is only the loop closing; a viewer could read it as 消す. It is 0.6 s of hand motion.

## Checks
- `node scripts/plan-lint.mjs plans/qwen/qplans/132-tsukeru/plan.md` → `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1610400 … --goals …` → exit 0, every reach OK (right 0.27-0.28u, left 0.28u against a
  0.28u arm, no TOO FAR), `touches` 0.008u from skin to surface (12 of 475 skin points within 0.01u), `looks` 1°
  worst, `moves smoothly: no snaps, the loop ends where it starts: no snaps`, every realism line PASS. The one fault
  is the `tv2` screen decal's `FLOATS ABOVE` (0.03u), explained above.

## The last plan-check Goals line
`## Goals the layout can check: 14 of 14 PASS (2 more only once built)`