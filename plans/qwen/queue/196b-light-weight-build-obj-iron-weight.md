# Object task: iron-weight (for the card w1252560, planned in 196b-light-weight-build)

Task: object
Object: iron-weight
Card: w1252560
Model: glimmer-basalt-mix
Size: 0.159 0.17 0.159
Real: 0.3 0.32 0.3
Show: 2.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/196b-light-weight-build-obj-iron-weight.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!196), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!196|019-boushi|examples|<), plans/qwen/objects/(?!196), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a heavy iron kettlebell seen from the front (+z): a dark grey round bell body with a thick curved handle arching over the top, front toward +z

**You make one object and nothing else**: `src/effects/pieces/objects/iron-weight.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a heavy iron kettlebell seen from the front (+z): a dark grey round bell body with a thick curved handle arching over the top, front toward +z In the card's scene: the heavy iron kettlebell she strains to lift.

**What it must have** (the parts a child recognises it by):
- a dark iron-grey round bell body, 0.9 of the width and 0.55 of the height below the handle
- a thick light-steel handle arching over the top of the bell, its two feet set into the bell
- a flat dark grey circular base disc, 0.8 of the bell width, on the bottom of the bell

**Tell and details:** the tell is the thick handle arching over a dark round bell body: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the handle is a half-round tube, not a flat bar; the bell body is one smooth round shape, no seams.

**Size:** about 0.159u long (x), 0.17u tall (y), 0.159u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/196b-light-weight-build-obj-iron-weight.md"`, then open
`.cache/object/iron-weight/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
