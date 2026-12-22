# Object task: soap (for the card w1382590, planned in 198b-soap-build)

Task: object
Object: soap
Card: w1382590
Model: basalt-mix
Size: 0.24 0.16 0.08
Real: 0.09 0.06 0.03
Show: 1.5
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/198b-soap-build-obj-soap.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!198), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!198|019-boushi|examples|<), plans/qwen/objects/(?!198), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!soap\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a rounded-rectangle bar of soap seen from the front, length along x, front toward +z: a flat pink slab with rounded corners and a paler oval band across the middle of its front

**You make one object and nothing else**: `src/effects/pieces/objects/soap.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a rounded-rectangle bar of soap seen from the front, length along x, front toward +z: a flat pink slab with rounded corners and a paler oval band across the middle of its front In the card's scene: the pink bar of soap the girl lathers and holds up.

**What it must have** (the parts a child recognises it by):
- a pink rounded-rectangle slab, about 1.5 times longer than tall, its four corners rounded
- a pale pink oval patch flat on the middle of the front (+z), a third of the slab's width
- a white highlight band along the top edge of the front, 0.1 of the slab's height

**Tell and details:** the tell is a flat pink rounded bar with a paler oval band across its front: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the rounded corners of the slab's outline; the oval band one shade paler than the slab.

**Size:** about 0.24u long (x), 0.16u tall (y), 0.08u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/198b-soap-build-obj-soap.md"`, then open
`.cache/object/soap/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
