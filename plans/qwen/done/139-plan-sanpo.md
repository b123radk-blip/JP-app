# Report: 139-plan-sanpo (plan for 散歩 "walk; stroll", card w1303620)

## The idea in one sentence

A woman takes a slow walk along a garden path with her shiba trotting a step beside her, stops by the park bench to
look down at the dog while it drops its head and sniffs the path, then strolls back — 散歩 is a walk, unhurried, with
a dog, not a trip anywhere.

## Why a child gets it

On screen at a glance: a person's legs stepping along a named path strip, a dog moving with her at half her height, a
park bench, a hedge and a flower pot beside the path. The three things a child needs (someone walking, a path, no
destination) are all visible from t+1.3, and the stop-and-sniff at 3.9 to 4.7 s says the pace is a *stroll*, not a
hurry. Ideas section in `plan.md`: idea 1 (woman + dog + bench stop) scored 14 against a dog-only path walk (13) and a
grandfather with a cane (13).

## What could still look unnatural

- **Walking in a loop.** The stroll goes right (1.3 to 3.4 s), stops, then comes back the same way (5.1 to 7.0 s). With
  the stop, the bench and the glances at the dog it should read as a stroll rather than pacing, but a builder should
  judge the return leg by eye: if it reads as pacing, the alternatives are a shorter return (she stops facing the
  learner at the end instead of walking back) or a slower return walk.
- **The blockout plays `Idle` only** (its hard Idle/Walk clip switches jumped a foot 0.2u in one frame, which the motion
  check fails). So the blockout proves the positions, turns, faults and goals, but **not** the leg motion: the built
  scene must blend Idle and Walk with `poseBlend(..., 0.3, k)` exactly as the plan's code notes say, and the builder
  must run `motion` on the built scene to check the blends.
- **The dog walks 0.32u in front of her** (z 0.62 against her 0.30). Her nearest hand measured 0.08u from the dog's
  body at the closest moment with no fault, but a built scene with a wider arm swing could clip it; the plan says to
  move the dog to z 0.66 rather than shorten her stride.
- **The bench is half behind her** when she stops in front of it (55% visible at the worst moment), so the `visible`
  goal asks 50%.
- The scene is untested in a headset: nobody here can check how it reads at real size and distance.

## Checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/139-sanpo/plan.md` → `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1303620 plans/qwen/qplans/139-sanpo/layout.json --goals .../goals.json --times 0.6,2.4,4.3`
  → `## Goals the layout can check: 21 of 21 PASS (2 more only once built)`,
  `## Snaps ...: no snaps`, `## Faults measured over the whole loop: no measured faults at any moment`.
  The last Goals lines:
  - PASS the woman shows big (65% at t+0, needs ≥ 15) · PASS the dog shows big (11%, needs ≥ 8)
  - PASS the learner sees the woman (99%, needs ≥ 85) · PASS the learner sees the dog (100%, needs ≥ 85)
  - PASS the learner sees the kanji (100%, needs ≥ 95) · PASS the learner sees the bench (≥ 50)
  - PASS nothing passes through the woman · PASS both `looks` goals (glance at the dog, 0.45-0.65 and 4.2-4.5)
  - PASS she strolls right 0.53u (1.3-3.4) · PASS the dog trots right 0.43u · PASS she turns 90° onto the path
  - PASS she stops and stays (0u, 0°) · PASS the dog stops with her · PASS she strolls back left 0.53u
  - PASS moves smoothly: no snaps · PASS joints, alive, nothing slides, body with hands, tools return
  - BUILD what the woman is doing (probe) · BUILD what happens from picture 1 to picture 3 (probe strip) — asked once built
- The two picture questions are the only goals a layout cannot check; they are for `scripts/probe.mjs` after the build.
- I read `.cache/plan-check/w1303620/seat.jpg` (t+0.6, t+2.4, t+4.3): the kanji, the word label and both actors are in
  frame, the path, bench, hedge, lamp and flower pot read beside and behind them, and she is never cut off by the
  picture's right edge.

## Files

`plans/qwen/qplans/139-sanpo/plan.md`, `goals.json`, `layout.json`, `objects.json` (two library objects reused:
`bench`, `potted-flower`; nothing new to make). No scene code was written.