# Object done: big-feather (for w1252560)

Watcher probe failure fixed in `src/effects/pieces/objects/big-feather.js` only:

- "reads as a feather" — the watcher read a fan: a smooth cream pleated blade
  with long parallel ribs on a straight brown handle. Rebuilt so the outline
  and texture say feather:
  - vanes now have a scalloped, fluffy fringe instead of a smooth oval edge;
  - the barbs are ~28 short tapered hair triangles per vane (dense, hash-jittered
    length and angle, reaching toward the vane edge), not a few long straight
    ribs in a row;
  - the shaft is a tapered slab — thick only at the base, pointed at the tip —
    instead of a uniform stick, so it reads as a feather's rachis, not a handle.
  - upper vane about twice the lower vane's height, as before.

Dimensions: shaft 0.9 of the 0.133u length; tip cap covers the last 0.1
(0.0533..0.0666), pale quill the first 0.05 (-0.0666..-0.0599). Length exactly
0.133u, height 0.045u (brief 0.048, within 25%), depth 0.012u, 2 draw calls
(vanes+shaft, barbs mirrored to both faces), 3324 triangles.

Check: `node scripts/object-verify.mjs "plans/qwen/queue/190b-light-weight-build-obj-big-feather.md"`
— VERIFY COMPLETE: geometry passed (all checks PASS). Views in
`.cache/object/big-feather/views.png` inspected after each change: front,
three-quarter, side, back and from above all show a fluffy fringed upper vane
about twice the lower, hair barbs inside the outline, a tapered dark shaft
through both vanes, dark tip right, pale quill left.

No `big-feather-angles.json`: no probe needed a different yaw/tilt.
