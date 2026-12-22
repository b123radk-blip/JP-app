# Object task: school-gate (for the card w1404975, planned in 203b-early-build)

Task: object
Object: school-gate
Card: w1404975
Model: glimmer-basalt-mix
Size: 1.01 0.9 0.08
Real: 1.9 1.7 0.15
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/203b-early-build-obj-school-gate.probe.json
Blind: q-\w+-qp\.js
What: a school entrance gate seen from the front (+z): two dark blue square posts at the ends, a horizontal top rail joining them, a lower horizontal rail, and a small rectangular sign board on the top rail; the opening between the posts is clear

**You make one object and nothing else**: `src/effects/pieces/objects/school-gate.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a school entrance gate seen from the front (+z): two dark blue square posts at the ends, a horizontal top rail joining them, a lower horizontal rail, and a small rectangular sign board on the top rail; the opening between the posts is clear In the card's scene: the school gate the boy walks through alone, before the bell rings.

**What it must have** (the parts a child recognises it by):
- two square dark blue posts at the left and right ends, taller than the rails
- one horizontal top rail joining the tops of the two posts
- a horizontal box slab rail 0.9 of the width and 0.06 high joining the posts at 0.33 of the height
- a light box slab sign board 0.3 of the width and 0.18 of the height centred on the top rail, front facing +z
- a clear empty opening 0.7 wide and 0.8 high between the posts below the top rail

**Tell and details:** the tell is two tall posts joined by a top rail with a clear opening between them, seen from the front: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the posts have flat square box caps 0.06 thick on top; the sign board is a plain light slab with 3 thin dark box bars across its front.

**Size:** about 1.01u long (x), 0.9u tall (y), 0.08u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/203b-early-build-obj-school-gate.md"`, then open
`.cache/object/school-gate/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
