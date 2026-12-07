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
Nowhere. Geometry edits: one round. First build measured the knob at 0.4% of the card-view pixels (~3 px at the
96 px seat width); the tell question names the knob, so I grew it from 0.020u to 0.026u across (still small, ~2.6 cm
real). Brass share 0.4% -> 0.6%. Everything else passed on the first build.

## Checks
`node --check src/effects/pieces/objects/desk.js` — silent.

`node scripts/object-verify.mjs "plans/qwen/queue/112-object-desk.md"` (final, plain state; the task has no Opts):

```
## Object desk: length 0.583u (x), height 0.382u (y), depth 0.324u (z); 1 mesh (draw calls), 1156 triangles; about 96 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9966 36.8%, #666633 36.5%, #996633 26.1%, #cc9933 0.6%
Colours from the back: #666633 38.7%, #cc9966 35.2%, #996633 26.1%

  PASS has something to see: 1 meshes
  PASS length about 0.583u: 0.583u
  PASS height about 0.382u: 0.382u
  PASS depth about 0.318u: 0.324u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.003u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1156
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 36.5%
VERIFY COMPLETE: geometry passed
```

`npm test` — ends `recipe check ok` (855 cards, 0 pairs >= 0.72).

## What I see in the views (.cache/object/desk/views.png, opened after the last edit)
- **as the card shows it:** flat top on legs, drawer block under the right half with a visible brass knob, open left
  half — the tell reads.
- **three-quarter:** top, drawer block and knob all show; legs clear of the block.
- **side:** top slab, front and back legs, the deep drawer block in profile; the knob pokes out edge-on at the front.
- **back:** mirror of the card view, the block's plain back (as a real pedestal drawer is).
- **from above:** the top's surface with the block tucked under the right half.

## What still looks wrong
- The knob is a flat-ish dot at seat scale (0.6% of pixels); it reads in the verify pictures but a very small seat
  render may only show the drawer block, not the knob itself.
- The drawer block's colour (#666633 quantised) is close in green/blue to the top's (#996633); they separate mostly
  by the red channel. Fine at card scale, but the block/top edge could blur in a dark scene.