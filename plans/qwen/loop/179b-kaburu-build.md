# Loop: 179b-kaburu-build.md

Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high): pi --provider muse-local --model glimmer_1_5 --thinking low; repair rounds --thinking high.

Started 2026-12-20T02:10:57.713Z at 76c3e0f.

## Round 1: Qwen builds
pi (glimmer-mix): 0 after 15.3 min.
Watcher's checks: npm test passed; ## Goals: 15 of 17 PASS
```
  PASS the straw hat shows big: 14 moments, minimum at t+3: shows 15.12% as big as the kanji (needs ≥ 8) [44/291 pixels]
  FAIL wear-head: it fits the head (covers head and hair, centred) (t+3.6 to t+5.2): fails at t+4 to t+5 of 3 moments; t+4: sun-hat is not on gal2's head (its bottom is not below the top of a head, near it)
  PASS the learner sees her: 14 moments, e.g. t+0: 82% visible (needs ≥ 80)
  PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  FAIL gal2's skin never passes into the hat, whole loop (t+0 to t+7): fails at t+0.5 to t+1 of 14 moments; t+0.5: model gal2 PASSES INTO mesh straw-hat (brown/skin #b5822f/#f2d98f): 12 skin points inside it, near the bones LowerArmR; t+1: model gal2 PASSES INTO mesh straw-hat (brown/skin #b5822f/#f2d98f): 11 skin points inside it, near the bones LowerArmR
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS wear-head: it comes down onto the head (t+1.8 to t+3.2): sun-hat moves down 0.08u (needs ≥ 0.08; all of it: away 0.18, down 0.08)
  PASS wear-head: it stays on the head while worn (t+4.6 to t+5): sun-hat drifts up to 0.01u and turns up to 1° (needs ≤ 0.03u, ≤ 5°; worst near t+5)
  PASS she raises the hat up over her head (t+1 to t+1.8): sun-hat moves up 0.61u (needs ≥ 0.15; all of it: up 0.61)
  PASS wear-head: a hand is on it while it goes on (t+0.6 to t+1): 4 moments, e.g. t+0.6: touching (64 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS her eyes show while she holds the hat in front of her (t+0.4 to t+0.8): 5 moments, e.g. t+0.4: 75% shows in the picture (needs ≥ 60)
  PASS the learner sees at least 60% of the hat while it is worn (t+3.4 to t+5.8): 13 moments, e.g. t+3.4: 65% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair)
```
## Round 2: Qwen fixes
pi (glimmer-mix, --thinking high): timed out after 15.1 min.
Watcher's checks: npm test passed; ## Goals: 15 of 17 PASS
```
  PASS the straw hat shows big: 14 moments, minimum at t+3: shows 15.12% as big as the kanji (needs ≥ 8) [44/291 pixels]
  FAIL wear-head: it fits the head (covers head and hair, centred) (t+3.6 to t+5.2): fails at t+4 to t+5 of 3 moments; t+4: sun-hat is not on gal2's head (its bottom is not below the top of a head, near it)
  PASS the learner sees her: 14 moments, e.g. t+0: 82% visible (needs ≥ 80)
  PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  FAIL gal2's skin never passes into the hat, whole loop (t+0 to t+7): fails at t+0.5 to t+1 of 14 moments; t+0.5: model gal2 PASSES INTO mesh straw-hat (brown/skin #b5822f/#f2d98f): 12 skin points inside it, near the bones LowerArmR; t+1: model gal2 PASSES INTO mesh straw-hat (brown/skin #b5822f/#f2d98f): 11 skin points inside it, near the bones LowerArmR
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS wear-head: it comes down onto the head (t+1.8 to t+3.2): sun-hat moves down 0.08u (needs ≥ 0.08; all of it: away 0.18, down 0.08)
  PASS wear-head: it stays on the head while worn (t+4.6 to t+5): sun-hat drifts up to 0.01u and turns up to 1° (needs ≤ 0.03u, ≤ 5°; worst near t+5)
  PASS she raises the hat up over her head (t+1 to t+1.8): sun-hat moves up 0.61u (needs ≥ 0.15; all of it: up 0.61)
  PASS wear-head: a hand is on it while it goes on (t+0.6 to t+1): 4 moments, e.g. t+0.6: touching (64 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS her eyes show while she holds the hat in front of her (t+0.4 to t+0.8): 5 moments, e.g. t+0.4: 75% shows in the picture (needs ≥ 60)
  PASS the learner sees at least 60% of the hat while it is worn (t+3.4 to t+5.8): 13 moments, e.g. t+3.4: 62% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair)
```
## Round 3: Qwen fixes
pi (glimmer-mix, --thinking high): timed out after 15.1 min.
Watcher's checks: npm test passed; ## Goals: 15 of 17 PASS
```
  PASS the straw hat shows big: 14 moments, minimum at t+3: shows 15.12% as big as the kanji (needs ≥ 8) [44/291 pixels]
  FAIL wear-head: it fits the head (covers head and hair, centred) (t+3.6 to t+5.2): fails at t+4 to t+5 of 3 moments; t+4: sun-hat is not on gal2's head (its bottom is not below the top of a head, near it)
  PASS the learner sees her: 14 moments, e.g. t+0: 82% visible (needs ≥ 80)
  PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  FAIL gal2's skin never passes into the hat, whole loop (t+0 to t+7): fails at t+0.5 to t+1 of 14 moments; t+0.5: model gal2 PASSES INTO mesh straw-hat (brown/skin #b5822f/#f2d98f): 12 skin points inside it, near the bones LowerArmR; t+1: model gal2 PASSES INTO mesh straw-hat (brown/skin #b5822f/#f2d98f): 11 skin points inside it, near the bones LowerArmR
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS wear-head: it comes down onto the head (t+1.8 to t+3.2): sun-hat moves down 0.08u (needs ≥ 0.08; all of it: away 0.18, down 0.08)
  PASS wear-head: it stays on the head while worn (t+4.6 to t+5): sun-hat drifts up to 0.01u and turns up to 1° (needs ≤ 0.03u, ≤ 5°; worst near t+5)
  PASS she raises the hat up over her head (t+1 to t+1.8): sun-hat moves up 0.61u (needs ≥ 0.15; all of it: up 0.61)
  PASS wear-head: a hand is on it while it goes on (t+0.6 to t+1): 4 moments, e.g. t+0.6: touching (64 of 475 skin points within 0.01u) (needs ≤ 0.02)
  PASS her eyes show while she holds the hat in front of her (t+0.4 to t+0.8): 5 moments, e.g. t+0.4: 75% shows in the picture (needs ≥ 60)
  PASS the learner sees at least 60% of the hat while it is worn (t+3.4 to t+5.8): 13 moments, e.g. t+3.4: 62% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair)
```
