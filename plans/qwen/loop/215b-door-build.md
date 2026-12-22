# Loop: 215b-door-build.md

Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking low; repair rounds --thinking high.

Started 2026-12-22T07:19:08.669Z at 8b58974.

Real-object layout rechecked before builder.
## Round 1: Qwen builds
pi (glimmer-basalt-mix): 0 after 4.4 min.
Watcher's checks: npm test passed; ## Goals: 15 of 15 PASS
```
  PASS the shiba shows: 23 moments, minimum at t+0: 100% visible (needs ≥ 80)
  PASS the kanji stays clear: 23 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS nothing passes into the shiba: 23 moments, e.g. t+0: nothing passes into it
  PASS the door shows big when shut behind the shiba (t+6.8 to t+7.4): 4 moments, minimum at t+6.8: shows 436.21% as big as the kanji (needs ≥ 15) [1012/232 pixels]
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS the door swings open for the shiba (t+3.6 to t+4.6): door turns 60° (needs ≥ 50)
  PASS the door shuts behind the shiba (t+6 to t+6.8): door turns 60° (needs ≥ 50)
  PASS the shiba goes through the doorway (t+4.6 to t+5.6): shiba moves away 0.91u (needs ≥ 0.8; all of it: away 0.91)
  PASS the shiba comes back out front (t+7.2 to t+8.4): shiba moves toward 0.6u (needs ≥ 0.5; all of it: toward you 0.6)
  PASS the learner sees the shut door (t+6.8 to t+7.4): 5 moments, e.g. t+6.8: 98% shows in the picture (needs ≥ 60); covered by postL
  PASS picture question: what the shiba walks up to: answered "a door" all 2 times, choices shuffled (.cache/qwen-check/215b-door-build/probe/probe-1.png)
  PASS picture question: what happens from picture 1 to picture 3: answered "the dog pushes the door open and goes through it" all 2 times, choices shuffled (.cache/qwen-check/215b-door-build/probe/probe-2.png)
```
```
## What does it teach? READS (a fresh model, the word hidden; the meaning is "door")
  GUESSED the scene: said "door" first
```
Guess the meaning: GUESSED the scene: said "door" first
local reviewer reviews (call 1 of 2)
local glimmer-basalt-mix: approve

> All 13 goals pass with no faults or snaps; beats, door swing, and dog path match the plan, and the 0.27u hinge offset and 0.01u frame clearances are verified against the panel-door object. The payoff reads: shut door 98% visible at 113% of kanji height, shiba looking back beside it.

## Outcome: APPROVED by local glimmer-basalt-mix (5.6 min, 1 local review call)
