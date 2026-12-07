# Report: 131-plan-kakeru

## What I changed

Nothing in `src/` — this task was the plan, not the build. I wrote four new files under `plans/qwen/qplans/131-kakeru/`:

- `plan.md` — the scene `q-hang-up3`: three ideas scored (one with no person), the pick, the people and props with
  sizes, colours and positions in u and their `mesh.name`s, the beats over an 8 s loop, the kit calls, the goals list,
  the two picture questions, a `## Lint notes` line and the commit line.
- `goals.json` — 13 goals (the coat big, the woman and the kanji visible, two `touches`, `moves` up/down, `turns` for
  the swing, `still` for the settled coat, `looks`, `clear`, and the two probes).
- `layout.json` — the blockout: `gal3` (ADULT, Idle, two right-hand reaches, two `looks` windows), the coat stand and
  the brass peg as `make` shapes, the coat as the library object `coat2` at scale 1.04 with `"pivot": [0, 0.448, 0]`
  (its loop) and 13 keys carrying the hang and the damped swing.
- `objects.json` — one object, the library `coat2` (a red coat on its hanger loop) at its real size beside a person.
  No new object was needed: the coat the meaning rests on already exists in the library.

## The idea

A woman hooks the loop of her red coat's hanger onto a brass peg on a wooden coat stand, **lets go**, and the coat stays
hung there and swings while her empty hands watch it settle.

Why a child gets it: the coat goes onto the peg and *stays* on it with nothing holding it — the two hands leaving an
empty space where the coat still hangs is exactly 掛ける, and the card's own sentence is コートをハンガーに掛ける. The
swing after she lets go is the "let hang" half, and the peg points at the learner so the coat keeps its front to the
camera (the coat's loop is a ring in its own plane, so only a peg running toward the viewer can pass through it — that
is why the stand is a post with a peg, not a rail along x).

## What could still look unnatural

- Her glance at the peg: the peg hangs beside her and slightly behind her facing (peg z −0.02, she stands at z +0.20
  facing the learner), so her head turns **58°**, which is about as far as a neck goes. The `looks` goal allows 60°.
  Standing anywhere else puts her body in front of the coat, which hides the thing the card is about.
- The two-hand look: only her right hand works on the coat (her left arm would have to cross in front of it); her left
  hand stays at her side and only `alive` moves it. If that reads as too empty, a builder could add a light touch on
  the coat's near shoulder during 1.0-2.5 without changing any number here.
- She takes the coat down again at 6.4-7.4 so the loop can close (the coat must be in her hand at t = 0 as well as at
  t = 8). If a builder would rather end with the coat hung, the loop no longer closes.
- The blockout's hand reaches aim at the coat by name (`"to": "coat"`), so in `seat.jpg` her hand sits at the coat's
  middle; the built scene must grip the loop's front face instead (`a.grip('R', <live loop point>, toward, 0.024 * u, k)`),
  which is what the plan's words say.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/131-kakeru/plan.md`
  → `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1207610 plans/qwen/qplans/131-kakeru/layout.json --goals .../goals.json`
  → `## Goals the layout can check: 13 of 13 PASS (6 more only once built)`; reaches `0.13u` and `0.12u` from the
  shoulder against a `0.28u` arm, both OK (no TOO FAR); `moves smoothly: no snaps, the loop ends where it starts: no
  snaps`; `joints move as a body can`, `alive`, `nothing slides by itself`, `the body works with the hands`,
  `tools go and come back` all PASS. No fault lines were listed.
  Its own inspect pass then ends with an internal error (`TypeError ... at pointAt (src/kanji/tube.js:71)` from
  `reveal.js`) after printing everything above; the card alone inspects fine
  (`node scripts/inspect.mjs w1207610 --quick` → `No measured faults.`), so it is a blockout/preview interaction, not
  this plan's numbers. It is noted in plan.md for the builder.
- The six goals the layout cannot measure (`big`, the two `visible`, `clear`, the two probes) say BUILD and are checked
  on the built scene.

The last plan-check Goals line: **`## Goals the layout can check: 13 of 13 PASS (6 more only once built)`**

## Commits

`Qwen plans 掛ける (task 131)` (the four files), then this report. Nothing pushed.