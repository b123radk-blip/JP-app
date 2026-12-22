# Object task: broom (for the card w1386500, planned in 219b-snow-build)

Task: object
Object: broom
Card: w1386500
Model: glimmer-basalt-mix
Size: 0.159 0.4 0.048
Real: 0.3 1.3 0.09
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/219b-snow-build-obj-broom.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!219)\d+b?-(?:plan-)?snow
What: a straw broom seen from the side (+z), handle rising up (+y) and leaning 40 deg from vertical toward +x, bristles flat on the floor at the bottom. The layout box [0.159, 0.40, 0.048] is the grip zone the hand lands on (centre at the hand), not the whole broom; the built broom is `real` [0.3, 1.3, 0.09]

**You make one object and nothing else**: `src/effects/pieces/objects/broom.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a straw broom seen from the side (+z), handle rising up (+y) and leaning 40 deg from vertical toward +x, bristles flat on the floor at the bottom. The layout box [0.159, 0.40, 0.048] is the grip zone the hand lands on (centre at the hand), not the whole broom; the built broom is `real` [0.3, 1.3, 0.09] In the card's scene: what the old man sweeps the snow layer into the pile with.

**What it must have** (the parts a child recognises it by):
- a long thin wooden handle, brown, 0.018u radius, rising from the bristles at a lean of 40 deg from vertical toward +x
- a wide flat fan of straw bristles, yellow, 0.16u wide and 0.07u tall, wider than tall, flat on the floor, its bottom edge on the floor line
- a red binding band, 0.03u tall, where the handle meets the bristles
- 1 handle mesh named handle, its own y along its length, and 1 bristle head mesh named bristles

**Tell and details:** the tell is a wide flat fan of yellow straw bristles bound to a long thin wooden handle: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the straw lines fanning out in the bristles, seen from the side; the red band wrapped round the top of the bristles.

**Size:** about 0.159u long (x), 0.4u tall (y), 0.048u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/219b-snow-build-obj-broom.md"`, then open
`.cache/object/broom/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
