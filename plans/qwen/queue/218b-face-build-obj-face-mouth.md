# Object task: face-mouth (for the card w1217730, planned in 218b-face-build)

Task: object
Object: face-mouth
Card: w1217730
Model: glimmer-basalt-mix
Size: 0.32 0.16 0.1
Real: 0.09 0.04 0.01
Budget: 1
Yaw: 0
Probe: plans/qwen/objects/218b-face-build-obj-face-mouth.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!218)\d+b?-(?:plan-)?face
What: a red smiling arc, lying in a vertical plane facing +z, open at the top

**You make one object and nothing else**: `src/effects/pieces/objects/face-mouth.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a red smiling arc, lying in a vertical plane facing +z, open at the top In the card's scene: the red smiling arc that sticks under the nose.

**What it must have** (the parts a child recognises it by):
- a red torus arc, 0.32u wide and 0.16u tall, tube 0.05u
- the arc curves down at both ends, its ends rising 0.16u above the arc lowest point, and is open at the top
- the arc is a torus ring lying in one vertical plane facing +z

**Tell and details:** the tell is a red arc curving down at both ends like a smile: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the tube is red #b02020 all the way round.

**Size:** about 0.32u long (x), 0.16u tall (y), 0.1u deep (z), within 25%. At most 1 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/218b-face-build-obj-face-mouth.md"`, then open
`.cache/object/face-mouth/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
