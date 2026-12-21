# Object task: soap-bar (for the card w1382590, planned in 192b-soap-build)

Task: object
Object: soap-bar
Card: w1382590
Model: glimmer-basalt-mix
Size: 0.058 0.021 0.037
Real: 0.11 0.04 0.07
Show: 7
Budget: 3
Yaw: -35
Probe: plans/qwen/objects/192b-soap-build-obj-soap-bar.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!192), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!192|019-boushi|examples|<), plans/qwen/objects/(?!192), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!soap\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a rectangular bar of soap lying flat, length along x, top face toward +y, front face with a stripe toward +z

**You make one object and nothing else**: `src/effects/pieces/objects/soap-bar.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a rectangular bar of soap lying flat, length along x, top face toward +y, front face with a stripe toward +z In the card's scene: the bar she rubs to make bubbles.

**What it must have** (the parts a child recognises it by):
- a rectangular bar 0.11 m long, 0.04 m high and 0.07 m deep, all corners rounded
- pale yellow #f2e6a8 body on every face
- one pale blue #7fb2d9 horizontal stripe across the middle of the front face (+z)
- a shallow oval dent 0.4 of the length wide and 0.3 of the depth wide in the centre of the top face (+y)

**Tell and details:** the tell is a pale yellow rectangular bar with rounded corners and a pale blue stripe across its front face: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the stripe is one plain pale blue band across the front face; the corners are rounded, not sharp.

**Size:** about 0.058u long (x), 0.021u tall (y), 0.037u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/192b-soap-build-obj-soap-bar.md"`, then open
`.cache/object/soap-bar/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
