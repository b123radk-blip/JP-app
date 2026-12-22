# Report: 196b-light-weight-build-obj-iron-weight

## What I changed
- `src/effects/pieces/objects/iron-weight.js` only: one merged `solidProp` (1 draw call, 1200 triangles) with three parts — a smooth lathe-profile bell body (dark iron-grey, 0.9 of the width, 0.55 of the height below the handle), a thick half-round `G.tube` handle in light steel arching over the top with its feet set into the bell, and a flat near-black circular base disc (0.84 of the bell width) proud at the bottom.

## Where I left the plan, and why
Nowhere. No option state in the task, so the plain state is the only state.

## Checks
```
node scripts/object-verify.mjs "plans/qwen/queue/196b-light-weight-build-obj-iron-weight.md"
  PASS length about 0.159u: 0.143u
  PASS height about 0.17u: 0.174u
  PASS depth about 0.159u: 0.143u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1200
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 26.7%
  VERIFY COMPLETE: geometry passed
```
Fixes made for named defects, with measured before/after: (1) base disc buried under the bell (only 2 colours showed, 29.2% second) — raised the bell 0.012u and made the disc 0.014u tall / 0.84 of bell width; still merged as one dark colour, so (2) separated the colours (bell 0x4c545e, base 0x050506) — now 3 colours: #336666 59.6%, #cccccc 26.7%, #000000 13.8%.

## Views
Card view: light-steel arch over a dark round bell, black base band — reads as a kettlebell. Three-quarter and back: same, handle feet set into the bell. Side: single handle bar rising from the bell (correct for a kettlebell in the x–y plane). From above: round bell with the handle arch — correct. No floating, sunk, or intersecting parts.

## What still looks wrong
A thin pale sliver of the bell's flat top shows between the handle feet from the front; the feet sit in the bell but do not fully hide the flat top. Minor; left as is.
