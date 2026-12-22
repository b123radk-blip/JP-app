# Report: 193b-light-weight-build-obj-light-parcel

## What I changed
- `src/effects/pieces/objects/light-parcel.js` only: white box 0.16 x 0.13 x 0.13u; one red solidProp with a vertical band (0.024u = 0.15 of width) and a horizontal band wrapping the whole parcel, so the cross shows on front, back and sides; a grey-blue feather (teardrop slab vane + tan shaft) leaning slightly, base tucked into the top, front of centre. 3 draw calls, 940 triangles.

## Where I left the plan, and why (or "Nowhere")
Nowhere. Fixes were measured defects only: first feather made total height 0.175u (FAIL) -> shortened; feather colour share 0.2% -> darkened/widened (1.4% -> 2.3%); rotate-after-translate hid the vane -> rotate before translate, then moved the feather proud of the front face.

## Checks (paste the real last lines of each)
```
node --check src/effects/pieces/objects/light-parcel.js   (no output)
node scripts/object-verify.mjs "plans/qwen/queue/193b-light-weight-build-obj-light-parcel.md"
  PASS length about 0.16u: 0.162u
  PASS height about 0.13u: 0.159u
  PASS depth about 0.13u: 0.132u
  PASS rests on y = 0: bottom at -0.001u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 940
  PASS colours that show: 3 colours over 1.5%, the second 29.7%
VERIFY COMPLETE: geometry passed
```
Colours as the card shows it: #ffffff 67.8%, #cc3333 29.7%, feather grey 2.3%.

## What I see in the render
Card view: white box, clear red cross on the front face, grey feather tip + shaft sticking up above the top. Three-quarter: cross wraps both visible faces, feather visible. Side: horizontal red band only, feather shaft tip. Back: red cross, feather tip. From above: box with cross, feather lying at the top edge. Still looks wrong: the feather reads small/at the top edge rather than a tall prominent feather (height budget caps total height at 0.1625u, so it can only rise ~0.03u above the box); its vane is partly tucked into the box. The ribbon cross and white box read instantly in every view.
