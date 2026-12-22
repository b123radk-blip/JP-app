# Loop: 198b-soap-build.md

Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high): pi --provider basalt --model Qwen4-35B-A3B --thinking low; repair rounds --thinking high.

Started 2026-12-22T03:05:40.571Z at bb09df9.

Real-object layout rechecked before builder.
## Round 1: Qwen builds
pi (basalt-mix): 0 after 11.1 min.
Watcher's checks: npm test passed; ## Goals: 23 of 23 PASS
```
  PASS the learner sees the girl: 20 moments, minimum at t+4.4: 79% visible (needs ≥ 78)
  PASS the learner sees the kanji: 20 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the soap shows big (t+4 to t+6.2): 9 moments, minimum at t+4.4: shows 8.73% as big as the kanji (needs ≥ 8) [79/905 pixels]
  PASS the foam sits on top of the soap (t+4.4 to t+6.2): 8 moments, e.g. t+4.4: at [-0.05, 0.13, 0.04] from soap
  PASS the foam mound shows big (t+4.4 to t+6.2): 8 moments, minimum at t+4.4: shows 3.98% as big as the kanji (needs ≥ 3) [36/905 pixels]
  PASS the bubble climbs above the bar (t+5 to t+5.5): 4 moments, e.g. t+5: at [-0.12, 0.23, 0.12] from soap
  PASS nothing passes through the girl: 20 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS her right hand strokes out across the soap (t+1.6 to t+2.2): gal2 right hand moves 0.14u (needs ≥ 0.06; all of it: right 0.14, toward you 0.03)
  PASS her right hand strokes back across the soap (t+2.2 to t+2.8): gal2 right hand moves 0.15u (needs ≥ 0.06; all of it: left (toward the kanji) 0.15, away 0.02)
  PASS a bubble breaks off the lather and floats up (t+4.5 to t+5.5): bubble moves 0.16u (needs ≥ 0.1; all of it: toward you 0.11, up 0.1, left (toward the kanji) 0.04)
  PASS she flinches when the bubble pops (t+5.6 to t+6): gal2 right hand moves 0.21u (needs ≥ 0.1; all of it: up 0.2, toward you 0.06, left (toward the kanji) 0.05)
  PASS she watches the lather on the soap (t+4.8 to t+6.4): gal2's face is up to 5° off soap (worst near t+4.8) (49 samples, needs ≤ 30°; face the target or move the hold inside the gaze ramp)
  PASS the learner sees the soap (t+0.5 to t+6.2): 30 moments, e.g. t+0.5: 100% shows in the picture (needs ≥ 60)
  PASS her right hand lathers the top of the soap (t+1.6 to t+3.3): 10 moments, e.g. t+1.6: touching (98 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS the learner sees the bubble (t+4.6 to t+5.4): 5 moments, e.g. t+4.6: 100% shows in the picture (needs ≥ 60)
  PASS picture question: what is she scrubbing: answered "a pink bar of soap" all 2 times, choices shuffled (.cache/qwen-check/198b-soap-build/probe/probe-1.png)
  PASS picture question: what changes from picture 1 to picture 3: answered "white foam and a bubble appear on the pink bar" all 2 times, choices shuffled (.cache/qwen-check/198b-soap-build/probe/probe-2.png)
```
```
## What does it teach? READS (a fresh model, the word hidden; the meaning is "soap")
  GUESSED the scene: said "soap" first
```
Guess the meaning: GUESSED the scene: said "soap" first
local reviewer reviews (call 1 of 2)
local basalt-mix: fix

