# Report: 196b-light-weight-build-obj-light-parcel.md
## What I changed
Built `src/effects/pieces/objects/light-parcel.js` (stub replaced): a tan cardboard box 0.191 x 0.159 x 0.148 u with a thin darker top-flap strip; a red ribbon cross (0.0186u bands, proud 0.004u) — vertical band at x=+0.042u running front/top/back, horizontal band at y=0.105u running front/left/right, crossing on the front face; and a pale shipping-label decal (0.053 x 0.0371u, grey lines + barcode) low on the front at x=-0.052, y=0.026, clear of both ribbons. 3 draw calls, 98 triangles.
## Where I left the plan, and why
Nowhere. No options/state in the task; built the single plain state.
## Checks
```
node --check src/effects/pieces/objects/light-parcel.js  (no output)
node scripts/object-verify.mjs "plans/qwen/queue/196b-light-weight-build-obj-light-parcel.md"
  length 0.199u, height 0.163u, depth 0.157u; 3 meshes, 98 triangles
  PASS rests on y = 0; PASS draw calls at most 3; PASS colours (3+, second 19.2%)
VERIFY COMPLETE: geometry passed
```
## What I see in the render
- Card view: tan box, red ribbon crossing the front in two directions, pale label low-left — reads as a parcel.
- Three-quarter: cross wraps over top and around the side; label visible.
- Side: horizontal red band across the face.
- Back: vertical red band (horizontal band's ends peek at the sides).
- From above: both bands crossing over the top.
Fault left: none significant; the dark top-flap strip is barely visible and tiny red slivers of the vertical band show at the bottom of the side view.
