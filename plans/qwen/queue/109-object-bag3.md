# Object task 109: bag3 (pilot: strap as numbers, look-alike choices that exclude each other)

Task: object
Object: bag3
Card: w1523940
Model: basalt
Size: 0.212 0.159 0.08
Real: 0.4 0.3 0.15
Show: 2
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/bag3.probe.json
What: a soft shoulder bag seen from the front (+z): a rounded body with a front flap and one long thin strap

**You make one object and nothing else**: `src/effects/pieces/objects/bag3.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Do not open `bag.js` or `bag2.js` (earlier tries); build from this brief.

**What it is:** a soft shoulder bag seen from the front (+z): a rounded body with a front flap and one long thin strap. It goes into the shared object library at its real size.

**What it must have** (each part as a shape: build exactly these numbers, in u):
- the body: a soft rounded slab (S.roundRect, corner radius 0.02u), 0.21u wide, 0.085u tall (y 0 to 0.085), 0.08u deep, tan leather colour, front bulging 0.006u
- a front flap: a darker rounded panel over the top half of the front (y 0.045 to 0.085), one small gold button 0.008u across in its middle; no other metal parts
- the strap: ONE flat band 0.0085u wide and 0.003u thick, attached at the two TOP corners of the body (x -0.1 and +0.1, y 0.085), rising in one smooth arch (G.tube or a bent slab) to its highest point y 0.155u in the middle; clear empty space between the body top and the strap (0.07u at the middle). Never a short thick handle, never attached at the back
- a stitching line along the flap edge in a lighter colour (a thin tube)

**Tell:** a soft rounded bag with a flap and a long thin shoulder strap: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.4 x 0.3 x 0.15 m = 0.212u long (x), 0.159u tall (y), 0.08u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2 times bigger (`--show 2`); the numbers stay its real size.
**Check:** `node scripts/object-check.mjs bag3 --card w1523940 --yaw 0 --budget 3 --size "0.212 0.159 0.08" --show 2`, then open
`.cache/object/bag3/views.png` and look at every view. After you finish, the watcher asks a model that sees only the
picture what it is, and a fresh model describes your five views in its own words; that description is compared with
this brief.
