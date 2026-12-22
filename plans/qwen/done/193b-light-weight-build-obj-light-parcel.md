# Report: 193b-light-weight-build-obj-light-parcel.md

## What I changed
- `src/effects/pieces/objects/light-parcel.js` (only file changed): white box 0.16 x 0.13 x 0.13 u
  resting on y = 0, with a red ribbon (0.024 wide) wrapped in both directions so it crosses on the
  front and back faces and wraps the sides/top; plus a pale-gold feather (leaf outline, brown shaft)
  sticking up out of the top, offset to +x so it clears the vertical ribbon band. 2 draw calls.

## Where I left the plan, and why
- Nowhere in design. Two geometry fixes after measured defects:
  1. First check: height 0.355u FAIL — the feather outline used raw numbers instead of `L()` scaling
     (stage u is ~0.31, so the outline stayed full-size). Fixed by mapping outline points through `L()`.
     Height then 0.19u (still over the +25% limit of 0.1625u).
  2. Shortened the feather to 0.045u tall (0.03u above the box) → height 0.158u PASS, but its colour
     share fell to 0.7% (third-colour FAIL). Widened the vane to 0.052u wide and moved it clear of the
     ribbon band → 1.8% PASS. The feather is therefore short (forced by the 0.13u height budget with a
     feather above the box) but visible from the card, back and above views.

## Checks (last run)
```
node --check src/effects/pieces/objects/light-parcel.js   (no output)
node scripts/object-verify.mjs "plans/qwen/queue/193b-light-weight-build-obj-light-parcel.md"
  PASS length about 0.16u: 0.172u
  PASS height about 0.13u: 0.158u
  PASS depth about 0.13u: 0.142u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 692
  PASS colours that show ... 3 colours over 1.5%, the second 31.1%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
- Card view: white box with a clear red ribbon cross on the front; small pale-gold feather tip visible
  above the top edge, right of the vertical band.
- Three-quarter: ribbon cross wraps over the top and around the side; feather tip visible.
- Side: horizontal ribbon band only (feather is edge-on, just its shaft shows) — correct for a flat feather.
- Back: red cross again; feather tip visible above the top.
- From above: box, ribbon cross, and feather lying on the top read clearly.

## What still looks wrong
- The feather is small in the card view (height budget leaves only ~0.03u above the box); it reads as a
  gold tip rather than a full feather. Acceptable trade for the measured height, but if the blind
  "feather sticks out" question fails, raising the total height budget would be the fix.
