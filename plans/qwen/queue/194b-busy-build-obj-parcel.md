# Object task: parcel (for the card w1519290, planned in 194b-busy-build)

Task: object
Object: parcel
Card: w1519290
Model: glimmer-basalt-mix
Size: 0.29 0.2 0.24
Real: 0.55 0.38 0.45
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/194b-busy-build-obj-parcel.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!194), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!194|019-boushi|examples|<), plans/qwen/objects/(?!194), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!busy\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a cardboard parcel box seen from the front (+z), length along x: a brown box with a red ribbon band down the front face, a pale shipping label low on the front, a red ribbon bow on top, and red ribbon tails merged into the body mesh running over the top and down the front and back faces

**You make one object and nothing else**: `src/effects/pieces/objects/parcel.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a cardboard parcel box seen from the front (+z), length along x: a brown box with a red ribbon band down the front face, a pale shipping label low on the front, a red ribbon bow on top, and red ribbon tails merged into the body mesh running over the top and down the front and back faces In the card's scene: the cardboard parcel guy2 holds out toward gal2, then sets on the ground.

**What it must have** (the parts a child recognises it by):
- a brown box, 0.29u long in x, 0.20u tall and 0.24u deep, faces flat
- a red ribbon band 0.035u wide running down the front face at 0.125u to the right of the middle
- a thin pale slab 0.10u wide and 0.07u tall, low on the front face toward -x
- a red ribbon knot with 2 loops on top of the box
- the two ribbon tails are merged into the body mesh (one solidProp, one mesh named 'parcel'): a thin red strip on the top running out over the front face and a thin red strip over the back face, part of the body geometry, with no separate tailA or tailB meshes

**Tell and details:** the tell is a brown box with a red ribbon band down its front face and a pale label: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the ribbon band is red on both sides of the pale label; the knot sits on the top of the box, not on a face; separate L-shaped tail meshes must not be built: a separate tail's lowest vertex sits on the front or back face inside the ribbon band's footprint, so the support ray from it down hits the box top and reports the tail as sunk into the box; merged into the body, there is no separate tail to measure.

**Size:** about 0.29u long (x), 0.2u tall (y), 0.24u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/194b-busy-build-obj-parcel.md"`, then open
`.cache/object/parcel/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
