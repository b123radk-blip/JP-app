# Object task: snow-tray (for the card w1386500, planned in 207b-snow-build)

Task: object
Object: snow-tray
Card: w1386500
Model: glimmer-basalt-mix
Size: 0.201 0.027 0.148
Real: 0.38 0.05 0.28
Show: 2
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/207b-snow-build-obj-snow-tray.probe.json
Blind: q-\w+-qp\.js
What: a shallow rectangular wooden tray seen three-quarter from the front (+z): a flat bottom board with four low upright walls and no lid, its open top facing up (+y), length along x

**You make one object and nothing else**: `src/effects/pieces/objects/snow-tray.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a shallow rectangular wooden tray seen three-quarter from the front (+z): a flat bottom board with four low upright walls and no lid, its open top facing up (+y), length along x In the card's scene: the shallow tray she holds out flat with both hands, catching falling snow that heaps up in it — what 雪 is about.

**What it must have** (the parts a child recognises it by):
- a flat rectangular bottom board, light wood brown, about 0.9 of the width along x and 0.7 of the width along z
- four low upright walls about 0.9 of the whole height tall around the bottom, light wood brown, with no lid
- a darker wood rim band about 0.3 of the whole height tall along the top edge of each of the 4 walls
- an open top with no lid, the empty inside floor about 0.5 of the height below the rim showing

**Tell and details:** the tell is a shallow open tray: four low walls around a flat bottom, wide and thin, with nothing inside it: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the darker rim band runs along all four top edges.

**Size:** about 0.201u long (x), 0.027u tall (y), 0.148u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/207b-snow-build-obj-snow-tray.md"`, then open
`.cache/object/snow-tray/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
