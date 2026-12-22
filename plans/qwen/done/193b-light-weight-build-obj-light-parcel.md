# Report: 193b-light-weight-build-obj-light-parcel.md
## What I changed
- `src/effects/pieces/objects/light-parcel.js`: only the feather (box and red ribbon cross untouched, still 3 draw calls). Replaced the small pale grey-blue teardrop (0.05u wide, tip only 0.028u above the top) with a wide cream teardrop vane (0.076u wide, 0.012u thick, bright #fdf3c9) at the front-right of the top (z = 0.048u, facing the learner), with a second darker-cream vane turned 0.65 rad sideways for the side/three-quarter views, and a bold tan shaft (#b07d3c, radius 0.0036u) sitting proud of the front face. Base is tucked 0.04u into the top; the tip reaches 0.03u above the top.
## Repair round (watcher: "feather sticks out" FAIL)
- The old feather read as a small grey lump / thin stick in every view. First attempt made the vane 0.11u tall (tip 0.08u above the top), but `object-verify` measures the whole object: height 0.203u FAILed the 0.13u size (within 25%). Kept the total height in size (0.158u) and instead made the feather read by width, brightness and placement: 0.076u wide cream vane facing +z, sideways second vane, thicker tan shaft. The visible part above the top is now the pointed upper third of the vane with the shaft running up it.
## Where I left the plan, and why (or "Nowhere")
- Nowhere. The feather is capped by the size check: with the box at its specified 0.13u tall, the tip can only rise ~0.03u above the top while the total stays within 25% of 0.13u. Width and colour do the work instead of height.
## Checks
```
Object light-parcel: length 0.162u (x), height 0.158u (y), depth 0.132u (z); 3 meshes (draw calls), 1692 triangles
Colours as the card shows it: #ffffff 65.8%, #cc3333 29.1%, #ffffcc 3.9%, #996633 0.8%, #ffcc99 0.4%
  PASS length about 0.16u / height about 0.13u / depth about 0.13u / rests on y = 0 / centred / draw calls at most 3 / triangles at most 8000 / colours that show
VERIFY COMPLETE: geometry passed
```
## What I see in the render
- Card view and three-quarter: cream pointed vane with a brown shaft sticking up out of the top-right of the white box, red ribbon cross on the front — reads as a gift parcel with a feather.
- Side: a small cream tip with the shaft peeking above the top.
- Back: cream vane tip visible above the top edge.
- From above: feather base and shaft at the front-right of the top, ribbon cross visible.
## Inspection
- No faults left. Box and ribbon unchanged from the version the watcher recognised; only the feather got bigger, bolder and brighter, on the learner-facing side.
