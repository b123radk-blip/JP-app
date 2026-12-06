# Loop: 072b-yobu-build.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-06T14:09:04.588Z at 7c392e2.

## Round 1: Qwen builds
pi (basalt): 0 after 4.1 min.
Watcher's checks: npm test passed; ## Goals: 19 of 19 PASS
```
  PASS the dog shows big: 16 moments, e.g. t+0: shows 73% as big as the kanji (needs ≥ 10)
  PASS the dog is seen when it waits and when it comes: 16 moments, e.g. t+0: 100% visible (needs ≥ 70)
  PASS the learner sees the schoolgirl: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the word is in view: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the joy burst pops above the dog at the payoff (t+4.75 to t+5.05): 1 moments, e.g. t+5: shows 7% as big as the kanji (needs ≥ 5)
  PASS the dog stops in front of her, not inside her (t+4.8 to t+6.2): 3 moments, e.g. t+5: 0.25u apart (needs ≥ 0.1)
  PASS nothing passes into the schoolgirl: 16 moments, e.g. t+0: nothing passes into it
  PASS nothing passes into the dog: 16 moments, e.g. t+0: nothing passes into it
  PASS she never leaves her spot: 16 moments, e.g. t+0: 0.09u apart (needs ≤ 0.15)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS the dog waits at its spot while she gets ready (t+0.3 to t+1.1): dog drifts up to 0u and turns up to 0° (needs ≤ 0.03u, ≤ 5°; worst near t+0.3)
  PASS the dog trots over when she calls (t+2.7 to t+4.5): dog moves left 0.2u (needs ≥ 0.15; all of it: left (toward the kanji) 0.2, toward you 0.07)
  PASS the dog trots home when she calls again (t+6.9 to t+7.5): dog moves right 0.19u (needs ≥ 0.12; all of it: right 0.19, away 0.07)
  PASS the voice travels from her mouth to the dog (t+1.9 to t+2.4): voice2 moves right 0.03u (needs ≥ 0.03; all of it: right 0.03)
```
local reviewer reviews (call 1 of 2)
local basalt: approve

> All 19 goals pass with no faults, no snaps and a clean loop; beats land within 0.2 s of the plan (hands to mouth at 1.2/5.7, trots at 2.6/6.8, burst 4.72–5.08), the dog reads at 56–59% of the kanji and the burst at 7%, and everyone is 99–100% visible. The two disclosed deviations (linear arc drift instead of k-driven, five-segment poseBlend chain) preserve the plan's numbers and goals.

## Outcome: APPROVED by local basalt (4.6 min, 1 local review call)
