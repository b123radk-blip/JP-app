# Report: 109-object-bag3

## What I changed
`src/effects/pieces/objects/bag3.js` only (the stub replaced). No scene, no plan, no other file.

**What the object is made of** (three draw calls, one state — the task has no options):
1. leather — one `solidProp`: the body (`S.roundRect(0.21, 0.085, r 0.02)` slab, depth 0.074, bevel 0.25, tan
   0xc08a4e, y 0 to 0.085), a front bulge panel (`S.roundRect(0.19, 0.07, r 0.026)`, depth 0.01, bevel 0.35, centred
   z 0.038, so it stands 0.006 u proud of the body front), and the strap: ONE `G.tube` through
   [(-0.092, 0.078), (-0.052, 0.133), (0, 0.155), (0.052, 0.133), (0.092, 0.078)] at r 0.00425, squashed in z
   (0.35) into a flat band 0.0085 wide and 0.003 thick, dark 0x7c4a24, ends tucked inside the top corner rounding so
   they read as attached at the two top corners, one smooth arch, its crown at y 0.155 with clear space under it.
2. flap + stitch — one `solidProp`: the darker rounded flap panel (`S.roundRect(0.196, 0.038, r 0.011)` centred at
   y 0.064, y 0.045 to 0.083, depth 0.006, standing 0.004 out of the bulge, 0x7c4a24) and the stitching line as a
   thin lighter `G.tube` (r 0.0035, pale 0xf3e2c4) along the flap's bottom and side edges, inset 0.007 from the rim.
3. button — one `solidProp`: one gold sphere 0.008 u across (squashed z 0.55), roughness 0.25, in the middle of the
   flap. No other metal parts.

Back is plain tan leather with the strap arching over it (the real back of a shoulder bag is plain).

## Where I left the plan, and why
Nowhere — the object is finished. No named defect needed a geometry change; the first build passed every check.

## Checks (paste the real last lines of each)
`node scripts/object-verify.mjs "plans/qwen/queue/109-object-bag3.md"` (plain; the task supplies no options state):
```
## Object bag3: length 0.21u (x), height 0.159u (y), depth 0.088u (z); 3 meshes (draw calls), 2920 triangles; about 69 px wide at the learner's seat
Colours as the card shows it: #cc9966 52.4%, #663333 39.1%, #ffcccc 8.3%, #ffcc66 0.2%
Colours from the back: #cc9966 90.4%, #663333 9.6%
  PASS length about 0.212u: 0.21u
  PASS height about 0.159u: 0.159u
  PASS depth about 0.08u: 0.088u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2920
  PASS colours that show (3 or more, the second at least 4%): 3 colours over 1.5%, the second 39.1%
VERIFY COMPLETE: geometry passed
```
`npm test`: `ℹ pass 87 / ℹ fail 0`, `content check ok: 855 cards`, `recipe check ok`.

## What I see in the render (each view, one line each)
- as the card shows it: a soft tan bag, dark flap over the top half with the pale stitch line along its bottom edge
  and the gold button, and ONE thin dark band arching from corner to corner with empty space under it — reads as a
  shoulder bag, not a suitcase or toolbox.
- three-quarter: same read with the body's rounded depth and the strap's flat band.
- side: the rounded slab body with the strap edge-on as a thin line (a flat band seen from the side is a line — a
  person would see that on the real bag too); the flap and button edge-on behind.
- back: plain tan leather with the strap arch — correct for a bag.
- from above: the flap, button and stitch line on the front face, the strap band arching over.

## What still looks wrong
- The strap is per the brief's numbers (0.0085 u band) but at seat scale still reads slightly handle-like; the arch
  height is fixed by the spec (crown y 0.155) so I did not touch it.
- Depth measures 0.088 u against the brief's 0.08 (within the 25% bound): the 0.006 front bulge plus the button and
  flap standing proud of the 0.074 slab.