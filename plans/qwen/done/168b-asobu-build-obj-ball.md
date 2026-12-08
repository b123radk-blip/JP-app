# Report: 168b-asobu-build-obj-ball.md

## What I changed
`src/effects/pieces/objects/ball.js` (the stub, replaced). The ball is two meshes (2 draw calls, budget 3), 924 triangles:
- **body**: `G.sphere(0.1425u)` white #f2f2f2, centre at y 0.1425u so it rests on y = 0.
- **marks** (one solidProp): the red band #e0402c as a `G.lathe` following the sphere's surface over the middle
  0.075u (rims proud by 0.0025u so the band reads as a step, not paint); two dark seam rings #4a4a4a just outside
  each rim (0.0375–0.0635u from the middle, standing 0.006u out — the brief's named detail "the seam where the red
  band meets the white surface"); the valve: a #4a4a4a disc 0.045u across, 0.005u thick, flat on the crown (y 0.285u).

## Where I left the plan, and why
Nowhere. One measured defect, fixed once:
- **Defect:** the colour check failed — only 2 colours over 1.5% (the flat valve is 0.3% at the card view, seen
  nearly edge-on from the front). The brief itself names the band/sphere seam as a detail, so I added the two seam
  rings. Before: `#ffffff 65.2%, #cc3333 34.5%, #333333 0.3%` → FAIL. After: `#ffffff 65.3%, #cc3333 33.3%,
  #333333 1.5%` → PASS. (First try at 0.014u-wide seams standing 0.002u out registered nothing at the seat; widening
  to 0.026u and standing 0.006u out made them read.) Side effect: length/depth 0.297u vs the 0.285u sphere (the
  seam rings stand proud), still PASS within tolerance.

## Checks (last lines of each)
`node scripts/object-verify.mjs "plans/qwen/queue/168b-asobu-build-obj-ball.md"` (plain; the task has no Opts):
```
## Object ball: length 0.297u (x), height 0.288u (y), depth 0.297u (z); 2 meshes (draw calls), 924 triangles; about 48 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffff 65.3%, #cc3333 33.3%, #333333 1.5%
Colours from the back: #ffffff 65.3%, #cc3333 33.3%, #333333 1.5%
  PASS length about 0.285u: 0.297u
  PASS height about 0.285u: 0.288u
  PASS depth about 0.285u: 0.297u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 924
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 33.3%
VERIFY COMPLETE: geometry passed
```
`node --check` clean; `npm test` ends `recipe check ok`.

## What I see in the render (`.cache/object/ball/views.png`, opened after the final check)
- as the card shows it: a round white sphere, red band across the middle, thin dark seam lines at both rims — reads as a ball.
- three-quarter / side / back: the same from every side (no front, as asked); the seams show on the back too.
- from above: the dark valve disc clearly on the crown; the band wraps the widest part.

## What still looks wrong
- The valve is small and dark: at the seat it is only a 0.3%-share sliver in the card view (it reads properly from
  above). I left it at the brief's 0.045u × 0.005u; if the watcher's questions need the valve to show at the card
  view, a fair-angle entry (`plans/qwen/objects/out/ball-angles.json`, yaw ~20 tilt ~50) would be the fix, per the
  skill — but the probes only ask about the red band, so I did not add one.
- The seam rings make the ball 0.297u across instead of 0.285u (PASS, within 25%); unavoidable if the seam must
  stand out of the body at seat size.