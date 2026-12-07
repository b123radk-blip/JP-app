# Loop: 137b-nugu-build.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-07T07:53:45.225Z at 4e85de2.

## Round 1: Qwen builds
pi (basalt): 0 after 7.2 min.
Watcher's checks: npm test passed; ## Goals: 20 of 21 PASS
```
  PASS the straw hat shows big: 14 moments, e.g. t+0: shows 22% as big as the kanji (needs ≥ 8)
  PASS wear-head: it fits the head (covers head and hair, centred) (t+5.4 to t+6.6): 3 moments, e.g. t+5.5: covers 100% of the head and hair (needs ≥ 90); hair or head sticks out up to 0u (needs ≤ 0.02); 0.02u off-centre (needs ≤ 0.05)
  PASS the hat is off his head and held to his left (t+1.9 to t+3.9): 4 moments, e.g. t+2: at [-0.18, 0.12, 0.33] from guy2 head (middle)
  FAIL nothing passes through the man: fails at t+1.5, t+3 of 14 moments; t+1.5: mesh sun-hat (yellow/brown #e8c96a/#6b4a26): SUNK INTO model guy2 (gap -0.04u); t+3: model guy2 PASSES INTO mesh sun-hat (yellow/brown #e8c96a/#6b4a26): 5 skin points inside it, near the bones UpperArmR
  PASS the learner sees the man: 14 moments, e.g. t+0: 99% visible (needs ≥ 85)
  PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS wear-head: it comes down onto the head (t+4.3 to t+4.7): sun-hat moves down 0.1u (needs ≥ 0.08; all of it: down 0.1, right 0.08, away 0.03)
  PASS wear-head: it stays on the head while worn (t+5.4 to t+6.6): sun-hat drifts up to 0.03u and turns up to 4° (needs ≤ 0.03u, ≤ 5°; worst near t+6.57)
  PASS he takes the hat off his head (t+1.4 to t+1.8): sun-hat moves up 0.06u (needs ≥ 0.05; all of it: left (toward the kanji) 0.1, up 0.06, toward you 0.04)
  PASS the first fan stroke goes out (t+2.3 to t+2.7): sun-hat moves left 0.04u (needs ≥ 0.04; all of it: left (toward the kanji) 0.04)
  PASS the first fan stroke comes back (t+2.7 to t+3.1): sun-hat moves right 0.04u (needs ≥ 0.04; all of it: right 0.04)
  PASS the second fan stroke goes out (t+3.1 to t+3.5): sun-hat moves left 0.04u (needs ≥ 0.04; all of it: left (toward the kanji) 0.04)
  PASS the second fan stroke comes back (t+3.5 to t+3.9): sun-hat moves right 0.04u (needs ≥ 0.04; all of it: right 0.04)
  PASS wear-head: his hand is under the brim while he fans himself with it (t+2.4 to t+3.8): 10 moments, e.g. t+2.4: touching (76 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS his bare face shows while he fans himself (t+2.5 to t+3.8): 9 moments, e.g. t+2.5: 75% shows in the picture (needs ≥ 60)
```
## Round 2: Qwen fixes
pi (basalt, --thinking high): 0 after 5.3 min.
Watcher's checks: npm test passed; ## Goals: 23 of 23 PASS
```
  PASS the straw hat shows big: 14 moments, e.g. t+0: shows 19% as big as the kanji (needs ≥ 8)
  PASS wear-head: it fits the head (covers head and hair, centred) (t+5.4 to t+6.6): 3 moments, e.g. t+5.5: covers 100% of the head and hair (needs ≥ 90); hair or head sticks out up to 0u (needs ≤ 0.02); 0.01u off-centre (needs ≤ 0.05)
  PASS the hat is off his head and held to his left (t+1.9 to t+3.9): 4 moments, e.g. t+2: at [-0.18, 0.12, 0.33] from guy2 head (middle)
  PASS nothing passes through the man: 14 moments, e.g. t+0: nothing passes into it
  PASS the learner sees the man: 14 moments, e.g. t+0: 97% visible (needs ≥ 85)
  PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS wear-head: it comes down onto the head (t+4.3 to t+4.7): sun-hat moves down 0.12u (needs ≥ 0.08; all of it: down 0.12, right 0.08, away 0.03)
  PASS wear-head: it stays on the head while worn (t+5.4 to t+6.6): sun-hat drifts up to 0.03u and turns up to 4° (needs ≤ 0.03u, ≤ 5°; worst near t+6.57)
  PASS he takes the hat off his head (t+1.4 to t+1.8): sun-hat moves up 0.07u (needs ≥ 0.05; all of it: left (toward the kanji) 0.1, up 0.07, toward you 0.04)
  PASS the first fan stroke goes out (t+2.3 to t+2.7): sun-hat moves left 0.04u (needs ≥ 0.04; all of it: left (toward the kanji) 0.04)
  PASS the first fan stroke comes back (t+2.7 to t+3.1): sun-hat moves right 0.04u (needs ≥ 0.04; all of it: right 0.04)
  PASS the second fan stroke goes out (t+3.1 to t+3.5): sun-hat moves left 0.04u (needs ≥ 0.04; all of it: left (toward the kanji) 0.04)
  PASS the second fan stroke comes back (t+3.5 to t+3.9): sun-hat moves right 0.04u (needs ≥ 0.04; all of it: right 0.04)
  PASS wear-head: his hand is under the brim while he fans himself with it (t+2.4 to t+3.8): 10 moments, e.g. t+2.4: touching (139 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS his bare face shows while he fans himself (t+2.5 to t+3.8): 9 moments, e.g. t+2.5: 75% shows in the picture (needs ≥ 60)
  PASS picture question: what is on his head at the start: answered "a straw hat" all 2 times, choices shuffled (.cache/qwen-check/137b-nugu-build/probe/probe-1.png)
  PASS picture question: what changes from picture 1 to picture 3: answered "the hat leaves his head and he waves it in the air" all 2 times, choices shuffled (.cache/qwen-check/137b-nugu-build/probe/probe-2.png)
```
local reviewer reviews (call 1 of 2)
local basalt: approve

> All 23 checks pass with no snaps, no whole-loop faults, and every beat on time: the hat lifts off (left 0.1, up 0.07 at the 1.8 payoff), fans twice at 0.04 strokes with the palm touching the brim, and settles back on with fits 100%. The two round-1 faults are fixed with measured numbers (wear sink 0.04, fan keys 0.04 out, exactly the plan's own remedy), and every deviation from the plan is documented in the report with measurements.

## Outcome: APPROVED by local basalt (13.6 min, 1 local review call)
