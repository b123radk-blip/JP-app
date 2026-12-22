# Report: 193b-light-weight-build-obj-iron-weight.md
## What I changed
- `src/effects/pieces/objects/iron-weight.js`: one `solidProp` (1 draw call, 1088 triangles) — flat round black iron base disc (0.144u wide, 0.03u tall, on y=0), a lathed bell body rising from it (0.112u wide, to 0.14u), and a round-bar U handle (tube, radius 0.013u) from the bell up to 0.21u with a gap under it. Three iron greys (base #1a1a1a, bell #555555, handle #0d0d0d) so parts separate in the flat colour check.
## Where I left the plan, and why (or "Nowhere")
- Nowhere. One defect found and fixed during checks: the lathe profile was not multiplied by `u`, so the bell stayed fixed-size and dominated the bounding box (reported 0.373 x 0.467u regardless of scaling the other parts); after scaling the profile the verify reports 0.144 x 0.21 x 0.144u.
## Checks
```
Object iron-weight: length 0.144u (x), height 0.21u (y), depth 0.144u (z); 1 mesh (draw calls), 1088 triangles
Colours as the card shows it: #666666 48%, #000000 26.8%, #333333 25.1%
  PASS length about 0.16u / height about 0.2u / depth about 0.16u / rests on y = 0 / centred / draw calls at most 3 / triangles at most 8000 / colours that show
VERIFY COMPLETE: geometry passed
```
## What I see in the render
- Card view, three-quarter and back: bell on a flat round base disc, round-bar handle rising above with a clear gap — reads as a kettlebell at a glance.
- Side: single handle bar over the bell, disc wider than the bell.
- From above: round disc, bell and handle bar visible.
## Inspection
- No faults left. The bell is a plain grey lathe (no markings), as briefed; handle ends embed into the bell top as intended.
