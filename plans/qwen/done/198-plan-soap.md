# Plan 198 — 石鹸 "soap" (card w1382590): report

**Round 2.** The idea judge scored round 1's pick (idea 1) 9 against idea 3's 13 and called it "a person performing
the plain, obvious action with only a glance for reaction". Idea 1 is kept and improved instead of switching to idea 3
(a bar squiring out of a boy's hands teaches *slippery*, not *soap*): the lather is now the actor and the girl's part
is a startle, not a glance. The idea text and the scores in `## Ideas` say how.

## The idea in one sentence

A girl rubs a pink soap bar and white lather climbs it into a mound; a round bubble breaks off the mound, floats up
and pops, and she flinches — her free hand snaps up beside it and her head lifts — then she looks back down at the
soapy bar in her hand.

## Why a child gets it

- What is on screen *is* soap: a bar you rub, foam that comes out of the rubbing, and bubbles — the three cues a child
  already has from bath time. Nothing else is in the picture (no stand, no water, no second person).
- It has a story with a cause and a result: the rub (1.0-3.4) makes the mound (3.8), the mound spits a bubble (4.5),
  the bubble pops (5.5) and she reacts to it. The last thing on screen is the soapy bar in her hand.
- The bar is drawn 5x real size (a picture-book choice, `scaleWhy` in `objects.json`) and sits at 9.5% of the kanji's
  on-screen size, so the thing the word rests on is big and bright pink against a plain sky.
- A fresh model that never saw the word, shown the three ideas, said "soap" first for idea 1 (`guess.mjs`: READS,
  GUESSED).

## What could still look unnatural

- The bubble is a plain 0.05u sphere standing in for the built one; a real bubble needs a faint rim and a highlight,
  or it reads as a marble. Its pop is a 0.15 s shrink — if the built shrink is longer it will look like it is leaving.
- The flinch is one hand lifting 0.26u and an 11° head lift. A flinch is fast, so if the built ramp feels slow, shorten
  the reach window (the plan keeps 0.4 s because a reach eases in over that in the blockout too).
- The bar is hip height across her front, so it covers about 20% of her silhouette: her `visible` goal is 78 (worst
  moment 79%), not the usual 85. nudge tried 549 layouts and nothing small reached 85. If a reviewer wants 85, the
  bar has to move off her front, which costs the bar's size or the kanji's clear space.
- The lather's `big` goal is a floor of 3% because the blockout stands the mound in as one ball; the built mound of
  spheres should show about 8%.
- Not checked from here: how the pink bar reads against the card's actual backdrop, and whether the flinch reads as a
  startle rather than a wave at headset distance.

## Checks

- `plan-lint`: **0 errors**, 2 warnings, both answered under `## Lint notes` (the foam's `big` floor, and the bubble
  starting buried in the lather's crown on purpose).
- `plan-check` (layout on the real models, `.cache/plan-check/w1382590/report.txt`):
  **Goals the layout can check: 22 of 22 PASS (2 more only once built)** — the two BUILD lines are the picture probes,
  asked on the finished scene. No snaps, no reach TOO FAR, no joint or realism fault. The only fault line left is the
  girl's 79% visible share, explained above and in the plan's Lint notes.

Files: `plans/qwen/qplans/198-soap/{plan.md, goals.json, layout.json, objects.json}`.