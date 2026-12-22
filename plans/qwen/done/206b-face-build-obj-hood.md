# Report: 206b-face-build-obj-hood.md

## What I changed (round 2, probe FAIL: read as "a metal helmet")
- `src/effects/pieces/objects/hood.js` only. The round-1 build was a smooth straight
  cylinder with a same-radius dome — helmet/beanie silhouette. Rebuilt the outline:
  - Skirt is now a pleated cloth skirt (custom ring geometry, 12 folds deepening
    toward the hem), flaring from 0.185u radius at the dome base to 0.25u at the hem
    (helmet is widest at top; a hood hangs widest at the neck).
  - Skirt lengthened to the brief's 0.38u (dome base at 0.40u, dome 0.12u, total 0.52u);
    dome narrowed and given a slightly gathered/pointed profile (cos^1.4).
  - Pale seam ring at the dome/skirt junction now clears the fold peaks (was dashed
    through the folds); dark throat disc inside the hem reads as the hood's opening
    from above. Dark rim band and blank front unchanged (no face hole, peak, strings).

## Where I left the plan, and why
- Nowhere. Measured length 0.544u, height 0.52u, depth 0.588u — all within 25% of
  0.5 / 0.45 / 0.54. z-scale 1.08 kept.

## Checks
```
Object hood: length 0.544u (x), height 0.52u (y), depth 0.588u (z); 1 mesh (draw calls), 2132 triangles
Colours as the card shows it: #009999 87.4%, #003333 9.6%, #33cccc 3.0% (back identical)
  PASS has something to see / length / height / depth / rests on y = 0 / centred / draw calls at most 3 / triangles / colours that show
VERIFY COMPLETE: geometry passed
```
Views checked in `.cache/object/hood/views.png`: pleated flared skirt, narrower
gathered dome, continuous seam, dark opening from above, all five views.

## What still looks wrong
- The dome still reads fairly round/mushroom-like from the front; the hood read rests
  mainly on the flared pleated skirt and dark hem opening. Within the brief's
  "round dome, no peak", no further shape change was made.
