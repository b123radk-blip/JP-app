# Loop: 094-plan-matsu.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-06T19:13:31.861Z at 0aea76b.

## Qwen plans
pi (basalt): 0 after 6.1 min.
Watcher: BLIND BROKEN: Qwen opened plans/qwen/qplans/094-matsu, q-wait.js
Watcher: outputs there: plans/qwen/qplans/094-matsu/plan.md, plans/qwen/qplans/094-matsu/goals.json, plans/qwen/qplans/094-matsu/layout.json, plans/qwen/qplans/094-matsu/objects.json
plan-check (exit 0): 19 PASS, 0 FAIL, 2 BUILD
```
## Goals the layout can check: 19 of 19 PASS (2 more only once built)
  PASS the bus that comes shows big (t+4.6 to t+6.3): 7 moments, e.g. t+4.75: shows 51% as big as the kanji (needs ≥ 15)
  PASS the learner sees her: 32 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the word: 32 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS she waits at the stop, watching the empty road (t+1 to t+3.3): gal2's face is up to 37° off road (worst near t+3.3) (70 samples, needs ≤ 50°; face the target or move the hold inside the gaze ramp)
  PASS she stays at the stop while she waits (t+0.2 to t+3.4): 13 moments, e.g. t+0.25: at [0.02, -0.01, -0.05] from 0.28,0.28,-0.08
  PASS she lifts her hand to look at her watch (t+1.3 to t+2.3): 4 moments, e.g. t+1.5: at [0.05, -0.1, 0.26] from gal2 right shoulder
  PASS the bus comes along the road to the stop (t+3.4 to t+4.4): bus moves left 0.8u (needs ≥ 0.5; all of it: left (toward the kanji) 0.8)
  PASS the bus stops at the stop (t+4.5 to t+6.4): bus drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 3°; worst near t+4.5)
  PASS she turns her body to the bus (t+4.6 to t+5.2): gal2 turns 24° (needs ≥ 20)
  PASS she looks at the bus (t+5.3 to t+6.3): gal2's face is up to 24° off bus (worst near t+6.3) (31 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS her right hand goes up beside her head (t+5.2 to t+6.2): 4 moments, e.g. t+5.25: at [-0.04, 0.21, 0.15] from gal2 right shoulder
  PASS her left hand goes up beside her head too (t+5.4 to t+6.1): 3 moments, e.g. t+5.5: at [0.09, 0.24, -0.05] from gal2 left shoulder
  PASS nothing passes into her: 32 moments, e.g. t+0: nothing passes into it
  BUILD the thing that pulls up is a bus: a picture question (scripts/probe.mjs), asked once built
  BUILD the payoff: the waiting ends and she greets it: a picture question (scripts/probe.mjs), asked once built
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
```
plan-lint: 0 errors, 1 warning
```
WARN kit: a.nod(k, t) is turn(Head, 0.28 k max(0, sin 7t)): with t = v the nod depends on the seconds and can be ~0
    -> nod your own way: a.turn('Head', 0.25 * inOut(v, a, 0.15, b, 0.15)) — try it with kit-try
plan-lint: 0 errors, 1 warning
```
Watcher: queued the build 094b-matsu-build.md from this plan.
## Outcome: PLANNED (blind broken), build 094b-matsu-build queued (6.2 min, 0 Opus calls)
