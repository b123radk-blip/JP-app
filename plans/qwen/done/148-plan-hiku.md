# Report: 148-plan-hiku (planner run for card w1419370 弾く "to play")

## What I wrote

`plans/qwen/qplans/148-hiku/plan.md`, `goals.json`, `layout.json`, `objects.json` — the plan, its measurable goals,
the checked blockout and the one new object the card needs. No scene code was written (planner run).

**The idea in one sentence:** a woman stands holding a guitar, sweeps her right hand down over the strings every
0.8 s, and a golden note pops out of the soundhole and floats up with every sweep while she watches her hands.

**Why a child gets it:** what is on screen *is* the meaning — the guitar under a hand that keeps sweeping over its
strings, and notes rising out of the instrument with each sweep; nothing else has to be explained. The guitar is a
made-first object (figure-8 body, black soundhole, six pale strings) checked alone by an object task before the
build, with an identity probe and a tell probe.

## Checks (the real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/148-hiku/plan.md`: `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1419370 plans/qwen/qplans/148-hiku/layout.json --goals .../goals.json --times 1,2,3.5,5.5`:
  - `## Goals the layout can check: 18 of 18 PASS (2 more only once built)` (the two BUILD goals are the picture
    probes, asked once built)
  - reaches: all 14 OK (right hand 0.24-0.28, left 0.20; her arm is 0.28) — no TOO FAR
  - `PASS moves smoothly: no snaps, the loop ends where it starts: no snaps`
  - faults over the whole loop: one line left, meant and explained in the plan's Lint notes:
    `t+6 to t+7.5 (worst at t+6.75): model gal2: 83% visible (17% behind the guitar); shows 67% as big as the kanji`
    — the guitar crosses in front of her torso as she plays; her `visible` goal is 80 and the seat map shows her
    clearly (head, arms, legs).

## What could still look unnatural

- The loop is 8.4 s, not 8: her Idle clip is 4.2 s, and at loop 8 the clip phase at the wrap snapped the hands
  (found in the first layout check). 8.4 = two Idle cycles, so the loop closes; the plan says why.
- The guitar is carried by her left hand on the neck (the inspection counts it as held, in the air on purpose); a
  real player also leans it on a thigh — standing and carrying it reads fine at the seat but is not how a seated
  guitarist holds it.
- The right hand hovers just over the strings (0.02-0.03 u above the soundhole) rather than touching them; the
  sweep goals measure the hand's 0.07 u down-and-back strokes, not contact.
- The left hand crosses slightly in front of her chest to the neck point (x 0.55 vs her centre 0.60): that is what
  a fretting hand does, and the reach is 0.20 of her 0.28 arm, but a builder should keep the fingers on the neck's
  front face, never inside it.
- The notes drift toward the kanji (−x) on purpose: drifting right put them through her body in the first check
  (PASSES INTO near FistL); at x ≤ 0.40 they stay clear of her (her body starts at x 0.415).

## Last plan-check Goals line

`## Goals the layout can check: 18 of 18 PASS (2 more only once built)`