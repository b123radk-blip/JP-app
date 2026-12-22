# Report: 218-plan-face

## The idea in one sentence
A blank yellow ball floats in the middle and grows a face: an eye, a second eye, a nose, a wide red mouth and two
ears fly in and stick on, then it blinks, smiles wider and winks.

## Why a child gets it
Nothing else is in the scene, and the ball is the biggest thing on screen (180% of the kanji). Each part arrives
separately, in order, and stays put, so the child watches a face assemble itself part by part; the last two seconds
are the finished smiling, blinking face. Idea 1 was settled before this plan: a fresh model guessed "smiley face"
first from the rough scene.

## What I changed from the rough layout
The settled staging is kept (who/what is biggest, order of arrivals, finished face at the end). The numbers were made
exact: the head shifted left (ball x 0.8 to 0.7) so the right ear fits the seat view; eyes pulled forward to z 0.42
and the mouth made deeper (0.32 x 0.16 x 0.10) so their fronts clear the ball; the nose nudged to z 0.512. The kit
shapes became five planned objects (`face-ball`, `face-eye`, `face-nose`, `face-mouth`, `face-ear`) in objects.json,
placed with `"object"` and a `box` until each is made.

## What could still look unnatural
The ears touch the ball at only one inner point, so from some angles they may read as floating beside the head rather
than stuck on; the blink and wink are plain disappearances (`visible = false`) in the layout, which the built scene
copies exactly. The last 2.8 s are still (plan-lint's one remaining warning, answered in plan.md Lint notes: the
finished face, blink and wink are the payoff).

## Checks
- `plan-lint`: 0 errors, 1 warning (idle, answered in Lint notes).
- Last plan-check Goals line: `Goals the layout can check: 31 of 31 PASS (3 more only once built)`, with
  `moves smoothly: no snaps`, `no measured faults at any moment`, no TOO FAR reaches (no people in the scene).
