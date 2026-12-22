# Object task: face-ear (for the card w1217730, planned in 218b-face-build)

Task: object
Object: face-ear
Card: w1217730
Model: glimmer-basalt-mix
Size: 0.24 0.22 0.11
Real: 0.06 0.07 0.025
Show: 1.5
Budget: 1
Yaw: 0
Probe: plans/qwen/objects/218b-face-build-obj-face-ear.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!218)\d+b?-(?:plan-)?face
What: a brown ear shape seen from the front, front toward +z, taller than wide

**You make one object and nothing else**: `src/effects/pieces/objects/face-ear.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a brown ear shape seen from the front, front toward +z, taller than wide In the card's scene: one brown ear that sticks on the side of the ball.

**What it must have** (the parts a child recognises it by):
- a brown flattened sphere 0.24u wide, 0.22u tall, 0.11u deep
- the front is a smooth dome facing +z, 0.18u across
- the back is a flattened sphere side, 0.11u deep, flatter than the front dome

**Tell and details:** the tell is a brown rounded shape taller than wide, flat at the back: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the colour is brown #2b1c12 all over.

**Size:** about 0.24u long (x), 0.22u tall (y), 0.11u deep (z), within 25%. At most 1 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/218b-face-build-obj-face-ear.md"`, then open
`.cache/object/face-ear/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
