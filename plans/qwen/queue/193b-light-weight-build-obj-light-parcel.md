# Object task: light-parcel (for the card w1252560, planned in 193b-light-weight-build)

Task: object
Object: light-parcel
Card: w1252560
Model: glimmer-basalt-mix
Size: 0.16 0.13 0.13
Real: 0.3 0.24 0.24
Show: 2.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/193b-light-weight-build-obj-light-parcel.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!193), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!193|019-boushi|examples|<), plans/qwen/objects/(?!193), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a small white gift parcel seen from the front (+z), a square box with a red ribbon cross on its front face, length along x

**You make one object and nothing else**: `src/effects/pieces/objects/light-parcel.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a small white gift parcel seen from the front (+z), a square box with a red ribbon cross on its front face, length along x In the card's scene: the light thing she picks up and leaps with.

**What it must have** (the parts a child recognises it by):
- a white square box 1.2 of the height wide and 1.0 of the height deep
- a red ribbon band 0.15 of the width wide across the front face, running vertically and horizontally in a cross
- one white feather sticking up out of the top of the box

**Tell and details:** the tell is a white box tied with a red ribbon, with a feather sticking out of the top: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the red ribbon crosses on the front face, not only on the sides; the feather sticks out of the top, above the box.

**Size:** about 0.16u long (x), 0.13u tall (y), 0.13u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/193b-light-weight-build-obj-light-parcel.md"`, then open
`.cache/object/light-parcel/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
