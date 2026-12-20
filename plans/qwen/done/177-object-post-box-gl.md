# Report: 177-object-post-box-gl

## What I changed
- `src/effects/pieces/objects/post-box-gl.js` (only file): one merged `solidProp` (1 draw call) at 0.212 x 0.692 x 0.209 u, origin at bottom centre:
  - body: red #d22a2a cylinder, 0.9L across, from base top (0.05H) to 0.85H
  - cap: red hemisphere dome, 1.0L across, on the body top, with a thin dark-red #8a1818 ring at the junction
  - slot: black #151515 box, 0.5L wide x 0.04H tall, on the front (+z) at 0.72H, under a slightly wider red slab ledge
  - base: dark-grey #3a3a3a disc, 0.95L across, 0.05H thick, at y = 0

## Checks (last run)
```
Object post-box-gl: length 0.212u (x), height 0.692u (y), depth 0.209u (z); 1 mesh (draw calls), 558 triangles
Colours as the card shows it: #cc3333 88.6%, #333333 6.7%, #000000 2.4%, #990000 2.3%
  PASS length about 0.212u: 0.212u
  PASS height about 0.689u: 0.692u
  PASS depth about 0.212u: 0.209u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 558
  PASS colours that show (3 or more, the second at least 4%): 4 colours, second 6.7%
VERIFY COMPLETE: geometry passed
```
`node --check` printed nothing. Opened `.cache/object/post-box-gl/views.png` (card, three-quarter, side, back, from above): tall red cylinder with rounded top, black front slot, dark base in every view; slot only on the front as intended.

## What still looks wrong
- Nothing measured wrong. The red ledge over the slot is subtle from the front (reads mainly in the three-quarter view); it is at the brief's size. The dome's measured depth is 0.209u vs the 0.212u target (0.5% off, well within 25%).
