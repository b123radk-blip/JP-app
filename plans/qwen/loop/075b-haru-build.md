# Loop: 075b-haru-build.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-06T14:28:43.659Z at fc3cd3d.

## Round 1: Qwen builds
pi (basalt): 0 after 3.3 min.
Watcher's checks: npm test passed; ## Goals: 12 of 12 PASS
```
  PASS the poster shows big: 14 moments, e.g. t+0: shows 36% as big as the kanji (needs ≥ 15)
  PASS the learner sees her: 14 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through her: 14 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS the poster stays stuck on the wall (t+0 to t+7): poster drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+0)
  PASS her left hand presses the poster (skin on its face) (t+1.1 to t+2.6): 9 moments, e.g. t+1.1: 0.013u from skin to surface (0 of 475 skin points within 0.01u); to meet the hand the poster would move 0.013u toward the learner (needs ≤ 0.015)
```
local reviewer reviews (call 1 of 2)
local basalt: approve

> All 12 goals PASS with no faults, no snaps, and a closed 7 s loop; beats match the plan within 0.2 s, the poster shows 76-91% visible and 36% as big as the kanji, and the hand-to-poster touch is 0.013u. The three numeric deviations (localToWorld, contact z -0.071, withdraw until 2.55) and the catalog +2 are each forced by the plan's own numbers or checks and are correctly documented.

## Outcome: APPROVED by local basalt (3.9 min, 1 local review call)
