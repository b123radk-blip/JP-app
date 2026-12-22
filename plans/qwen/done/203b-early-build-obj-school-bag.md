# Report: 203b-early-build-obj-school-bag.md

## What I changed (round 2, probe repair)
- `src/effects/pieces/objects/school-bag.js` only. The r1 build read as a lunch box (dark lid band +
  flat light panel, no straps/buckles), so the tell was rebuilt around a satchel closure while keeping
  every specified part:
  - Body is now a softly rounded slab (0.18 x 0.22 x 0.07) instead of a sharp `G.box`, so it reads as a
    soft bag, not a tin box.
  - Flap kept at the specified 0.18 x 0.06 across the top third of the front, standing proud of the face;
    two dark straps now hang from the flap over the front (y 0.095..0.21) ending in gold buckles, so the
    top reads as a fastening flap, not a lid.
  - Front pocket kept at 0.10 x 0.08, centred on the lower front, standing proud, now with its own dark
    top flap and a gold clasp so it reads as a pocket, not a painted panel.
  - Added dark straps down both flat sides (y 0.02..0.20) and two shoulder straps with gold adjusters
    on the back, so every turning view shows a bag. No wheels, no handle on top (as specified).

## Where I left the plan, and why
Nowhere: flap (0.18 x 0.06, top third), pocket (0.10 x 0.08, lower front), flat 0.07-deep sides, 0 wheels,
0 top handles all kept. Only the closure/strap detailing (implied by "satchel bag") was added.

## Checks (last run)
```
node --check src/effects/pieces/objects/school-bag.js   (no output)
node scripts/object-verify.mjs "plans/qwen/queue/203b-early-build-obj-school-bag.md"
  Object school-bag: length 0.188u (x), height 0.22u (y), depth 0.087u (z); 1 mesh (draw calls), 2732 triangles
  Colours as the card shows it: #3366cc 42.3%, #003366 37.3%, #99ccff 17.4%, #ffcc33 3%
  Colours from the back: #3366cc 78.2%, #003366 18.9%, #ffcc33 2.9%
  PASS length about 0.18u / height about 0.22u / depth about 0.07u / rests on y = 0 /
        centred on its origin / draw calls at most 3: 1 / triangles at most 8000: 2732 /
        colours that show: 4 colours, second 37.3%
  VERIFY COMPLETE: geometry passed
```
No option state in the task, so only the plain state was verified. The picture probe is watcher-side;
it could not be re-run locally, so the new tell is left for the watcher.

## What I see in the views (`.cache/object/school-bag/views.png`)
- As the card shows it: tall blue bag, dark flap across the top with two straps and gold buckles, light
  pocket with a top flap and gold clasp centred low — a satchel, not a lunch box.
- Three-quarter: flap, straps, buckles and pocket stay on the front face; dark strap down the side.
- Side: thin 0.07-deep body with a dark side strap running top to bottom.
- Back: two dark shoulder straps with gold adjusters at their feet.
- From above: blue top, dark flap at the front edge, straps/buckles below — consistent.

## What still looks wrong
Nothing named. Depth measures 0.087u (flap, pocket and buckles stand proud of the 0.07 face), within 25%.
