# Object task 107: bag2 (redo of bag: its brief was read literally)

Task: object
Object: bag2
Card: w1523940
Model: basalt
Size: 0.212 0.159 0.08
Real: 0.4 0.3 0.15
Show: 2
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/bag2.probe.json
What: a soft shoulder bag seen from the front (+z): a rounded body with a front flap and one long thin strap

**You make one object and nothing else**: `src/effects/pieces/objects/bag2.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Do not open `bag.js` (an earlier try); build from this brief.

**What it is:** a soft shoulder bag seen from the front (+z): a rounded body with a front flap and one long thin strap. It goes into the shared object library at its real size.

**What it must have** (each part as a shape: build exactly these shapes):
- the body: a soft rounded rectangle (slab with big rounded corners, bulging a little at the front), tan or brown leather colour
- a front flap: a slightly darker rounded panel covering the top half of the front, with one small gold buckle or button in its middle (no other metal parts)
- ONE long thin strap (a flat band about 0.04 of the bag width wide) leaving the top corners and rising in a long arch to twice the bag height above it (a shoulder strap, never a short thick handle)
- a little stitching line along the flap edge in a lighter colour

**Tell:** a soft rounded bag with a flap and a long thin shoulder strap: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.4 x 0.3 x 0.15 m = 0.212u long (x), 0.159u tall (y), 0.08u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2 times bigger (`--show 2`); the numbers stay its real size.
**Check:** `node scripts/object-check.mjs bag2 --card w1523940 --yaw 0 --budget 3 --size "0.212 0.159 0.08" --show 2`, then open
`.cache/object/bag2/views.png` and look at every view. After you finish, the watcher asks a model that sees only the
picture what it is, and a fresh model describes your five views in its own words; that description is compared with
this brief.
