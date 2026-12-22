# Object task: lightbox (for the card w1252560, planned in 199b-light-weight-build)

Task: object
Object: lightbox
Card: w1252560
Model: basalt-mix
Size: 0.127 0.106 0.127
Real: 0.24 0.2 0.24
Show: 3
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/199b-light-weight-build-obj-lightbox.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!199), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!199|019-boushi|examples|<), plans/qwen/objects/(?!199), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: an open empty cardboard box (a carton) seen three-quarter from the front (+z): four upright light-brown walls with no lid, the inside floor a little darker, its open top facing up (+y)

**You make one object and nothing else**: `src/effects/pieces/objects/lightbox.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** an open empty cardboard box (a carton) seen three-quarter from the front (+z): four upright light-brown walls with no lid, the inside floor a little darker, its open top facing up (+y) In the card's scene: the little empty box she carries in one hand low at her hip; at every bounce it pops out of her hand and falls back into it — what 軽い is about (nothing to carry).

**What it must have** (the parts a child recognises it by):
- four upright walls about 0.7 of the whole height tall, light brown cardboard
- an open top with no lid, the darker inside floor showing about 0.1 of the whole height above it
- a flat bottom about 0.9 of the width across closing the base

**Tell and details:** the tell is an open-topped empty box: four upright walls with nothing in it and no lid: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): a folded-over rim along the top edge of each wall.

**Size:** about 0.127u long (x), 0.106u tall (y), 0.127u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/199b-light-weight-build-obj-lightbox.md"`, then open
`.cache/object/lightbox/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
