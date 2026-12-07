# Loop: 140b-wasureru-build.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-07T07:20:44.123Z at 18496ea.

## Round 1: Qwen builds
Watcher: stopped Qwen's round early: no check run for 12 min after a failing one (FAIL moves smoothly: no snaps, the loop ends where it starts: 1 snap (listed above))
pi (basalt): 1 after 20.7 min.
Watcher's checks: npm test passed; ## Goals: 26 of 27 PASS
```
  PASS the woman shows big: 21 moments, e.g. t+0: shows 102% as big as the kanji (needs ≥ 15)
  PASS the bag in her arms shows big at rest (t+0 to t+0.5): 2 moments, e.g. t+0: shows 11% as big as the kanji (needs ≥ 6)
  PASS the learner sees the woman: 21 moments, e.g. t+0: 95% visible (needs ≥ 85)
  PASS the learner sees the kanji: 21 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the learner sees the bench once she has walked away (t+4.35 to t+4.95): 1 moments, e.g. t+4.5: 81% visible (needs ≥ 50)
  PASS the bag left alone on the bench is seen (t+4.35 to t+4.95): 1 moments, e.g. t+4.5: 100% visible (needs ≥ 60)
  PASS the bag left on the bench reads at its size (t+4.35 to t+4.95): 1 moments, e.g. t+4.5: shows 9% as big as the kanji (needs ≥ 8)
  PASS nothing passes through the woman: 21 moments, e.g. t+0: nothing passes into it
  PASS the bag stays on the bench while she turns and walks away (t+3 to t+4.2): 3 moments, e.g. t+3: bag (red/brown #c08a4e/#7c4a24): touches T2 mesh bench (brown/brown #b5793f/#7a4a26)
  FAIL moves smoothly: no snaps, the loop ends where it starts: 1 snap (listed above)
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she turns to the bench to set the bag down (t+0.5 to t+0.9): gal2 turns 90° (needs ≥ 60)
  PASS she turns around to walk away (t+2.4 to t+3): gal2 turns 180° (needs ≥ 120)
  PASS she walks away from the bench (t+3 to t+3.9): gal2 moves left 0.51u (needs ≥ 0.45; all of it: left (toward the kanji) 0.51)
  PASS she turns to face the learner (t+3.9 to t+4.3): gal2 turns 90° (needs ≥ 60)
  PASS she turns back toward the bag (t+5 to t+5.4): gal2 turns 90° (needs ≥ 60)
  PASS she walks back to the bag (t+5.4 to t+6.3): gal2 moves right 0.51u (needs ≥ 0.45; all of it: right 0.51)
  PASS she stands with the bag in her arms (t+8.3 to t+8.8): gal2 drifts up to 0u and turns up to 0° (needs ≤ 0.06u, ≤ 12°; worst near t+8.3)
  PASS she looks down at the bag in her arms (t+8.4 to t+9.1): gal2's face is up to 16° off bag (worst near t+8.4) (22 samples, needs ≤ 60°; face the target or move the hold inside the gaze ramp)
  PASS her left hand holds the bag at rest (t+0.1 to t+0.5): 4 moments, e.g. t+0.1: touching (138 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS her left hand sets the bag on the bench (t+1.75 to t+2.05): 4 moments, e.g. t+1.75: touching (167 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS her left hand takes the bag off the bench (t+6.72 to t+6.98): 4 moments, e.g. t+6.72: touching (68 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS her left hand holds the bag in her arms (t+7.95 to t+9.5): 9 moments, e.g. t+7.95: touching (138 of 475 skin points within 0.01u) (needs ≤ 0.015)
  SNAP t+1.53 -> t+1.57: bag jumps 0.19u in one frame (frames around it: 0.04u), in the middle of the action; again at t+7.2
```
