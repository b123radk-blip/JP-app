# Loop: 071b-matsu-build.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-06T14:04:08.620Z at fcfe6cc.

## Round 1: Qwen builds
pi (basalt): 0 after 4.4 min.
Watcher's checks: npm test passed; ## Goals: 19 of 19 PASS
```
  PASS the traffic light shows big: 14 moments, e.g. t+0: shows 46% as big as the kanji (needs ≥ 15)
  PASS the green lamp reads as a lamp of its own: 14 moments, e.g. t+0: shows 6% as big as the kanji (needs ≥ 5)
  PASS the star burst pops above the light (t+3.4 to t+4): 2 moments, e.g. t+3.5: shows 8% as big as the kanji (needs ≥ 5)
  PASS she stands beside the light, not in it: 14 moments, e.g. t+0: 0.29u apart (needs ≥ 0.05)
  PASS the learner sees the girl: 14 moments, e.g. t+0: 99% visible (needs ≥ 85)
  PASS the word is in view: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes into her: 14 moments, e.g. t+0: nothing passes into it
  PASS nothing passes into the light: 14 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she stays at the kerb while the light is red (t+0.4 to t+1.2): gal2 drifts up to 0u and turns up to 0° (needs ≤ 0.03u, ≤ 5°; worst near t+0.4)
  PASS she fidgets at the red light: a little hop (t+1.35 to t+1.53): gal2 moves up 0.02u (needs ≥ 0.01; all of it: back where it started)
  PASS she jumps for joy when the light turns green (t+3.3 to t+3.62): gal2 moves up 0.03u (needs ≥ 0.02; all of it: up 0.03)
  PASS she watches the red light while she waits (t+0.6 to t+1): gal2's face is up to 8° off lampRed (worst near t+0.6) (13 samples, needs ≤ 30°; face the target or move the hold inside the gaze ramp)
  PASS she watches the green lamp when it comes on (t+3.6 to t+4.4): gal2's face is up to 23° off lampGreen (worst near t+3.6) (25 samples, needs ≤ 30°; face the target or move the hold inside the gaze ramp)
```
local reviewer reviews (call 1 of 2)
local basalt: approve

> All 19 goals PASS with no snaps and no faults; beats match the plan within 0.2 s and every plan position/size is kept. The only deviation (the burst between-args fix, fade 4.0→4.25) is correct and well-documented: the plan's literal snippet collapsed the burst and its own goal window is incompatible with its fall start, and both burst moments pass.

## Outcome: APPROVED by local basalt (4.9 min, 1 local review call)
