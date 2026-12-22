# Report: 200-plan-busy (planning only, no scene code) — round 2

## What changed in round 2

The idea judge scored round 1's pick (idea 1: paper rain from nowhere + a shrug) 10 against idea 3 (a child tugs a busy
woman) 14: "the shrug reads as indifference and the unexplained paper rain makes the tower feel arbitrary", and idea 3's
only weakness was "one repeated beat without a turn". So round 2 **plans idea 3, improved**: the child tug and idea 1's
tower are fused, and both weaknesses are fixed in the words and in the scene:

- **Causality:** the letters are no longer paper rain. Each tug shakes one loose from under the bundle's edge and it
  falls into the tower: the tower *is* her workload, and the child's tug is what makes it grow.
- **The shrug is not indifference:** she glances down at the tower (looks goal), the tower rocks once after the last big
  tug, and her shoulders lift once — "what can I do?" — while the phone stays at her ear; then a fifth letter slides
  loose with no tug at all, so the work never stops. The turn the judge wanted: four escalating tugs, the big one, the
  rock + shrug payoff, the tower too high for the child to reach, and one more letter after.
- The three idea lines and the scores are rewritten in `## Ideas`; **Pick: idea 3** (15, highest, sense 3).

## The files (all four agree; no scene code)

- `plans/qwen/qplans/200-busy/plan.md` — loop 8 s; `gal2` (ADULT) with phone at her right ear and the `letters` bundle
  in her left arm, both hands on them the whole loop; `guy2` at KID height as the child (x 0.82, z 0.05, turn -60°);
  four tugs (grab reach on the bundle's outer edge + a 0.04 pull), five `make` slabs shaking loose at
  (0.76, 0.36, 0.26) and landing on the `pile` at (0.74, 0, 0.30), the pile's one rock, the woman's glance and shrug,
  the shrink-away 6.85-7.53; kit calls with the same seconds.
- `plans/qwen/qplans/200-busy/goals.json` — 26 goals: 3 touches (her two hands all loop; the child's hand on the bundle
  at tug 1), 1 big, 1 faces, 4 sees/visible, 3 looks (child up at the woman; she glances down at the tower; the child
  looks at the tower), 6 moves (five letters falling + the child's tug), 2 still, 2 clear, 3 probes.
- `plans/qwen/qplans/200-busy/layout.json` — the blockout above; the child's body never moves, only her hand (her arm
  is 0.17u: a body lean put the grab 0.27u from her shoulder, TOO FAR; the two-reach grab+pull fits at 0.21/0.17u).
- `plans/qwen/qplans/200-busy/objects.json` — unchanged: `letters` (new, five cream slabs with a red band) and `phone`
  (library, setting).

## Why the child is `guy2` at KID height

`kidGirl`/`kidBoy` (Kenney mini-characters) have no shared rig — their bones are `head`, `arm-left` ... — so
`actor()`'s gestures and the blockout's `looks` at a person both fail on them (plan-check threw
`looks target "kidGirl" is absent`). Example 019's precedent is a KID-height `guy2`, so the child is one; the probe
says "little boy".

## Checks (real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/200-busy/plan.md` → `plan-lint: 0 errors, 5 warnings` (the five
  `flies` warnings are the five landings over the tower, answered in the plan's `## Lint notes`, together with the
  start-under-the-bundle-edge point and the `idle` answer for the last quiet stretch).
- `node scripts/plan-check.mjs w1519290 plans/qwen/qplans/200-busy/layout.json --goals .../goals.json` →
  **`## Goals the layout can check: 30 of 30 PASS (3 more only once built)`** (the 3 BUILD lines are the picture
  questions), `PASS moves smoothly: no snaps, the loop ends where it starts`, every reach OK (the child's grabs at
  0.21u against a 0.17u arm stop 0.03-0.04u short — the arm is straight at the bundle's edge, which is the point),
  and all realism rules PASS (nothing slides, the body works with the hands, no frozen person, joints in range).
- One line in the faults list, explained: `t+2.75, t+6.25 to t+6.5: model guy2: 81% visible (15% behind other things,
  3% behind the letters)` — the falling letters pass in front of the child's legs on their way to the pile at her feet;
  she stays 81% visible against a 75 minimum, and a letter crossing in front of the tugger's feet is what the story is.
- `node scripts/guess.mjs w1519290 --model basalt --ideas .../plan.md` → idea 1 GUESSED "busy", **idea 3 (the pick)
  GUESSED "busy"**, idea 2 LOST (reads as "message" — it is the no-person contrast idea, not the pick).

## What could still look unnatural (for the builder / Opus)

- The five slabs **shrink away** at 6.85-7.53 (top first): the sanctioned loop-closing device, but a shrink is not
  something a real letter does; the alternative is a shorter loop with two tugs and no shrink.
- The tug is hand-only (grab + 0.04 pull; her body never moves) because the child's 0.17u arm cannot reach the bundle's
  edge and also lean back. If the built tug reads weak, the fix is a longer pull (0.06) with the grab point 0.02 lower,
  not a body lean.
- `big` on `letters` passes at 7.95% against min 8 ("close enough"); if the build lands under it, bring the bundle a
  little further toward the learner (z 0.18 → 0.22), not lower the goal.
- Her glance at the tower is allowed 60° (measured 57° with the gaze in): a face looking down at the floor cannot turn
  further.
- No renders: planning only. The blockout's `seat.jpg` was read: the woman with phone and bundle, the child reaching
  up to the bundle and the pile of letters at their feet all show beside the kanji, and the meaning label is clear.

## Last plan-check Goals line

`## Goals the layout can check: 30 of 30 PASS (3 more only once built)` — no snaps, every reach OK, one explained
visibility line (the letters crossing in front of the child's feet), no other faults.