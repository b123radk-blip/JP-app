# Loop: 216-plan-difficult.md

Model: glimmer-basalt (Muse Glimmer 1.5 Unbound (Basalt), first round high thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking high; repair rounds --thinking high.

Started 2026-12-22T08:07:24.398Z at 3954ecd.

## The ideas
Ideas from the task: staging 3
pi, rough scene 1 (idea 1): 0 after 2.9 min.
Rough scene 1 (idea 1): LOST the rough scene: reads as "puzzled" (guesses: "confused", "puzzled", "bewildered", "unsure"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: A person sits at a desk with a hand on their chin while questi
pi, rough scene 2 (idea 2): 0 after 3.7 min.
Rough scene 2 (idea 2): LOST the rough scene: reads as "puzzled" (guesses: "weird", "strange", "puzzled", "confused"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: A person tries to fit a tilted red square into a round hole, fails
pi, rough scene 3 (idea 3): 0 after 5.0 min.
Rough scene 3 (idea 3): GUESSED the rough scene: said "hard" as guess 4, after "confused"
Rough scenes: number 3 wins
## Qwen plans
pi (glimmer-basalt): 0 after 15.0 min.
Watcher: blind kept (no forbidden file opened)
Watcher: outputs there: plans/qwen/qplans/216-difficult/plan.md, plans/qwen/qplans/216-difficult/goals.json, plans/qwen/qplans/216-difficult/layout.json, plans/qwen/qplans/216-difficult/objects.json
plan-lint: 0 errors, 4 warnings
```
WARN loop: qmarkL ends the loop at 0.14,0.88,0.22,0,0,0 but starts at 0.14,0.62,0.22,0,0,0: it jumps when the loop wraps
    -> bring it back to its start before the loop ends (or, if it is out of sight at the wrap, give it `"hidden": [[from, to]]` in the layout)
WARN loop: qmarkR ends the loop at 0.72,0.88,0.22,0,0,0 but starts at 0.72,0.62,0.22,0,0,0: it jumps when the loop wraps
    -> bring it back to its start before the loop ends (or, if it is out of sight at the wrap, give it `"hidden": [[from, to]]` in the layout)
WARN big: "sweat flies off her head at the end" asks only 3% of the kanji's size: a couple of pixels from the seat
    -> use at least 5 (a held prop about 8, the main thing 15+)
WARN flies: cubeBottom (flies) is inside cube's box at 0 s: flies only skips the floating check, PASSES INTO still counts
    -> keep it 0.02u clear of cube, or say in the plan why it is not inside
plan-lint: 0 errors, 4 warnings
```
plan-check (exit 1): 24 PASS, 2 FAIL, 2 BUILD
```
## Goals the layout can check: 24 of 26 PASS (2 more only once built)
  PASS the woman shows: 34 moments, minimum at t+0: 49% visible (needs ≥ 50, close enough)
  PASS the kanji stays clear: 34 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the mixed cube shows big: 34 moments, minimum at t+5.75: shows 16.44% as big as the kanji (needs ≥ 15) [61/371 pixels]
  PASS the cube shows at the payoff (t+6 to t+7.6): 9 moments, minimum at t+6: shows 18.60% as big as the kanji (needs ≥ 15) [69/371 pixels]
  PASS the learner sees the cube (t+0 to t+8): 35 moments, e.g. t+0: 77% shows in the picture (needs ≥ 60); covered by cubeBottom
  PASS left question mark shows at the payoff (t+6 to t+7.6): 9 moments, minimum at t+6: shows 14.56% as big as the kanji (needs ≥ 8) [54/371 pixels]
  PASS right question mark shows at the payoff (t+6 to t+7.6): 9 moments, minimum at t+6: shows 14.56% as big as the kanji (needs ≥ 8) [54/371 pixels]
  PASS the learner sees the left question mark (t+6 to t+7.6): 9 moments, e.g. t+6: 100% shows in the picture (needs ≥ 60)
  PASS the learner sees the right question mark (t+6 to t+7.6): 9 moments, e.g. t+6: 100% shows in the picture (needs ≥ 60)
  PASS sweat flies off her head at the end (t+6 to t+7): 6 moments, minimum at t+6.25: shows 4.31% as big as the kanji (needs ≥ 3) [16/371 pixels]
  FAIL nothing through her: fails at t+0 to t+7.75 of 34 moments; t+0: model gal2 PASSES INTO mesh cubeBottom (white #f5f5f0): 4 skin points inside it, near the bones Abdomen, Body_1; t+0.25: model gal2 PASSES INTO mesh cube (dark brown #2f3438): 124 skin points inside it, near the bones FistL, FistR, LowerArmR; t+0.5: model gal2 PASSES INTO mesh cube (dark brown #2f3438): 92 skin points inside it, near the bones FistL, LowerArmR, LowerArmL
  PASS her left hand holds the cube (t+0 to t+8): 35 moments, e.g. t+0: touching (160 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS her right hand holds the cube (t+0 to t+8): 35 moments, e.g. t+0: touching (163 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS top layer twists (t+1 to t+1.9): cubeTop turns 48° (needs ≥ 30)
  PASS middle layer twists (t+2.2 to t+3.1): cube turns 34° (needs ≥ 30)
  PASS top layer twists again (t+3.6 to t+4.2): cubeTop turns 54° (needs ≥ 30)
  PASS middle layer twists again (t+4.5 to t+5.1): cube turns 31° (needs ≥ 30)
  PASS she tilts toward the learner at the payoff (t+6 to t+7.2): gal2's face is up to 31° off cube (worst near t+7.2) (37 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  BUILD the cube is a mixed colour cube: a picture question (scripts/probe.mjs), asked once built
  BUILD she is stuck on the puzzle: a picture question (scripts/probe.mjs), asked once built
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS heads stay steady: nobody's head swings along with something going quickly back and forth: no head swings along with a thing
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  FAIL every hand can reach what it goes for: gal2 left hand -> [0.3, 0.47, 0.27] (t 0-5.9, at t+2.95): 0.44u from the shoulder, arm 0.28u; TOO FAR by 0.16u; gal2 right hand -> [0.62, 0.47, 0.27] (t 5.9-8, at t+6.95): 0.46u from the shoulder, arm 0.28u; TOO FAR by 0.18u (move the target or the person by that much)
  - t+0 (worst at t+0): model gal2 PASSES INTO mesh cubeBottom (white #f5f5f0): 4 skin points inside it, near the bones Abdomen, Body_1
  - t+0, t+7.75 (worst at t+0): model gal2 PASSES INTO mesh cube (dark brown #2f3438): 132 skin points inside it, near the bones FistR, FistL, LowerArmR
  - t+0, t+6.25 (worst at t+0): model gal2 PASSES INTO mesh cube (blue #2e6fd9): 6 skin points inside it, near the bones FistL
  - t+0, t+7.6 to t+7.75 (worst at t+7.6): model gal2 PASSES INTO mesh cubeTop (dark brown #2f3438): 84 skin points inside it, near the bones FistR, LowerArmR
  - t+0 to t+7.75 (worst at t+0): model gal2: 49% visible (32% behind other things (props, labels), 19% behind the cube); shows 43% as big as the kanji
  - t+0.25 (worst at t+0.25): model gal2 PASSES INTO mesh cube (dark brown #2f3438): 124 skin points inside it, near the bones FistL, FistR, LowerArmR
  - t+0.25, t+2.5 to t+4.5, t+5.5 to t+6 (worst at t+4.5): model gal2 PASSES INTO mesh cube (yellow #f2c531): 10 skin points inside it, near the bones FistR
  - t+0.25 to t+0.5, t+2.25 to t+4.75, t+5.25 to t+5.5 (worst at t+4.5): model gal2 PASSES INTO mesh cube (white #f5f5f0): 12 skin points inside it, near the bones FistR
  - t+0.25 to t+0.5, t+1.25 to t+1.75, t+4.75 (worst at t+1.25): model gal2 PASSES INTO mesh cube (yellow #f2c531): 9 skin points inside it, near the bones LowerArmR
  - t+0.25 to t+1, t+4 to t+4.25 (worst at t+1): model gal2 PASSES INTO mesh cubeTop (dark brown #2f3438): 75 skin points inside it, near the bones FistL, LowerArmL, LowerArmR
  - t+0.25 (worst at t+0.25): model gal2 PASSES INTO mesh cubeTop (red #d93a2e): 8 skin points inside it, near the bones LowerArmL, UpperArmL
  - t+0.5, t+2.5 to t+4.25, t+5 (worst at t+0.5): mesh cube (yellow #f2c531): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.42u)
  - t+0.5 to t+5.75 (worst at t+0.5): mesh cube (green #3aa85c): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.42u)
  - t+0.5 to t+1, t+5 (worst at t+0.5): model gal2 PASSES INTO mesh cube (dark brown #2f3438): 92 skin points inside it, near the bones FistL, LowerArmR, LowerArmL
  - t+0.5 to t+0.75 (worst at t+0.5): model gal2 PASSES INTO mesh cubeTop (red #d93a2e): 7 skin points inside it, near the bones LowerArmL, LowerArmR, UpperArmL
  - t+0.75 to t+2.5, t+4.5 to t+5.75 (worst at t+0.75): mesh cube (red #d93a2e): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.42u)
  - t+0.75 to t+2.25, t+4.75 to t+5 (worst at t+0.75): mesh cube (white #f5f5f0): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.42u)
  - t+0.75 to t+1, t+2.25, t+5 (worst at t+5): model gal2 PASSES INTO mesh cube (yellow #f2c531): 8 skin points inside it, near the bones LowerArmR, LowerArmL
  - t+1 (worst at t+1): model gal2 PASSES INTO mesh cubeTop (red #d93a2e): 6 skin points inside it, near the bones LowerArmL, LowerArmR
  - t+1.25 to t+2 (worst at t+1.25): model gal2 PASSES INTO mesh cube (dark brown #2f3438): 90 skin points inside it, near the bones FistL, LowerArmR, FistR
  - t+1.25 to t+3.5, t+4.5 (worst at t+1.25): model gal2 PASSES INTO mesh cubeTop (dark brown #2f3438): 77 skin points inside it, near the bones FistL, LowerArmL
  - t+1.25 (worst at t+1.25): model gal2 PASSES INTO mesh cubeTop (yellow #f2c531): 5 skin points inside it, near the bones UpperArmR, LowerArmL
  - t+1.5, t+2.75 to t+3 (worst at t+1.5): model gal2 PASSES INTO mesh cubeTop (red #d93a2e): 5 skin points inside it, near the bones LowerArmL
  - t+2.25 (worst at t+2.25): mesh cubeTop (blue #2e6fd9): FLOATS ABOVE mesh cubeBottom (white #f5f5f0) (gap 0.12u)
  - t+2.25 (worst at t+2.25): mesh cubeTop (yellow #f2c531): FLOATS ABOVE mesh cubeBottom (red #d93a2e) (gap 0.12u)
  - t+2.25 to t+4.75, t+5.25 to t+6 (worst at t+6): model gal2 PASSES INTO mesh cube (dark brown #2f3438): 121 skin points inside it, near the bones FistL, FistR, LowerArmL
  - t+2.5 (worst at t+2.5): mesh cube (blue #2e6fd9): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.42u)
  - t+3 (worst at t+3): model gal2 PASSES INTO mesh cube (white #f5f5f0): 4 skin points inside it, near the bones LowerArmL
  - t+3.25 (worst at t+3.25): model gal2 PASSES INTO mesh cube (white #f5f5f0): 4 skin points inside it, near the bones LowerArmL, LowerArmR
  - t+3.75 (worst at t+3.75): model gal2 PASSES INTO mesh cubeTop (dark brown #2f3438): 80 skin points inside it, near the bones FistL, LowerArmL, Neck
  - t+3.75 (worst at t+3.75): model gal2 PASSES INTO mesh cubeTop (yellow #f2c531): 4 skin points inside it, near the bones LowerArmR, Neck
```
Auto-nudge: No better: 24 of 26 (56 layouts tried in 61 s) Still short, and no small move clears them all: change the staging or the goal, not the numbers:
## Round 2: Qwen fixes 51 problems
pi round 2 (glimmer-basalt): 0 after 6.1 min.
plan-lint: 0 errors, 3 warnings
```
WARN loop: qmarkL ends the loop at 0.14,0.88,0.22,0,0,0 but starts at 0.14,0.62,0.22,0,0,0: it jumps when the loop wraps
    -> bring it back to its start before the loop ends (or, if it is out of sight at the wrap, give it `"hidden": [[from, to]]` in the layout)
WARN loop: qmarkR ends the loop at 0.72,0.88,0.22,0,0,0 but starts at 0.72,0.62,0.22,0,0,0: it jumps when the loop wraps
    -> bring it back to its start before the loop ends (or, if it is out of sight at the wrap, give it `"hidden": [[from, to]]` in the layout)
WARN big: "sweat flies off her head at the end" asks only 3% of the kanji's size: a couple of pixels from the seat
    -> use at least 5 (a held prop about 8, the main thing 15+)
plan-lint: 0 errors, 3 warnings
```
plan-check (exit 0): 26 PASS, 0 FAIL, 2 BUILD
```
## Goals the layout can check: 26 of 26 PASS (2 more only once built)
  PASS the woman shows: 34 moments, minimum at t+5.5: 55% visible (needs ≥ 50)
  PASS the kanji stays clear: 34 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the mixed cube shows big: 34 moments, minimum at t+5.75: shows 28.03% as big as the kanji (needs ≥ 15) [104/371 pixels]
  PASS the cube shows at the payoff (t+6 to t+7.6): 9 moments, minimum at t+6: shows 28.84% as big as the kanji (needs ≥ 15) [107/371 pixels]
  PASS the learner sees the cube (t+0 to t+8): 35 moments, e.g. t+0: 100% shows in the picture (needs ≥ 60)
  PASS left question mark shows at the payoff (t+6 to t+7.6): 9 moments, minimum at t+6: shows 14.56% as big as the kanji (needs ≥ 8) [54/371 pixels]
  PASS right question mark shows at the payoff (t+6 to t+7.6): 9 moments, minimum at t+6: shows 14.56% as big as the kanji (needs ≥ 8) [54/371 pixels]
  PASS the learner sees the left question mark (t+6 to t+7.6): 9 moments, e.g. t+6: 100% shows in the picture (needs ≥ 60)
  PASS the learner sees the right question mark (t+6 to t+7.6): 9 moments, e.g. t+6: 100% shows in the picture (needs ≥ 60)
  PASS sweat flies off her head at the end (t+6 to t+7): 6 moments, minimum at t+6.25: shows 4.31% as big as the kanji (needs ≥ 3) [16/371 pixels]
  PASS nothing through her: 34 moments, e.g. t+0: nothing passes into it
  PASS her left hand holds the cube (t+0 to t+8): 35 moments, e.g. t+0: touching (149 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS her right hand holds the cube (t+0 to t+8): 35 moments, e.g. t+0: touching (102 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS top layer twists (t+1 to t+1.9): cubeTop turns 33° (needs ≥ 30)
  PASS middle layer twists (t+2.2 to t+3.1): cube turns 33° (needs ≥ 30)
  PASS top layer twists again (t+3.6 to t+4.2): cubeTop turns 38° (needs ≥ 30)
  PASS middle layer twists again (t+4.5 to t+5.1): cube turns 35° (needs ≥ 30)
  PASS she tilts toward the learner at the payoff (t+6 to t+7.2): gal2's face is up to 13° off cube (worst near t+6) (37 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  BUILD the cube is a mixed colour cube: a picture question (scripts/probe.mjs), asked once built
  BUILD she is stuck on the puzzle: a picture question (scripts/probe.mjs), asked once built
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS heads stay steady: nobody's head swings along with something going quickly back and forth: no head swings along with a thing
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS every hand can reach what it goes for
  - t+0 to t+7.75 (worst at t+5.5): model gal2: 55% visible (24% behind the cube, 19% behind other things (props, labels), 3% behind the qmarkL); shows 46% as big as the kanji
```
```
## What does it teach? LOST (a fresh model, the word hidden; the meaning is "difficult; hard")
  LOST the rough scene: reads as "puzzled" (guesses: "confused", "puzzled", "mixed up", "lost"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: A person holding a scrambled mixed cube gets orange question marks popping up above their head.
```
Guess the meaning: LOST the rough scene: reads as "puzzled" (guesses: "confused", "puzzled", "mixed up", "lost"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: A person holding a scrambled mixed cube gets orange question marks popping up above their head.
```
## What does it teach? LOST (a fresh model, the word hidden; the meaning is "difficult; hard")
  LOST the rough scene: reads as "puzzled" (guesses: "confused", "puzzled", "stuck", "bewildered"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: Question marks appear above the person's head while they hold the scrambled cube, showing they do not understand how to solve it.
```
Guess the meaning: LOST the rough scene: reads as "puzzled" (guesses: "confused", "puzzled", "stuck", "bewildered"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: Question marks appear above the person's head while they hold the scrambled cube, showing they do not u
Watcher: still wrong after round 2:
- what it teaches: two fresh models saw only the rough scene. LOST the rough scene: reads as "puzzled" (guesses: "confused", "puzzled", "stuck", "bewildered"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: Question marks appear above the person's head while they hold the scrambled cube, showing they do not understand how to solve it. Change the st
## Outcome: NEEDS OPUS: the plan passes its numbers but teaches another word: LOST the rough scene: reads as "puzzled" (guesses: "confused", "puzzled", "stuck", "bewildered"). Take out what says "puzzled", or make what says the meaning bigger, earlier and last. What it saw: Question marks appear a (36.8 min, 0 Opus calls)
