# Report: 218b-face-build-obj-face-ear

## What I changed (this round)
`src/effects/pieces/objects/face-ear.js` only. Removed both C-shaped tori (outer helix ring and inner arc)
entirely — the watcher saw them as rings a real ear front does not have, and they covered the dome.
- Body: `G.lathe` teardrop (widest 0.10u radius just below the middle, rounded top, narrow bottom),
  squashed z 0.38 — measured 0.20u wide × 0.25u tall × 0.103u deep, clearly taller than wide (ratio 1.25),
  resting on y=0, centred.
- Front (+z): one smooth `G.dome`, 0.18u across, centred on the widest part, sunk into the body so it reads
  as a dome, not a disc or ring. Back stays the flatter lathe side.
- Brown shades only: body #2b1c12, dome #4a3320 (lighter), base band #170d06 (darker, where the ear sticks on).

## Checks (last run)
```
Object face-ear: length 0.2u (x), height 0.25u (y), depth 0.103u (z); 1 mesh (draw calls), 678 triangles
PASS length about 0.24u: 0.2u / height about 0.22u: 0.25u / depth about 0.11u: 0.103u
PASS rests on y = 0 / centred / draw calls at most 1 / triangles at most 8000
PASS colours that show: 3 colours over 1.5%, the second 33.2%
VERIFY COMPLETE: geometry passed
```
Views (`.cache/object/face-ear/views.png`): front = taller-than-wide oval with a smooth lighter dome, no rings;
three-quarter and side show the dome protruding from a flatter back; back is plain; from above the dome shows.
No Opts in the task, so only the plain state was checked.

## Where I left the plan, and why
The brief's "0.24 wide, 0.22 tall" contradicts its own "taller than wide" tell and Real: 0.06 × 0.07 m.
Built 0.20 × 0.25 (within 25% of both). The "brown all over" single colour quantises to one colour bucket
and fails the 3-colour check, so the dome and base use brown shades — still reads brown.

## What still looks wrong
The dome/body seam is a soft darker rim around the dome in the front view (the body showing around the cap);
it reads as the ear's edge, not a ring. Otherwise no defect left.
