# Object task: face-nose (for the card w1217730, planned in 218b-face-build)

Task: object
Object: face-nose
Card: w1217730
Model: glimmer-basalt-mix
Size: 0.16 0.14 0.11
Real: 0.04 0.035 0.03
Show: 2.5
Budget: 1
Yaw: 0
Probe: plans/qwen/objects/218b-face-build-obj-face-nose.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!218)\d+b?-(?:plan-)?face
What: a small brown bump, front toward +z, round from the front and shorter front to back

**You make one object and nothing else**: `src/effects/pieces/objects/face-nose.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a small brown bump, front toward +z, round from the front and shorter front to back In the card's scene: the brown nose bump that sticks on the middle of the ball.

**What it must have** (the parts a child recognises it by):
- one brown sphere 0.16u wide, 0.14u tall, 0.11u deep
- the front is a round smooth dome facing +z, 0.16u across
- the sphere is brown #3a2418 all over

**Tell and details:** the tell is one brown round bump with no parts: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the colour is brown #3a2418 all over.

**Size:** about 0.16u long (x), 0.14u tall (y), 0.11u deep (z), within 25%. At most 1 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/218b-face-build-obj-face-nose.md"`, then open
`.cache/object/face-nose/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
