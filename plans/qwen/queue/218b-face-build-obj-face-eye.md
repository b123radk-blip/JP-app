# Object task: face-eye (for the card w1217730, planned in 218b-face-build)

Task: object
Object: face-eye
Card: w1217730
Model: glimmer-basalt-mix
Size: 0.17 0.17 0.09
Real: 0.03 0.025 0.01
Show: 2.5
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/218b-face-build-obj-face-eye.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!218)\d+b?-(?:plan-)?face
What: a round white eye seen from the front, flat side toward +z, a dark pupil in the middle of its front

**You make one object and nothing else**: `src/effects/pieces/objects/face-eye.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a round white eye seen from the front, flat side toward +z, a dark pupil in the middle of its front In the card's scene: one eye that flies in and sticks on the front of the ball.

**What it must have** (the parts a child recognises it by):
- a white flattened sphere, 0.17u wide and tall, 0.09u deep
- a dark round pupil sphere on the front, centred, sticking out 0.045u past the white front
- the white front is a round dome facing +z, 0.17u across

**Tell and details:** the tell is a dark round pupil in the middle of a white round front: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the pupil is dark #1a1a22 and round from the front.

**Size:** about 0.17u long (x), 0.17u tall (y), 0.09u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/218b-face-build-obj-face-eye.md"`, then open
`.cache/object/face-eye/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
