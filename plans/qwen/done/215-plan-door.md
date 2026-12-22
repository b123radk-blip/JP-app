# Report: 215-plan-door

## Idea (one sentence)
A shiba trots up to a closed panel door, lowers its head and nudges it open, goes through it, and the door shuts
behind it while the dog looks back at the learner.

## Why a child gets it
The door is the biggest thing on screen (436% of the kanji when shut), in a wooden frame; the dog's whole
10-second loop is walking up to it, pushing through it, and looking back beside the shut door. Nothing else is on
screen to be mistaken for the meaning.

## What still fails / what could look unnatural
Nothing fails in plan-check: 13 of 13 checkable goals PASS, no faults, no snaps, no TOO FAR reaches (no hands).
plan-lint: 0 errors, 0 warnings. Two changes from the rough winner were needed for the numbers, keeping the same
picture: the through-path moved to x 1.15 (the gap beside the open leaf's free end, so the leaf never sweeps
through the dog), and the look-back spot moved diagonally out to (1.55, -0.25) — at x 1.0, z -0.55 the shut leaf
hid the dog from the seat in projection. The door is a new object (`panel-door`, origin at the hinge) rather than
the library `door`, because the library door bakes `opts.open` at build time and cannot swing; the object task
makes it first, then the builder rotates its root. Remaining risk is in the built scene only: the dog sidesteps
5.6–6.0 in the Walk clip while turning 180° to 0, which the blockout measured clean but a builder should watch
in the render.

## Last plan-check Goals line
Goals the layout can check: 13 of 13 PASS (2 more only once built) — moves smoothly: no snaps, the loop ends
where it starts.
