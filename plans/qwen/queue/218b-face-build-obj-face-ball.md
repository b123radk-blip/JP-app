# Object task: face-ball (for the card w1217730, planned in 218b-face-build)

Task: object
Object: face-ball
Card: w1217730
Model: glimmer-basalt-mix
Size: 0.7 0.7 0.7
Real: 0.22 0.22 0.22
Budget: 1
Yaw: 0
Probe: plans/qwen/objects/218b-face-build-obj-face-ball.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!218)\d+b?-(?:plan-)?face
What: a plain round yellow ball, front toward +z, no marks on it

**You make one object and nothing else**: `src/effects/pieces/objects/face-ball.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a plain round yellow ball, front toward +z, no marks on it In the card's scene: the plain yellow round head the features stick onto.

**What it must have** (the parts a child recognises it by):
- a sphere 0.7u wide, tall and deep
- the whole outside surface one flat yellow #ffcf3d
- 0 marks on it: no eyes, nose, mouth or ears

**Tell and details:** the tell is one unbroken round yellow outline: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the surface is smooth, with no bumps.

**Size:** about 0.7u long (x), 0.7u tall (y), 0.7u deep (z), within 25%. At most 1 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/218b-face-build-obj-face-ball.md"`, then open
`.cache/object/face-ball/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
