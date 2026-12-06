# Object task 116: envelope (library batch 2, real size)

Task: object
Object: envelope
Card: w1523940
Model: basalt
Size: 0.122 0.064 0.003
Real: 0.23 0.12 0.006
Show: 3.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/envelope.probe.json
What: a paper envelope standing upright, front (+z) showing its back flap

**You make one object and nothing else**: `src/effects/pieces/objects/envelope.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a paper envelope standing upright, front (+z) showing its back flap. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a thin flat white or cream slab, wider than tall
- the flap: two thin grey lines from the top corners meeting in a V at the middle (0.55 of the height down), on the +z face
- a red stamp: a small square in the top-right corner, 0.15 of the width, with a white border
- a red heart or round seal where the V lines meet

**Card view (yaw 0, level):** a flat rectangle with a V flap and a stamp. That must read from the card view; the identity question also turns it.

**Size:** real 0.23 x 0.12 x 0.006 m = 0.122u long (x), 0.064u tall (y), 0.003u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 3.5 times bigger; the numbers stay its real size.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/116-object-envelope.md"`, then open
`.cache/object/envelope/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
