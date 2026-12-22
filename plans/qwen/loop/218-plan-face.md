# Loop: 218-plan-face.md

Model: glimmer-basalt (Muse Glimmer 1.5 Unbound (Basalt), first round high thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking high; repair rounds --thinking high.

Started 2026-12-22T08:07:24.777Z at 3954ecd.

## The ideas
Ideas from the task: staging 3
pi, rough scene 1 (idea 1): 0 after 1.9 min.
Rough scene 1 (idea 1): GUESSED the rough scene: said "smiley face" first
pi, rough scene 2 (idea 2): 0 after 2.0 min.
Rough scene 2 (idea 2): GUESSED the rough scene: said "smiley face" first
pi, rough scene 3 (idea 3): 0 after 3.4 min.
Rough scene 3 (idea 3): LOST the rough scene: reads as "snowman" (guesses: "snowman", "snowball", "snow", "winter"). Take out what says "snowman", or make what says the meaning bigger, earlier and last. What it saw: A white ball gains eyes, a carrot nose and a coal mouth while snow f
Compared rough scenes 1 and 2: FIRST: B's huge, front-facing face is instantly recognizable as a face, unlike A's face hidden in a mirror. Weakest point: B's floating yellow sphere and sideways-popping ears look odd and unnatural.
Rough scenes: number 1 wins
## Qwen plans
pi (glimmer-basalt): 0 after 7.2 min.
Watcher: blind kept (no forbidden file opened)
Watcher: outputs there: plans/qwen/qplans/218-face/plan.md, plans/qwen/qplans/218-face/goals.json, plans/qwen/qplans/218-face/layout.json, plans/qwen/qplans/218-face/objects.json
plan-lint: 0 errors, 1 warning
```
WARN idle: nothing in the layout moves for 3.8 s of the 8 s loop (from 5.2 s): a learner who looks then sees no meaning
    -> spread the action over the loop (slower or more beats), keep the rest to about 1-1.5 s
plan-lint: 0 errors, 1 warning
```
plan-check (exit 0): 31 PASS, 0 FAIL, 3 BUILD
```
## Goals the layout can check: 31 of 31 PASS (3 more only once built)
  PASS the kanji stays clear: 52 moments, minimum at t+0: 100% visible (needs ≥ 90)
  PASS the yellow ball shows big (t+0 to t+8): 52 moments, minimum at t+4.5: shows 180.49% as big as the kanji (needs ≥ 15) [962/533 pixels]
  PASS the learner sees the yellow ball (t+0 to t+8): 52 moments, e.g. t+0: 100% shows in the picture (needs ≥ 60)
  PASS the left eye shows big (t+1.4 to t+6.15): 30 moments, minimum at t+3.75: shows 11.44% as big as the kanji (needs ≥ 8) [61/533 pixels]
  PASS the learner sees the left eye (t+1.4 to t+6.15): 30 moments, e.g. t+1.4: 86% shows in the picture (needs ≥ 60); covered by ball
  PASS the left eye shows big after the blink (t+6.45 to t+7.65): 12 moments, minimum at t+6.45: shows 12.01% as big as the kanji (needs ≥ 8) [64/533 pixels]
  PASS the learner sees the left eye after the blink (t+6.45 to t+7.65): 12 moments, e.g. t+6.45: 86% shows in the picture (needs ≥ 60); covered by ball
  PASS the right eye shows big (t+2.2 to t+6.15): 26 moments, minimum at t+3.75: shows 11.26% as big as the kanji (needs ≥ 8) [60/533 pixels]
  PASS the learner sees the right eye (t+2.2 to t+6.15): 26 moments, e.g. t+2.2: 84% shows in the picture (needs ≥ 60); covered by ball
  PASS the right eye shows big after the blink (t+6.45 to t+6.85): 5 moments, minimum at t+6.45: shows 11.82% as big as the kanji (needs ≥ 8) [63/533 pixels]
  PASS the learner sees the right eye after the blink (t+6.45 to t+6.85): 5 moments, e.g. t+6.45: 83% shows in the picture (needs ≥ 60); covered by nose, ball
  PASS the right eye shows big after the wink (t+7.15 to t+7.65): 5 moments, minimum at t+7.15: shows 11.82% as big as the kanji (needs ≥ 8) [63/533 pixels]
  PASS the learner sees the right eye after the wink (t+7.15 to t+7.65): 5 moments, e.g. t+7.15: 83% shows in the picture (needs ≥ 60); covered by nose, ball
  PASS the nose shows big (t+3 to t+7.65): 36 moments, minimum at t+3.75: shows 10.51% as big as the kanji (needs ≥ 8) [56/533 pixels]
  PASS the learner sees the nose (t+3 to t+7.65): 36 moments, e.g. t+3: 100% shows in the picture (needs ≥ 60)
  PASS the mouth shows big (t+3.8 to t+7.65): 31 moments, minimum at t+3.8: shows 20.83% as big as the kanji (needs ≥ 8) [111/533 pixels]
  PASS the learner sees the mouth (t+3.8 to t+7.65): 31 moments, e.g. t+3.8: 80% shows in the picture (needs ≥ 60); covered by nose
  PASS the left ear shows big (t+4.6 to t+7.65): 26 moments, minimum at t+4.6: shows 15.01% as big as the kanji (needs ≥ 8) [80/533 pixels]
  PASS the learner sees the left ear (t+4.6 to t+7.65): 26 moments, e.g. t+4.6: 72% shows in the picture (needs ≥ 60); covered by ball
  PASS the right ear shows big (t+5.2 to t+7.65): 23 moments, minimum at t+5.2: shows 18.57% as big as the kanji (needs ≥ 8) [99/533 pixels]
  PASS the learner sees the right ear (t+5.2 to t+7.65): 23 moments, e.g. t+5.2: 68% shows in the picture (needs ≥ 60); covered by ball
  PASS the left eye flies in (t+1 to t+1.4): eyeL moves right 0.37u (needs ≥ 0.3; all of it: right 0.37, away 0.18, down 0.17)
  PASS the right eye flies in (t+1.8 to t+2.2): eyeR moves left 0.37u (needs ≥ 0.3; all of it: left (toward the kanji) 0.37, away 0.18, down 0.17)
  PASS the nose flies up (t+2.6 to t+3): nose moves up 0.42u (needs ≥ 0.3; all of it: up 0.42, away 0.23)
  PASS the mouth flies down (t+3.4 to t+3.8): mouth moves down 0.73u (needs ≥ 0.5; all of it: down 0.73, away 0.19)
  PASS the left ear flies in (t+4.2 to t+4.6): earL moves right 0.22u (needs ≥ 0.2; all of it: away 0.25, right 0.22)
  PASS the right ear flies in (t+4.8 to t+5.2): earR moves left 0.2u (needs ≥ 0.2; all of it: away 0.23, left (toward the kanji) 0.2)
  BUILD the ball is a head: a picture question (scripts/probe.mjs), asked once built
  BUILD features appear on the blank ball: a picture question (scripts/probe.mjs), asked once built
  BUILD the finished ball is a smiling face: a picture question (scripts/probe.mjs), asked once built
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
```
```
## What does it teach? READS (a fresh model, the word hidden; the meaning is "face; visage")
  GUESSED the rough scene: said "face" as guess 3, after "robot"
```
Guess the meaning: GUESSED the rough scene: said "face" as guess 3, after "robot"
Watcher: queued 5 object tasks before the build: 218b-face-build-obj-face-ball.md, 218b-face-build-obj-face-eye.md, 218b-face-build-obj-face-nose.md, 218b-face-build-obj-face-mouth.md, 218b-face-build-obj-face-ear.md
Watcher: queued the build 218b-face-build.md from this plan.
## Outcome: PLANNED, build 218b-face-build queued (18.3 min, 0 Opus calls)
