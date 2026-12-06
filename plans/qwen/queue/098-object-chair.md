# Object task 098: chair (library at real size, batch 1)

Task: object
Object: chair
Card: w1523940
Model: basalt
Size: 0.239 0.451 0.239
Real: 0.45 0.85 0.45
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/chair.probe.json
What: a wooden chair seen three-quarter, seat at 0.45 m, backrest toward -z

**You make one object and nothing else**: `src/effects/pieces/objects/chair.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a wooden chair seen three-quarter, seat at 0.45 m, backrest toward -z. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- four legs
- a flat seat at knee height
- a backrest with two or three slats
- a cushion in another colour

**Tell:** a seat on four legs with a backrest: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.45 x 0.85 x 0.45 m = 0.239u long (x), 0.451u tall (y), 0.239u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-check.mjs chair --card w1523940 --yaw 0 --budget 3 --size "0.239 0.451 0.239"`, then open
`.cache/object/chair/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
