# Loop: 200b-busy-build.md

Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high): pi --provider basalt --model Qwen4-35B-A3B --thinking low; repair rounds --thinking high.

Started 2026-12-22T04:26:11.106Z at 406da91.

Real-object layout rechecked before builder.
## Round 1: Qwen builds
pi (basalt-mix): 0 after 10.3 min.
Watcher's checks: npm test passed; ## Goals: 31 of 32 PASS
```
  PASS the bundle of letters shows big: 16 moments, minimum at t+6: shows 8.37% as big as the kanji (needs ≥ 8) [20/239 pixels]
  PASS the bundle's top face shows: 16 moments, e.g. t+0: its top is turned 25° toward you (needs ≥ 20)
  PASS nothing passes through the woman: 16 moments, e.g. t+0: nothing passes into it
  PASS nothing passes through the child: 16 moments, e.g. t+0: nothing passes into it
  PASS the learner sees the woman: 16 moments, minimum at t+0: 96% visible (needs ≥ 75)
  PASS the learner sees the child: 16 moments, minimum at t+6.5: 79% visible (needs ≥ 75)
  PASS the learner sees the kanji: 16 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the learner sees the letters: 16 moments, minimum at t+6: 71% visible (needs ≥ 60)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS the child tugs at the bundle (t+0.6 to t+1.6): guy2 left hand moves 0.16u (needs ≥ 0.12; all of it: up 0.11, toward you 0.09, left (toward the kanji) 0.07)
  PASS the child looks up at the woman (t+0.65 to t+1): guy2's face is up to 30° off gal2 (worst near t+0.97) (11 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS she glances down at the tower (t+4.6 to t+5.5): gal2's face is up to 41° off pile (worst near t+4.6) (28 samples, needs ≤ 60°; face the target or move the hold inside the gaze ramp)
  PASS the child looks at the tower (t+6.1 to t+6.8): guy2's face is up to 38° off pile (worst near t+6.1) (22 samples, needs ≤ 60°; face the target or move the hold inside the gaze ramp)
  PASS the first letter falls onto the pile (t+1.3 to t+1.7): mail1 moves down 0.32u (needs ≥ 0.28; all of it: down 0.32, left (toward the kanji) 0.04, toward you 0.04)
  PASS the second letter falls onto the pile (t+2.6 to t+3): mail2 moves down 0.31u (needs ≥ 0.28; all of it: down 0.31, toward you 0.03)
  PASS the third letter falls onto the pile (t+3.8 to t+4.2): mail3 moves down 0.3u (needs ≥ 0.28; all of it: down 0.3, left (toward the kanji) 0.05, toward you 0.04)
  PASS the fourth letter falls onto the pile (t+5.3 to t+5.7): mail4 moves down 0.29u (needs ≥ 0.28; all of it: down 0.29, toward you 0.03)
  PASS the letters keep coming after the tower (t+6.25 to t+6.65): mail5 moves down 0.28u (needs ≥ 0.28; all of it: down 0.28, toward you 0.04, left (toward the kanji) 0.03)
  PASS the pile stays put after the last letter (t+6.7 to t+7.45): pile drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+6.7)
  PASS the bundle never leaves her arm (t+0.5 to t+8): letters drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+0.5)
  PASS her right hand is on the phone all loop (t+0.5 to t+8): 33 moments, e.g. t+0.5: 0.007u from skin to surface (8 of 475 skin points within 0.01u); to meet the hand the phone would move 0.006u away (needs ≤ 0.015)
  PASS her left hand is on the bundle of letters all loop (t+0.5 to t+8): 33 moments, e.g. t+0.5: touching (249 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS the child's hand is on the bundle when it tugs (t+1 to t+1.3): 4 moments, e.g. t+1: touching (100 of 475 skin points within 0.01u) (needs ≤ 0.035)
  PASS the bundle of letters is seen: 35 moments, e.g. t+0: 86% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair)
  FAIL picture question: what she holds reads as letters: asked "What is she holding against her chest?" with the word hidden, the model said "unclear: I cannot tell from the picture" (The figure is tiny and the object at her chest is a low-resolution blob with no distinguishable edges, so I cannot tell what it is.); then "unclear: I cannot tell from the picture" (The object is just a small pale flat slab at chest height with no distinguishing detail, so it cannot be identified as bread, letters, soap or a map from the pi); wanted "a bundle of letters" (look at .cache/qwen-check/200b-busy-build/probe/probe-1.png: make the bundle of letters unmistakable from the learner's seat: its outline, its size, what it does, then run probe again)
  PASS picture question: what the child does: answered "pulling at the woman's arm" all 2 times, choices shuffled (.cache/qwen-check/200b-busy-build/probe/probe-2.png)
  PASS picture question: the tower of letters grows: answered "a pile of letters grows at her feet" all 2 times, choices shuffled (.cache/qwen-check/200b-busy-build/probe/probe-3.png)
```
