# Report: 193b-light-weight-build-obj-light-parcel.md

## What I changed
- `src/effects/pieces/objects/light-parcel.js` (only file changed): white box 0.16 x 0.13 x 0.13 u
  resting on y = 0, with a red ribbon (0.024 wide) wrapped in both directions so it crosses on the
  front and back faces and wraps the sides/top; plus a white feather (leaf outline, thin shaft)
  sticking up out of the top, offset to +x so it clears the vertical ribbon band. 2 draw calls.

## Repair round (watcher: gold pointed shape, no white feather)
- The feather was pale gold and its widest point sat at the top edge, so only a small gold tip
  peeked above the box. Rebuilt it as a picture-book feather:
  - Widest just above the top edge (0.060 wide, tapering to a pointed tip), base sunk only
    0.01 into the top, so the whole wide vane shows above the box, not just the tip.
  - Colour pale grey-white `0xd8dce0` (not pure white, which merged with the white box in the
    flat colour count and in light; still reads as a white feather). Shaft built at its own
    centre, then rotated/placed (previously rotated about the origin, displacing it).
- Height 0.161u, within the +25% limit of 0.1625u. Feather colour share 4.3% from the card view.

## Checks (last run)
```
node scripts/object-verify.mjs "plans/qwen/queue/193b-light-weight-build-obj-light-parcel.md"
  PASS length about 0.16u: 0.172u
  PASS height about 0.13u: 0.161u
  PASS depth about 0.13u: 0.142u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 776
  PASS colours that show ... 3 colours over 1.5%, the second 30.1%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
- Card view: white box with a clear red ribbon cross on the front; pale white feather leaf
  sticking up above the top edge, right of the vertical band.
- Three-quarter: ribbon cross wraps over the top and around the side; feather visible above.
- Side: horizontal ribbon band only (feather is edge-on, just its shaft shows) — correct for a flat feather.
- Back: red cross again; feather visible above the top.
- From above: box, ribbon cross, and feather lying on the top read clearly.

## Repair round 2 (watcher: grey dome/mound, feather not seen in any of six views)
- The vane was a plain pale-grey leaf with an invisible 0.003u shaft, so it read as a dome on
  the top edge. Rebuilt it as a picture-book feather (box and ribbon untouched):
  - Vane widened to 0.12u (75% of the box width) with a pointed tip and a V-notch at the
    base, in pale blue-grey `0xa3b8cc` so it separates from the white box and the light top face.
  - Thick brown shaft (0.008u) down the centre, plus five diagonal barbs per side on BOTH
    faces in darker blue-grey `0x5f7c96`, so it has feather texture front and back.
  - Leaning toward +x and tipped toward the learner (+z), base sunk only 0.006 into the top.
    The height budget (total <= 0.1625u) caps the rise above the top at ~0.032u, so the
    feather wins on width and texture, not height; the top barb/shaft were trimmed to fit.
- Height 0.161u, within the +25% limit. Feather/barb colours now 5.3% + 0.8% of the card
  view (was 4.3% pale grey alone).

## Checks (last run)
```
node scripts/object-verify.mjs "plans/qwen/queue/193b-light-weight-build-obj-light-parcel.md"
  PASS length about 0.16u: 0.18u
  PASS height about 0.13u: 0.161u
  PASS depth about 0.13u: 0.142u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 512
  PASS colours that show ... 3 colours over 1.5%, the second 29.4%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
- Card view: white box, red ribbon cross on the front; a blue-grey feather with visible
  barbs and a brown shaft sticking up out of the top, right of the vertical band.
- Three-quarter / back / from above: feather (with barbs and shaft) clearly above the top.
- Side: feather edge-on, only the shaft tip shows — expected for a flat feather.

## What still looks wrong
- The feather's rise above the top is capped by the size budget (~0.03u), so it is a wide
  low feather rather than a tall one; its texture (barbs + shaft) is what makes it read.
