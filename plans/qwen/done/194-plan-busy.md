# Report: 194-plan-busy

## Idea (one sentence)
gal2 talks on a phone at her ear with a bag in her other hand while guy2 holds out a parcel she cannot take, so he
sets it on the ground.

## Why a child gets it
All three demands are on screen at once from the learner's seat: the phone at her ear (big, 68% seen), the bag in her
hand, and the parcel held out between them (99% seen, 57% as big as the kanji). The payoff is visible, not implied:
the parcel waits still in the air (3.4-4.6), she shakes her head, then he sets it on the ground (5.6-6.9, rests goal
PASS) and she nods. Hands full = busy.

## What could still look unnatural
- The parcel dips to hip height and slides out to the left of guy2's body instead of going straight toward her, so it
  never hides his torso; the slide may read as a bit of a detour in the built scene.
- Gal2's right arm stops 0.01u short of the phone in the blockout (reach OK, touches PASS); the built grip should
  close that, but it is the tightest reach in the plan.
- The parcel's ribbon tails (tailA/tailB) are flagged SUNK INTO the parcel in plan-check; that is the real
  `objects/parcel.js` ribbon draping over its own end faces, by design, not a layout fault.
- The parcel object already exists in `src/effects/pieces/objects/parcel.js` (OBJECTS['parcel']) but is not listed
  in `library.json`; objects.json therefore describes it as a new object with its real measured size
  (0.29 x 0.20 x 0.24 u). The watcher may want it added to library.json so later plans reuse it directly.
- guy2's `visible` goal is min 70 (not 85): while he holds the parcel out, it covers his right arm and shoulder edge;
  his head, torso and legs all show in the seat picture.

## Last plan-check Goals line
Goals the layout can check: 27 of 27 PASS (2 more only once built) — no TOO FAR reach, no snap, no fault except the
parcel's own ribbon tails and guy2 at 70% visible during the transit (at his min 70). plan-lint: 0 errors, 0 warnings.
