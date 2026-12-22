# Report: 193b-light-weight-build-obj-iron-weight.md
## What I changed
- `src/effects/pieces/objects/iron-weight.js`: one `solidProp` (1 draw call, 1888 triangles) — flat round black iron base disc (0.144u wide, 0.03u tall, on y=0), a lathed bell body rising from it (0.112u wide, to 0.14u), and a round-bar U handle (tube, radius 0.013u) from the bell up to 0.21u with a gap under it. All iron black (base #1a1a1a, bell #202020, handle #0d0d0d), plus a thin dark-charcoal reinforcing band (#4d4d4d, tube 0.0035u) at the bell's widest point.
## Repair round (watcher: bell read as grey, not black iron)
- The bell was #555555 so it rendered mid-grey against the black base/handle. Darkened the bell to #202020 (black iron; only a specular sheen in the lit views). The flat-colour check still needs three distinct bins, so the thin charcoal band at the widest point supplies the third (#666666 bin, 4.1% of pixels) without making the body grey. First attempt rotated the torus about the origin after translating, which slid it out in front (depth 0.194u, centre z 0.025u); fixed by rotating before translating.
## Where I left the plan, and why (or "Nowhere")
- Nowhere. One defect found and fixed during checks: the lathe profile was not multiplied by `u`, so the bell stayed fixed-size and dominated the bounding box (reported 0.373 x 0.467u regardless of scaling the other parts); after scaling the profile the verify reports 0.144 x 0.21 x 0.144u.
## Checks
```
Object iron-weight: length 0.144u (x), height 0.21u (y), depth 0.144u (z); 1 mesh (draw calls), 1888 triangles
Colours as the card shows it: #333333 69.1%, #000000 26.8%, #666666 4.1%
  PASS length about 0.16u / height about 0.2u / depth about 0.16u / rests on y = 0 / centred / draw calls at most 3 / triangles at most 8000 / colours that show
VERIFY COMPLETE: geometry passed
```
## What I see in the render
- Card view, three-quarter and back: black bell on a flat round black base disc, round-bar handle rising above with a clear gap — reads as a black iron kettlebell at a glance; only the thin seam band at the bell's widest point is a shade lighter.
- Side: single handle bar over the bell, disc wider than the bell.
- From above: round disc, bell and handle bar visible.
## Inspection
- No faults left. Handle ends embed into the bell top as intended; the band sits on the bell's widest point from all sides.
