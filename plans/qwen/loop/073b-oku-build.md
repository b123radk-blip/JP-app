# Loop: 073b-oku-build.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-06T14:13:44.936Z at 55d329b.

## Round 1: Qwen builds
pi (basalt): 0 after 9.3 min.
Watcher's checks: npm test passed; ## Goals: 20 of 20 PASS
```
  PASS the bag shows big: 14 moments, e.g. t+0: shows 16% as big as the kanji (needs ≥ 8)
  PASS the star pop shows above the bag at the payoff (t+3.4 to t+3.95): 1 moments, e.g. t+3.5: shows 7% as big as the kanji (needs ≥ 5)
  PASS her hand is off the bag once it is on the table (t+3.6 to t+4.6): 2 moments, e.g. t+4: 0.09u apart (needs ≥ 0.05)
  PASS the bag sits over the middle of the table top (t+2.7 to t+4.7): 4 moments, e.g. t+3: at [-0.02, 0.11, 0.06] from 0.56,0.18,-0.05
  PASS the learner sees the girl: 14 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the word is in view: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the bag reads: 14 moments, e.g. t+0: 99% visible (needs ≥ 60)
  PASS nothing passes into her: 14 moments, e.g. t+0: nothing passes into it
  PASS nothing passes into the table: 14 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she lifts the bag up off the ground and carries it toward the table (t+1 to t+1.8): bag moves up 0.22u (needs ≥ 0.2; all of it: up 0.22, away 0.05, right 0.02)
  PASS she lowers the bag onto the table top (t+1.8 to t+2.6): bag moves down 0.13u (needs ≥ 0.1; all of it: down 0.13, away 0.13, right 0.02)
  PASS the bag stays on the table while she takes her hand away, straightens up and nods (t+2.7 to t+4.7): bag drifts up to 0u and turns up to 0° (needs ≤ 0.008u, ≤ 5°; worst near t+2.7)
  PASS she brings the bag back down to her side at the end of the loop (t+5.7 to t+6.4): bag moves down 0.22u (needs ≥ 0.15; all of it: down 0.22, toward you 0.05, left (toward the kanji) 0.02)
  PASS her left hand holds the bag by its handle while she carries and sets it down (t+0.4 to t+2.6): 11 moments, e.g. t+0.4: touching (79 of 475 skin points within 0.01u) (needs ≤ 0.02)
```
local reviewer reviews (call 1 of 2)
local basalt: approve

> 20 of 20 goals PASS with no snaps, no whole-loop faults and every beat within 0.2 s of the plan's table; the bag's measured path, grip contact (79–112 skin points within 0.01u), payoff sparkle and loop seam all match the plan, and the builder's four API translations and three reading fixes are each verified against the repo code and measurements.

## Outcome: APPROVED by local basalt (10.1 min, 1 local review call)
