# Report: 206b-face-build-obj-hood.md

## What I changed (round 3, watcher: "bell-shaped dome / cap", pleated skirt)
- `src/effects/pieces/objects/hood.js` only. The round-2 fix overshot: it flared
  the skirt from 0.185u at the dome to 0.25u at the hem with 12 deepening
  vertical folds. Rebuilt to the brief as written:
  - Skirt is now a **straight cylinder, constant radius 0.25u** from 0.02u to
    0.40u (0.38u tall, 0.5u across) — widest nowhere, no bell/truncated-cone
    flare.
  - **No pleats or ridges**: the skirt is one smooth lathe surface; the pleated
    ring geometry and `skirtR`/`FOLDS` are gone.
  - Dome is a round scaled-hemisphere lathe (0.12u tall) joined seamlessly to
    the skirt in the same lathe; dark rim band 0.02u tall, slightly wider than
    the skirt, unchanged in intent. z-scale 1.08 kept.
  - The pale seam ring at the dome/skirt junction was kept (smooth, 0.016u
    tall, standing 0.004u proud): it is the third colour the colour check
    requires (teal 87.8% / dark 8.8% / pale seam 3.4%) and reads as cloth
    stitching, not a ridge. The dark throat disc and gathered dome profile
    from round 2 were dropped.

## Where I left the plan, and why
- Nowhere. Measured length 0.516u, height 0.52u, depth 0.557u — all within
  25% of 0.5 / 0.45 / 0.54. 1 draw call, 1024 triangles.

## Checks
```
Object hood: length 0.516u (x), height 0.52u (y), depth 0.557u (z); 1 mesh (draw calls), 1024 triangles
Colours as the card shows it: #009999 87.8%, #003333 8.8%, #33cccc 3.4% (back identical)
  PASS has something to see / length / height / depth / rests on y = 0 / centred / draw calls at most 3 / triangles / colours that show
VERIFY COMPLETE: geometry passed
```
Views checked in `.cache/object/hood/views.png`: straight smooth skirt in all
five views, round dome, thin pale seam at the junction, dark band at the rim,
blank front with no face hole, peak or strings.

## What still looks wrong
- At 0.12u tall the dome is a shallow cap on a tall tube, exactly the brief's
  numbers; the hood read rests on the tall straight skirt + dark rim band +
  blank front rather than a bulbous dome. No further shape change made, to
  keep the brief's proportions.
