# Object task: school-bag (for the card w1404975, planned in 203b-early-build)

Task: object
Object: school-bag
Card: w1404975
Model: glimmer-basalt-mix
Size: 0.18 0.22 0.07
Real: 0.34 0.42 0.14
Show: 2
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/203b-early-build-obj-school-bag.probe.json
Blind: q-\w+-qp\.js
What: a child's school satchel bag seen from the front (+z): a tall rectangular blue body, a darker flap across the top, and a small front pocket; length along x, front toward +z

**You make one object and nothing else**: `src/effects/pieces/objects/school-bag.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a child's school satchel bag seen from the front (+z): a tall rectangular blue body, a darker flap across the top, and a small front pocket; length along x, front toward +z In the card's scene: the school bag the boy carries in his left hand through the gate.

**What it must have** (the parts a child recognises it by):
- a tall rectangular blue box body 0.18 wide and 0.22 high, taller than it is wide
- a darker blue box flap 0.18 wide and 0.06 high across the top third of the front
- a smaller lighter box pocket 0.1 wide and 0.08 high centred on the lower front
- flat box sides 0.07 deep, with 0 wheels and 0 handles on top

**Tell and details:** the tell is a tall blue rectangular bag with a darker flap across its top: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the front pocket is centred on the lower front face.

**Size:** about 0.18u long (x), 0.22u tall (y), 0.07u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/203b-early-build-obj-school-bag.md"`, then open
`.cache/object/school-bag/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