> Everything measures green: 23 of 23 goals (watcher's runs), no snaps, costs and scene-lint clean, beats within 0.1 s of the plan, soap 8.7% / foam 4.0% of the kanji, the bar held against the palm 0.007-0.014u all loop. One beat goes the wrong way: the plan says her head lifts 11 degrees at the pop, but a.turn('Head', +0.19 ...) pitches the face down (eyes 0.54 -> 0.51, crown 0.77 -> 0.75 over 5.5-5.9).
- F1 (src/effects/vignettes/q-soap.js, soapScene step(), the who.turn('Head', ...) line): The flinch's head beat dips instead of lifting: the plan's words say "her head lifts 11 degrees (5.5 to 5.9)", but turn's first axis is pitch with positive = down (kit nod uses +0.28, sip -0.3). Measured through the window: gal2 eyes y 0.54 at t+5.45 -> 0.52 at 5.7 -> 0.51 at 5.95, top of the head 0.77 -> 0.75, so the chin drops as the bubble pops. -> Flip the sign only: who.turn('Head', -0.19 * inOut(v, 5.5, 0.4, 5.9, 0.4)); keep the timings and the 0.19 rad. Re-run check_goals on plans/qwen/goals/198b-soap-build.json (loop 8): all goals must still PASS - with the flip 'she watches the lather on the soap' reads 12 degrees off soap (limit 30) and no snaps or new faults appear.

## Round 2: Qwen fixes
pi (basalt-mix, --thinking high): 0 after 1.9 min.
Watcher's checks: npm test passed; ## Goals: 23 of 23 PASS
```
  PASS the learner sees the girl: 20 moments, minimum at t+4.4: 79% visible (needs ≥ 78)
  PASS the learner sees the kanji: 20 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the soap shows big (t+4 to t+6.2): 9 moments, minimum at t+4.4: shows 8.73% as big as the kanji (needs ≥ 8) [79/905 pixels]
  PASS the foam sits on top of the soap (t+4.4 to t+6.2): 8 moments, e.g. t+4.4: at [-0.05, 0.13, 0.04] from soap
  PASS the foam mound shows big (t+4.4 to t+6.2): 8 moments, minimum at t+4.4: shows 3.98% as big as the kanji (needs ≥ 3) [36/905 pixels]
  PASS the bubble climbs above the bar (t+5 to t+5.5): 4 moments, e.g. t+5: at [-0.12, 0.23, 0.12] from soap
  PASS nothing passes through the girl: 20 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS her right hand strokes out across the soap (t+1.6 to t+2.2): gal2 right hand moves 0.14u (needs ≥ 0.06; all of it: right 0.14, toward you 0.03)
  PASS her right hand strokes back across the soap (t+2.2 to t+2.8): gal2 right hand moves 0.15u (needs ≥ 0.06; all of it: left (toward the kanji) 0.15, away 0.02)
  PASS a bubble breaks off the lather and floats up (t+4.5 to t+5.5): bubble moves 0.16u (needs ≥ 0.1; all of it: toward you 0.11, up 0.1, left (toward the kanji) 0.04)
  PASS she flinches when the bubble pops (t+5.6 to t+6): gal2 right hand moves 0.21u (needs ≥ 0.1; all of it: up 0.2, toward you 0.06, left (toward the kanji) 0.05)
  PASS she watches the lather on the soap (t+4.8 to t+6.4): gal2's face is up to 12° off soap (worst near t+5.9) (49 samples, needs ≤ 30°; face the target or move the hold inside the gaze ramp)
  PASS the learner sees the soap (t+0.5 to t+6.2): 30 moments, e.g. t+0.5: 100% shows in the picture (needs ≥ 60)
  PASS her right hand lathers the top of the soap (t+1.6 to t+3.3): 10 moments, e.g. t+1.6: touching (98 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS the learner sees the bubble (t+4.6 to t+5.4): 5 moments, e.g. t+4.6: 100% shows in the picture (needs ≥ 60)
  PASS picture question: what is she scrubbing: answered "a pink bar of soap" 2 of 3 times (split, settled by a third), choices shuffled (.cache/qwen-check/198b-soap-build/probe/probe-1.png)
  PASS picture question: what changes from picture 1 to picture 3: answered "white foam and a bubble appear on the pink bar" all 2 times, choices shuffled (.cache/qwen-check/198b-soap-build/probe/probe-2.png)
```
```
## What does it teach? LOST (a fresh model, the word hidden; the meaning is "soap")
  LOST the scene: reads as "wash face" (guesses: "wash", "wash hands", "take a bath", "wash face"). Take out what says "wash face", or make what says the meaning bigger, earlier and last. What it saw: The person holds a pink basin while white soap suds mound up in it and leans down over it, which reads as washing with soap and water.
```
Guess the meaning: LOST the scene: reads as "wash face" (guesses: "wash", "wash hands", "take a bath", "wash face"). Take out what says "wash face", or make what says the meaning bigger, earlier and last. What it saw: The person holds a pink basin while white soap suds mound up in it and leans down over it, which read
local reviewer reviews (call 2 of 2)
local basalt-mix: fix

> All goals pass at the 0.5 s scan and every beat lands on time, but a finer inspect at t+5.7 shows the flinch hand's straight REST->FLINCH line grazing the soap's top-front corner (14 FistR skin points inside), failing 'nothing passes through the girl'. Route the flinch rise over a waypoint in front of the bar, as the rub path already does.
- F1 (src/effects/vignettes/q-soap.js, step() (the flinch 'up' beat and the `to()` chain)): At t+5.7 the right fist is at [0.40, 0.48, 0.08] on the straight REST (0.438, 0.36, 0.04) -> FLINCH (0.363, 0.6, 0.12) line and 14 skin points of FistR are inside the soap mesh (box x 0.335-0.585, y 0.295-0.465, z 0.125-0.215); goal 'nothing passes through the girl' FAILS at t+5.7 (graze window ~t+5.6-5.85). -> Split the 'up' beat in the timeline into two and add a waypoint FC = [0.37, 0.5, 0.04] (in front of the bar, z well under its front face 0.125, so the fist stays clear of its corner): replace `up: [5.5, 0.4]` with `up1: [5.5, 0.25]` and `up2: [5.75, 0.15]`, and in the `to()` chain use `to(FC, T.up1); to(FLINCH, T.up2);` in place of `to(FLINCH, T.up)`. Keep the 5.9 arrival and 0.19 rad head lift. Verify with `inspect --times 5.6,5.65,5.7,5.75,5.8` (no PASSES INTO at any of them) and that 'she flinches when the bubble pops' still moves >= 0.1u in t+5.6-6.0 (expect ~0.14u up).

## Round 3: Qwen fixes
pi (basalt-mix, --thinking high): 0 after 1.3 min.
Watcher's checks: npm test passed; ## Goals: 23 of 23 PASS
```
  PASS the learner sees the girl: 20 moments, minimum at t+4.4: 79% visible (needs ≥ 78)
  PASS the learner sees the kanji: 20 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the soap shows big (t+4 to t+6.2): 9 moments, minimum at t+4.4: shows 8.73% as big as the kanji (needs ≥ 8) [79/905 pixels]
  PASS the foam sits on top of the soap (t+4.4 to t+6.2): 8 moments, e.g. t+4.4: at [-0.05, 0.13, 0.04] from soap
  PASS the foam mound shows big (t+4.4 to t+6.2): 8 moments, minimum at t+4.4: shows 3.98% as big as the kanji (needs ≥ 3) [36/905 pixels]
  PASS the bubble climbs above the bar (t+5 to t+5.5): 4 moments, e.g. t+5: at [-0.12, 0.23, 0.12] from soap
  PASS nothing passes through the girl: 20 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS her right hand strokes out across the soap (t+1.6 to t+2.2): gal2 right hand moves 0.14u (needs ≥ 0.06; all of it: right 0.14, toward you 0.03)
  PASS her right hand strokes back across the soap (t+2.2 to t+2.8): gal2 right hand moves 0.15u (needs ≥ 0.06; all of it: left (toward the kanji) 0.15, away 0.02)
  PASS a bubble breaks off the lather and floats up (t+4.5 to t+5.5): bubble moves 0.16u (needs ≥ 0.1; all of it: toward you 0.11, up 0.1, left (toward the kanji) 0.04)
  PASS she flinches when the bubble pops (t+5.6 to t+6): gal2 right hand moves 0.2u (needs ≥ 0.1; all of it: up 0.18, toward you 0.08, left (toward the kanji) 0.04)
  PASS she watches the lather on the soap (t+4.8 to t+6.4): gal2's face is up to 12° off soap (worst near t+5.9) (49 samples, needs ≤ 30°; face the target or move the hold inside the gaze ramp)
  PASS the learner sees the soap (t+0.5 to t+6.2): 30 moments, e.g. t+0.5: 100% shows in the picture (needs ≥ 60)
  PASS her right hand lathers the top of the soap (t+1.6 to t+3.3): 10 moments, e.g. t+1.6: touching (98 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS the learner sees the bubble (t+4.6 to t+5.4): 5 moments, e.g. t+4.6: 100% shows in the picture (needs ≥ 60)
  PASS picture question: what is she scrubbing: answered "a pink bar of soap" all 2 times, choices shuffled (.cache/qwen-check/198b-soap-build/probe/probe-1.png)
  PASS picture question: what changes from picture 1 to picture 3: answered "white foam and a bubble appear on the pink bar" all 2 times, choices shuffled (.cache/qwen-check/198b-soap-build/probe/probe-2.png)
```
```
## What does it teach? READS (a fresh model, the word hidden; the meaning is "soap")
  GUESSED the scene: said "soap" first
```
Guess the meaning: GUESSED the scene: said "soap" first
## Outcome: NOT DONE: checks pass but the 2 review calls are used (16.9 min, 2 local review calls)
