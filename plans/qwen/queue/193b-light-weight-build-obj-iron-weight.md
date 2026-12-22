# Object task: iron-weight (for the card w1252560, planned in 193b-light-weight-build)

Task: object
Object: iron-weight
Card: w1252560
Model: glimmer-basalt-mix
Size: 0.16 0.2 0.16
Real: 0.3 0.38 0.3
Show: 2
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/193b-light-weight-build-obj-iron-weight.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!193), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!193|019-boushi|examples|<), plans/qwen/objects/(?!193), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: an iron kettlebell weight seen from the side, handle up (+y), flat round base on the ground, length along x

**You make one object and nothing else**: `src/effects/pieces/objects/iron-weight.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** an iron kettlebell weight seen from the side, handle up (+y), flat round base on the ground, length along x In the card's scene: the heavy thing she strains to lift.

**What it must have** (the parts a child recognises it by):
- a flat round black iron base disc sitting on the ground, 0.9 of the width wide and 0.15 of the height tall
- a round black iron bell body rising from the base, 0.7 of the width wide and 0.55 of the height tall
- two short black iron handle bars rising from the bell and joined at the top, leaving a gap under the handle

**Tell and details:** the tell is a black iron bell with a handle rising above a flat round base, like a kettlebell: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the handle bars are round black bars, not a flat plate; the base disc is flat and round, wider than the bell.

**Size:** about 0.16u long (x), 0.2u tall (y), 0.16u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/193b-light-weight-build-obj-iron-weight.md"`, then open
`.cache/object/iron-weight/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
