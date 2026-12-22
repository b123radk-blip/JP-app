# Report: 206b-face-build-obj-hood.md

## What I changed
- `src/effects/pieces/objects/hood.js`: one merged `solidProp` (1 draw call) built from three lathes, all z-scaled 1.08:
  - body: straight deep-teal cylinder skirt (0.50u across, up to 0.33u) rising into a round elliptical dome (0.12u tall, top at 0.45u), unbroken front — no face hole, peak or strings.
  - dark rim band 0.02u tall at the bottom, 1.06x the skirt radius (slightly wider).
  - pale-teal seam ring at the dome/skirt junction (added after the first check: the brief's two colours alone failed the 3-colour visibility check; seam shows 6.2% from front and back).

## Where I left the plan, and why
- Nowhere. Measured length 0.53u (band is wider than skirt, as specified), depth 0.572u (z-scale 1.08), height 0.45u.

## Checks
```
Object hood: length 0.53u (x), height 0.45u (y), depth 0.572u (z); 1 mesh (draw calls), 952 triangles
Colours as the card shows it: #006666 83.6%, #003333 10.2%, #339999 6.2% (back identical)
  PASS has something to see / length / height / depth / rests on y = 0 / centred / draw calls at most 3 / triangles / colours that show
VERIFY COMPLETE: geometry passed
```

## What still looks wrong
- In the views the dome reads fairly full/rounded rather than a shallow cap, though it measures 0.12u. The seam ring makes the dome/skirt division clear. No other defect seen in any of the five views.
