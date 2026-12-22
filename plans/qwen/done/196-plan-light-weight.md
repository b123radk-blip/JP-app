# Report: 196-plan-light-weight

## The idea

One woman, two things: she strains (deep bow) to lift a heavy iron kettlebell off a low step and raises it only
0.10u, then picks up a big cardboard parcel with no effort and tosses it up, where it floats slowly back down to her
hands. Heavy, then light: the parcel is light.

## Why a child gets it

The contrast does the work: the same arms that can barely move the dark iron weight lift the parcel straight up and
throw it, and the parcel does not drop back down — it drifts. The guess check agreed: a fresh model, seeing only the
three ideas, guessed "light" first for the picked idea.

## What could still look unnatural

- The weight grip comes from a deep bow (`bow` 1.0) with the hand on the handle at (0.184, 0.37, 0.20); a bow pivots
  at the shoulder, so the layout needed the low step under the weight for the reach to work. The built grip must sit
  on the handle's thin tube, not the bell's fat.
- The parcel is shown at 1.25x (objects.json `scaleWhy`) so its ribbon reads from the seat; at real size it only
  showed about 13% as big as the kanji.
- The float descent (5.2 to 6.2) is checked for hand contact only from 5.6, when the parcel's centre comes back
  within arm's reach of the left shoulder; the builder's `grip` follows the parcel's live middle every frame.

## Last plan-check

`Goals the layout can check: 28 of 28 PASS (2 more only once built)` — no TOO FAR reach, `moves smoothly: no snaps`,
`no measured faults at any moment`. `plan-lint: 0 errors, 0 warnings`. The two BUILD goals are the picture
questions (probe), asked once the scene is built.
