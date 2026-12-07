# Report: 149-plan-shimeru

## What I did
Planned the card 締める "to tie; to fasten" (w1436570), scene `q-tie-up`, in `plans/qwen/qplans/149-shimeru/`
(plan.md, goals.json, layout.json, objects.json). No scene code was written.

## The idea in one sentence
A woman bends over a desk and cinches a parcel's red ribbon knot tighter with three pulls of its two tails — the big
last pull squeezes the knot flat with a sparkle, one testing tug holds it, and she nods.

## Why a child gets it
The ribbon knot under two pulling hands *is* the meaning: every pull makes the knot visibly tighter, the last pull
flattens it with a burst, and the testing tug (the real way one checks a knot) shows it is fastened. The parcel
object is described fully (real size, staged 1.6x with a `scaleWhy`, tell, mustHave, probes) so its knot reads from
the seat; the desk is the library object at its real size.

## What could still look unnatural
- The knot "relaxes" back to loose at 6.6–7.8 s — the loop-closing convention; in a picture-book that would be cut.
- The hands slide along rigid tail strips while pulling (the tails do not stretch); the apexes ride to the tail tips.
- The ribbon crossing sits 0.125 u toward the woman's end of the box (near the edge) so both her hands stay inside
  her 0.28 arm — a wrapped parcel with the knot near one end, which is why the plan stages the knot that way.

## Checks (real last lines)
- `node scripts/plan-lint.mjs plans/qwen/qplans/149-shimeru/plan.md`:
  `plan-lint: 0 errors, 1 warning` — the one warning (`idle`: nothing in the layout moves 3.65 s from 5.6 s) is
  answered in the plan's `## Lint notes` (the built scene has alive + the knot easing loose 6.6–7.8 s there; the
  blockout's parcel is a static box).
- `node scripts/plan-check.mjs w1436570 ... --goals ...`: `## Goals the layout can check: 22 of 22 PASS (4 more only
  once built)`; `PASS moves smoothly: no snaps, the loop ends where it starts: no snaps`; `no measured faults at any
  moment`; every reach OK (0.25–0.28 from her shoulders, arm 0.28) after the geometry was rebuilt so the knot sits
  near the desk edge facing her.
- `kit_try` on the real gal2: `a.handTo('R', W(0.575, 0.575, 0.09), inOut(v, 0.9, 0.4, 5.2, 0.4))` put her right hand
  at 0.589, 0.574, 0.092 — the grip point — with the 0.4 bow; the plan's envelopes use `inOut` (kit-try does not
  provide `between`, so the plan avoids it).

## Notes for the builder
- The four `touches` goals run in two windows per hand (1.35–3.0, 4.0–5.15): the payoff apex (3.0–4.0) is left out
  because the blockout's parcel box has no tails to measure a hand on a tail tip against; on the built tails the hand
  rides the tip. If a touches goal fails there in the build, lengthen `tailA`/`tailB`, never move the hand off.
- The two `knot` goals and the two probes are BUILD in the layout (checked once built): the knot is the object's
  named part `knot`; do not edit the object's file.

## Last plan-check Goals line
`## Goals the layout can check: 22 of 22 PASS (4 more only once built)`