# Loop: 166b-kasu-build.md

Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high): pi --provider basalt --model Qwen4-35B-A3B --thinking low; repair rounds --thinking high.

Started 2026-12-08T04:31:16.353Z at 12a542b.

## Round 1: Qwen builds
pi (basalt-mix): 0 after 16.9 min.
Watcher's checks: npm test passed; ## Goals: 26 of 26 PASS
```
  PASS hand-over: no fist inside the thing, owner: 18 moments, e.g. t+0: nothing passes into it
  PASS hand-over: no fist inside the thing, friend: 18 moments, e.g. t+0: nothing passes into it
  PASS the umbrella shows big: 18 moments, e.g. t+0: shows 14% as big as the kanji (needs ≥ 8)
  PASS the learner sees the owner: 18 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the friend: 18 moments, e.g. t+0: 100% visible (needs ≥ 80)
  PASS the learner sees the kanji: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS hand-over: it waits still while it changes hands (t+1.9 to t+2.7): umbrella drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+1.9)
  PASS hand-over: it goes from the owner to the friend (t+0.5 to t+2.8): umbrella moves right 0.23u (needs ≥ 0.15; all of it: right 0.23, toward you 0.03, up 0.03)
  PASS the lent umbrella comes back to the owner (t+6.2 to t+8.6): umbrella moves left 0.28u (needs ≥ 0.15; all of it: left (toward the kanji) 0.28, down 0.25)
  PASS the owner watches the umbrella go out (t+1.3 to t+2.4): guy's face is up to 0° off gal2 (worst near t+2.4) (34 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS the friend watches the umbrella come to her (t+1.7 to t+2.6): gal2's face is up to 0° off guy (worst near t+2.57) (28 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS the friend checks with the owner after the rain (t+4.6 to t+5.4): gal2's face is up to 37° off guy (worst near t+4.6) (25 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS the owner watches her off (t+4.3 to t+4.9): guy's face is up to 0° off gal2 (worst near t+4.87) (19 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS hand-over: the owner's palm is on the umbrella while it travels out (t+0.5 to t+1.7): 7 moments, e.g. t+0.5: touching (28 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS hand-over: the friend's palm is on it before the owner lets go (both hold it 0.3 s or more) (t+1.8 to t+2.7): 5 moments, e.g. t+1.8: touching (148 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS hand-over: she keeps it while she uses it in the rain (t+3.8 to t+7.4): 19 moments, e.g. t+3.8: touching (189 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS nothing hides the umbrella while it changes hands (t+1.8 to t+6.2): 23 moments, e.g. t+1.8: 97% shows in the picture (needs ≥ 60)
  PASS the rain spreads across its strip, not in a line (t+4 to t+6.2): 12 moments, e.g. t+4: 24 spread x 0.35u, z 0.25u, not lined up (0.32)
  PASS picture question: what the red thing is: answered "a closed umbrella" all 2 times, choices shuffled (.cache/qwen-check/166b-kasu-build/probe/probe-1.png)
  PASS picture question: what changes from picture 1 to picture 3: answered "the red thing passes from one person's hand to the other's and rain starts to fall" all 2 times, choices shuffled (.cache/qwen-check/166b-kasu-build/probe/probe-2.png)
```
local reviewer reviews (call 1 of 2)
local basalt-mix: approve

> All 24 checks pass on my own review_numbers run: the four path beats land exactly on the plan's seconds, no snaps, the umbrella reads at 31% of the kanji's height, hands touch the hook without any fist inside, the rain spreads 0.35u unlined, and both probes are answered. The single whole-loop fault (gal2 83% visible while she holds the umbrella raised) is the plan's own explained moment, over its 80 goal, and the three documented deviations (handTo over grip, heldBy marking, rain edge easing) each pass their goals.

## Outcome: APPROVED by local basalt-mix (18.1 min, 1 local review call)
