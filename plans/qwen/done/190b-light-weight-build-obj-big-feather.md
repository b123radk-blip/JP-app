# Object done: big-feather (for w1252560)

Watcher probe failures fixed in `src/effects/pieces/objects/big-feather.js` only:

- "reads as a feather" — was a single pale oval with a thin stick (leaf / fan).
  Now a pointed upper vane about twice the lower vane's height, both crossed by
  a thick dark shaft, with diagonal barb ticks inside each vane angled toward
  the tip. The shaft protrudes past the upper vane's point to a dark tip cap.
- "shaft and vanes show" — the shaft was 0.004u thick at the bottom edge of the
  upper oval, so the lower vane read as a sliver. Shaft is now 0.0075u thick,
  darker, and proud of the vanes in z, crossing the overlap of both vanes.

Dimensions: shaft 0.9 of the 0.133u length; tip cap covers the last 0.1
(0.0533..0.0666), pale quill the first 0.05 (-0.0666..-0.0599). Length exactly
0.133u, height 0.043u (brief 0.048, within 25%), 2 draw calls (vanes+shaft,
barbs mirrored to both faces).

Check: `node scripts/object-verify.mjs "plans/qwen/queue/190b-light-weight-build-obj-big-feather.md"`
— VERIFY COMPLETE: geometry passed (all checks PASS). Views in
`.cache/object/big-feather/views.png` inspected after each change: front,
three-quarter, side, back and from above all show shaft through both vanes,
barbs inside the outline, dark tip right, pale quill left.

No `big-feather-angles.json`: no probe needed a different yaw/tilt.
