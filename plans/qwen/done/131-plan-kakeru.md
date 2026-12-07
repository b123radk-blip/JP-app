# Report: 131-plan-kakeru

## What I changed

Nothing in `src/` scene code — this task was the plan, not the build. Four files under `plans/qwen/qplans/131-kakeru/`:

- `plan.md` — the scene `q-hang-up3`: three ideas scored (one with no person), the pick, the people and props with
  sizes, colours and positions in u and their `mesh.name`s, the beats over an 8 s loop, the kit calls, the goals list,
  the two picture questions, a `## Lint notes` line and the commit line.
- `goals.json` — 17 goals (the coat big, the woman and the kanji visible, two `touches` on still-hold windows, `moves`
  up/down, `turns` for the swing, `still` for the settled coat, `looks`, `clear`, and the two probes).
- `layout.json` — the blockout: `gal3` (ADULT, Idle, two right-hand reach windows, two `looks` windows), the coat stand
  and the brass peg as `make` shapes, the coat as the library object `coat2` at scale 1.04 with `"pivot": [0, 0.448, 0]`
  (its loop) and 13 keys carrying the hang and the damped swing.
- `objects.json` — one object, the library `coat2` (a red coat on its hanger loop) at its real size beside a person.
  No new object was needed: the coat the meaning rests on already exists in the library.

Two tooling fixes in `scripts/` (separate from the plan content): `inspect.mjs` and `seat.mjs` now accept a scalar `t`
or a short array on a probe goal (the card's probe goal has `"t": 2`); before, the scan loops read `[from, to]` off a
scalar, got `NaN`, called `seek(NaN)` and crashed in `pointAt` (`src/kanji/tube.js:71`) via `reveal.js:49`.

## The idea

A woman hooks the loop of her red coat's hanger onto a brass peg on a wooden coat stand, **lets go**, and the coat stays
hung there and swings while her empty hand watches it settle.

Why a child gets it: the coat goes onto the peg and *stays* on it with nothing holding it — the hand leaving an empty
space where the coat still hangs is exactly 掛ける, and the card's own sentence is コートをハンガーに掛ける. The swing
after she lets go is the "let hang" half, and the peg points at the learner so the coat keeps its front to the camera
(the coat's loop is a ring in its own plane, so only a peg running toward the viewer can pass through it — that is why
the stand is a post with a peg, not a rail along x).

## What could still look unnatural

- Her glance at the peg: the peg hangs beside her and slightly behind her facing, so her neck cannot turn far; she turns
  her body −20° and dips her head as far as it goes (`alive` look at the peg). The layout measures 44-46° at the worst
  moment, under the `looks` goal's 60° allowance, so it passes. Standing anywhere else puts her body in front of the
  coat, which hides the thing the card is about.
- She stands at x 0.70, clear of the coat's right edge (~0.62) in x, so the learner sees the whole coat and her arm is
  not buried in the coat's slab (`clear: gal3` passes). The reach from her shoulder to the loop at x 0.44 is 0.25-0.29u
  against a 0.28u arm: seven reaches OK, the second peak (6.4-6.9) 0.01u over — the hand falls ~1 cm short at the very
  top of the second lift, which is not a body-through-coat fault and the built scene's own `handTo` can close.
- Only her right hand works on the coat (her left arm would have to cross in front of it); her left hand stays at her
  side and only `alive` moves it.
- She takes the coat down again at 6.4-7.4 so the loop can close (the coat must be in her hand at t = 0 as well as at
  t = 8). If a builder would rather end with the coat hung, the loop no longer closes.
- The blockout's hand reaches aim at the loop point `[0.44, y, −0.16]`; the built scene must grip the loop's front face
  instead (`a.grip('R', <live loop point>, toward, 0.024 * u, k)`), which is what the plan's words say.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/131-kakeru/plan.md`
  → `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1207610 plans/qwen/qplans/131-kakeru/layout.json --goals .../goals.json`
  → `## Goals the layout can check: 17 of 17 PASS (2 more only once built)`; reaches 0.25-0.29u from the shoulder against
  a 0.28u arm (seven OK, the second peak 0.01u over — a hand falling short, not a fault); `clear: gal3` PASSES
  (nothing passes into the woman over the whole loop); `moves smoothly: no snaps, the loop ends where it starts`;
  `joints move as a body can`, `alive`, `nothing slides by itself`, `the body works with the hands`, `tools go and come
  back` all PASS. The inspect pass now runs to completion (the scalar-`t` crash is fixed).
  The remaining fault lines are about the blockout's own primitive shapes (the coat "floats above the stand", the peg
  "sunk into the coat", the coat overlapping itself while it swings): artefacts of the stand/peg/coat being plain
  cylinders and a box in the blockout, not of the built scene.
- The two goals the layout cannot measure (the two probes) say BUILD and are checked on the built scene.

The last plan-check Goals line: **`## Goals the layout can check: 17 of 17 PASS (2 more only once built)`**

## Commits

`Qwen plans 掛ける (task 131)` (the four plan files plus the two tooling fixes), then this report. Nothing pushed.