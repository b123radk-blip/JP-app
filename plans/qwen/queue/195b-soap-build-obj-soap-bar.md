# Object task: soap-bar (for the card w1382590, planned in 195b-soap-build)

Task: object
Object: soap-bar
Card: w1382590
Model: glimmer-basalt-mix
Size: 0.058 0.019 0.037
Real: 0.11 0.035 0.07
Show: 7
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/195b-soap-build-obj-soap-bar.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!195), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!195|019-boushi|examples|<), plans/qwen/objects/(?!195), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!soap\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a rectangular bar of pink soap seen from above-front, length along x, top face up (+y) with three short ridges across it, rounded edges, front face toward +z

**You make one object and nothing else**: `src/effects/pieces/objects/soap-bar.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a rectangular bar of pink soap seen from above-front, length along x, top face up (+y) with three short ridges across it, rounded edges, front face toward +z In the card's scene: the bar she rubs between her hands.

**What it must have** (the parts a child recognises it by):
- a pink rectangular top face 0.11 m long along x and 0.07 m deep along z, wider than deep
- three short raised ridges across the top, running along z
- a slab front face along z, pale pink, 0.035 m tall (1/3 of the 0.11 m length)
- 4 rounded corners on the top face outline, radius 0.008 m

**Tell and details:** the tell is a flat pink rectangular top with three short ridges across it, wider than it is tall: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the ridges are raised bars, not painted lines, seen from above-front; the front face is plain pink: no label, no dark bars, no disc on it.

**Size:** about 0.058u long (x), 0.019u tall (y), 0.037u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/195b-soap-build-obj-soap-bar.md"`, then open
`.cache/object/soap-bar/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
