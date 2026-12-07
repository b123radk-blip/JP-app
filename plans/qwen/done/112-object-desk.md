# Report: 112-object-desk.md

## What I changed
`src/effects/pieces/objects/desk.js` (replaced the stub) and nothing else. One draw call (1156 triangles):

- **Top:** rounded slab (G.slab over S.roundRect), full 0.583u x 0.318u, 0.05 of the height thick
  (0.0191u), top surface at y = 0.382u. Colour warm mid-brown 0x9c6b3a.
- **Four square legs** (G.box 0.028u section) at the corners, inset 0.006u from the top's edges, from y = 0 up to the
  top's underside (0.3629u). Lighter wood 0xc99a5b.
- **Drawer block:** rounded slab 0.3 of the height tall (0.1146u), hanging just under the top on the right half:
  x from 0.014u to 0.2515u (stopping 0.006u short of the right legs), depth 0.294u (0.012u behind the top's front
  edge). Darker wood 0x7e5228. The left half is open: the back legs show through.
- **Knob:** one small round brass knob (cylinder base + squashed sphere, 0.026u across, standing ~0.018u proud)
  centred on the block's front face at x 0.133u, y 0.306u. Brass 0xe0b13a.

## Where I left the plan, and why
Nowhere. Geometry edits: two rounds. Round 1: the knob grew from 0.020u to 0.026u across (still small, ~2.6 cm real;
0.4% -> 0.6% of pixels). Round 2 (this one, watcher): a fresh model described the drawer front as "soft and bulging
like a pillow instead of a flat rigid wooden front" — the block was one `G.slab(roundRect, bD, 0.15)`, whose bevel
(0.044u thick over 38% of the block's height, front inset ~0.02u) rounded the whole front soft. Fixed: the carcass is
now a rigid `G.box`, and the drawer front is a separate flat thin panel (`G.slab` of a near-square-cornered
roundRect, 0.006u thick, bevel 0.1) standing a hair proud of the box in the lighter leg wood, knob on the panel face.
As a picture-book desk draws it: crisp box with a flat panel front. Everything else passed on both builds.

## Checks
`node --check src/effects/pieces/objects/desk.js` — silent.

`node scripts/object-verify.mjs "plans/qwen/queue/112-object-desk.md"` (final, plain state; the task has no Opts):

```
## Object desk: length 0.583u (x), height 0.382u (y), depth 0.33u (z); 1 mesh (draw calls), 1176 triangles; about 97 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9966 61.4%, #996633 24.8%, #666633 13.1%, #cc9933 0.6%
Colours from the back: #666633 41.4%, #cc9966 34.1%, #996633 24.4%

  PASS has something to see: 1 meshes
  PASS length about 0.583u: 0.583u
  PASS height about 0.382u: 0.382u
  PASS depth about 0.318u: 0.33u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.003u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1176
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 36.5%
VERIFY COMPLETE: geometry passed
```

`npm test` — ends `recipe check ok` (855 cards, 0 pairs >= 0.72).

## What I see in the views (.cache/object/desk/views.png, opened after the last edit)
- **as the card shows it:** flat top on legs, drawer block under the right half — now a flat crisp panel front (light
  wood) framed by the dark carcass edge, with the brass knob on the panel; open left half. The tell reads and the
  front no longer looks soft.
- **three-quarter:** top, block and panel front all show, panel proud of the box; legs clear of the block.
- **side:** top slab, front and back legs, the deep box carcass in profile; the knob pokes out edge-on at the front.
- **back:** mirror of the card view, the carcass's plain back (as a real pedestal drawer is).
- **from above:** the top's surface with the block tucked under the right half.

## What still looks wrong
- The knob is a flat-ish dot at seat scale (0.6% of pixels); it reads in the verify pictures but a very small seat
  render may only show the drawer panel, not the knob itself.