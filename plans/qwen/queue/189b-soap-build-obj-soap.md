# Object task: soap (for the card w1382590, planned in 189b-soap-build)

Task: object
Object: soap
Card: w1382590
Model: glimmer-basalt-mix
Size: 0.058 0.019 0.032
Real: 0.11 0.035 0.06
Show: 7
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/189b-soap-build-obj-soap.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!189), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!189|019-boushi|examples|<), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!soap\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log(?! --oneline)|show(?! --stat)|blame|reflog)
What: a wide low bar of soap seen from the front, length along x, front toward +z, a flat slightly domed top

**You make one object and nothing else**: `src/effects/pieces/objects/soap.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a wide low bar of soap seen from the front, length along x, front toward +z, a flat slightly domed top In the card's scene: the bar of soap she picks up and rubs with foam.

**What it must have** (the parts a child recognises it by):
- a wide low rounded rectangular bar, length along x, bright pink #f28aa8
- a flat top domed 0.004 m above the sides, wider along x than tall
- two thin white grooves across the top, running along z
- smooth rounded sides, corner radius 0.01 m, no handle, no hole

**Tell and details:** the tell is a wide low bright-pink bar with a flat domed top and two thin white grooves across the top: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the grooves cut across the top near the two ends, not in the middle; the ends are rounded, not sharp corners.

**Size:** about 0.058u long (x), 0.019u tall (y), 0.032u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/189b-soap-build-obj-soap.md"`, then open
`.cache/object/soap/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
