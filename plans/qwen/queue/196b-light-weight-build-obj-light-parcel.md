# Object task: light-parcel (for the card w1252560, planned in 196b-light-weight-build)

Task: object
Object: light-parcel
Card: w1252560
Model: glimmer-basalt-mix
Size: 0.191 0.159 0.148
Real: 0.36 0.3 0.28
Show: 2
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/196b-light-weight-build-obj-light-parcel.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!196), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!196|019-boushi|examples|<), plans/qwen/objects/(?!196), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a cardboard parcel box seen from the front (+z): a rectangular cardboard box, length along x, front toward +z, with a red ribbon crossing its front in two directions and a pale shipping label on the front face

**You make one object and nothing else**: `src/effects/pieces/objects/light-parcel.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a cardboard parcel box seen from the front (+z): a rectangular cardboard box, length along x, front toward +z, with a red ribbon crossing its front in two directions and a pale shipping label on the front face In the card's scene: the big parcel that looks heavy but floats up with no effort.

**What it must have** (the parts a child recognises it by):
- a rectangular tan cardboard box, 0.36 m long and 0.30 m high, its front face toward the viewer
- 1 red ribbon band, 0.035 m wide, running vertically down the front face and over the top
- 1 red ribbon band, 0.035 m wide, running horizontally across the front face, crossing the vertical band
- a pale rectangular shipping-label slab, 0.10 m wide and 0.07 m high, on the front face, clear of the ribbons

**Tell and details:** the tell is the red ribbon crossing the front of a cardboard box in two directions: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the two red bands cross each other on the front face; the label sits low on the front face.

**Size:** about 0.191u long (x), 0.159u tall (y), 0.148u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/196b-light-weight-build-obj-light-parcel.md"`, then open
`.cache/object/light-parcel/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
