# Object task 104: bag (library at real size, batch 1)

Task: object
Object: bag
Card: w1523940
Model: basalt
Size: 0.212 0.159 0.08
Real: 0.4 0.3 0.15
Show: 2
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/bag.probe.json
What: a shoulder bag seen from the front (+z): body, flap and a strap rising over it

**You make one object and nothing else**: `src/effects/pieces/objects/bag.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a shoulder bag seen from the front (+z): body, flap and a strap rising over it. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a soft rectangular body (leather or canvas colour)
- a front flap with a buckle
- a long strap rising in an arch above it
- stitching or a pocket in another shade

**Tell:** a bag body with a flap and a strap: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.4 x 0.3 x 0.15 m = 0.212u long (x), 0.159u tall (y), 0.08u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2 times bigger (`--show 2`); the numbers stay its real size.
**Check:** `node scripts/object-check.mjs bag --card w1523940 --yaw 0 --budget 3 --size "0.212 0.159 0.08" --show 2`, then open
`.cache/object/bag/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
