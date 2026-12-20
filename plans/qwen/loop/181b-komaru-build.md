# Loop: 181b-komaru-build.md

Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high): pi --provider muse-local --model glimmer_1_5 --thinking low; repair rounds --thinking high.

Started 2026-12-20T04:32:51.333Z at c9f0d02.

## Round 1: Qwen builds
pi (glimmer-mix): 0 after 8.1 min.
Watcher's checks: npm test passed; ## Goals: 19 of 19 PASS
```
  PASS his right hand scratches his head (t+4.8 to t+5.5): 2 moments, e.g. t+5: 0.09u apart (needs ≤ 0.15)
  PASS nothing passes through him: 16 moments, e.g. t+0: nothing passes into it
  PASS the learner sees him: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the door shows big: 16 moments, minimum at t+3.5: shows 58.75% as big as the kanji (needs ≥ 15) [450/766 pixels]
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS his left hand goes out to the knob (t+1 to t+1.4): guy2 left hand moves right 0.34u (needs ≥ 0.1; all of it: right 0.34, up 0.28, away 0.05)
  PASS the door does not open: it stays still while he pulls (t+1.4 to t+3.2): door drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+1.4)
  PASS his left hand stays on the knob while he pulls (t+1.45 to t+3.2): 10 moments, e.g. t+1.45: touching (35 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS the learner sees the door (t+0 to t+1): 5 moments, e.g. t+0: 76% shows in the picture (needs ≥ 60); covered by guy2 (own body: hand, arm or hair)
  PASS the learner sees his eyes when he gives up (t+3.8 to t+6.8): 17 moments, e.g. t+3.8: 65% shows in the picture (needs ≥ 60)
  PASS the learner sees the door while he gives up (t+4.4 to t+5.6): 8 moments, e.g. t+4.4: 76% shows in the picture (needs ≥ 60); covered by guy2 (own body: hand, arm or hair)
  PASS picture question: what he is doing: answered "trying to open a door that will not open" all 2 times, choices shuffled (.cache/qwen-check/181b-komaru-build/probe/probe-1.png)
  PASS picture question: what is next to the man: answered "a house door" all 2 times, choices shuffled (.cache/qwen-check/181b-komaru-build/probe/probe-2.png)
```
local reviewer reviews (call 1 of 2)
local glimmer-mix: approve

> All 19 goals pass (17 measured + 2 probes answered correctly twice), no snaps, code check clean, and every beat lands on plan timing (step-in 1.0-1.3, scratch 4.4-4.8, shrug 5.6-6.1, rest by 7.3). The two whole-loop SUNK faults are door-object-internal sub-meshes (frame/knob plate into the leaf, confirmed in src/effects/pieces/objects/door.js), exactly as the plan predicted. The pull amplitude (0.01u vs plan 0.07u) is a documented, measured trade-off against the plan's own touches goal, and the probes still read the scene as trying to open a door that will not open.

## Outcome: APPROVED by local glimmer-mix (9.9 min, 1 local review call)
