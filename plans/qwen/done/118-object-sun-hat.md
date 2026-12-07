# Report: 118-object-sun-hat

## What the object is made of
One merged mesh (1 draw call, 2080 triangles) in `src/effects/pieces/objects/sun-hat.js`:
- **crown**: a lathe dome, r 0.043u (0.45 of the 0.191u width), widest just above the brim, rounding to the middle at
  y 0.069u, closed flat underneath — light straw `#e6bd55`.
- **brim**: a lathe ring of the full width (r 0.0955u), its top falling outward and its outer edge drooping to y = 0
  (the fixed support), deeper straw `#c9973b` (the crown's shadow, and the third colour the check asks for).
- **ribbon band**: a red cylinder `#c73b2f`, 0.0132u tall (0.2 of the 0.066u crown height) round the crown's base,
  standing 0.0035u out of it.
- **bow**: a knot and two flattened loop spheres on the band's viewer (+z) side.

Sketch before building: side view = wide low mushroom (outline 0.191 wide x 0.069 tall), resting on the drooping brim
edge; tell at the card view = the red band across the straw, bow at its centre facing the viewer.

## Changes and measured before/after
1. First build passed everything except **colours that show** (FAIL: 2 colours, second 10.2%). Named defect: only two
   colours. Fix: the brim a deeper straw than the crown. After: `PASS colours that show: 3 colours over 1.5%, the
   second 35%` (shares #ffcc66 54.8 / #cc9933 35 / #cc3333 10.2).
2. Bow read only as a tiny bump at the card view (loops r 0.0048 at x ±0.0072, bow about 0.028u wide). Named defect:
   the small bow should read as a bow. Fix: loops r 0.0060 (sx 1.4) at x ±0.0101, knot r 0.0045 — bow about 0.037u
   wide. After: the two loops show at the band's centre in the card view and at the band's edge in the three-quarter
   and side views; all colours still PASS.

## Checks (last run of `node scripts/object-verify.mjs "plans/qwen/queue/118-object-sun-hat.md"`)
```
## Object sun-hat: length 0.19u (x), height 0.069u (y), depth 0.191u (z); 1 mesh (draw calls), 2080 triangles; about 63 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcc66 54.6%, #cc9933 35%, #cc3333 10.3%
Colours from the back: #ffcc66 54.8%, #cc9933 35%, #cc3333 10.2%
  PASS has something to see: 1 meshes
  PASS length about 0.191u: 0.19u
  PASS height about 0.069u: 0.069u
  PASS depth about 0.191u: 0.191u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 2080
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 35%
VERIFY COMPLETE: geometry passed
```
The task has no `Opts:`, so only the plain state exists; I opened `.cache/object/sun-hat/views.png` after that run and
after each earlier one.

## What I see in the views
- **as the card shows it**: rounded straw dome on the wide brim, red band across the crown base with the bow's two
  loops at its centre — reads as a sun hat.
- **three-quarter**: same, band and bow (right end) both visible.
- **side**: full-width profile, drooping brim edge, band with the bow bump at its right end.
- **back**: band visible all the way round, bow on the far side (as on a real hat, the back is plain straw).
- **from above**: crown dome inside the red band ring on the full brim.

## What still looks wrong
- The bow is small (0.037u on a 0.086u-wide crown, as the brief asks: "a small bow at the side"); at the learner's
  seat the whole hat is only ~63 px wide, so the loops are a few pixels each. I judge that acceptable for "small",
  but a blind description may call it "a knot" rather than a bow.
- The brim droop is gentle (edge 0.0023u above the crown-side surface at 0.0115u); it reads from the card view but is
  subtle in the from-above view, where the brim looks nearly flat.