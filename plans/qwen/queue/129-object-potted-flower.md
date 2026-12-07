# Object task 129: potted-flower (library batch 3, big things, real size)

Task: object
Object: potted-flower
Card: w1523940
Model: basalt
Size: 0.106 0.239 0.106
Real: 0.2 0.45 0.2
Show: 1.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/potted-flower.probe.json
What: a flower growing in a flowerpot, seen from the side

**You make one object and nothing else**: `src/effects/pieces/objects/potted-flower.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a flower growing in a flowerpot, seen from the side. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a pot: a terracotta-orange tapered cup (lathe), wider at the top, with a rim band, 0.35 of the height tall
- dark brown soil filling the top of the pot
- a green stem rising from the soil to 0.85 of the height, with two leaf shapes (flattened ellipsoids) sticking out
- a flower head at the top facing +z: 6-8 bright pink petals around a yellow centre disc, 0.45 of the width across

**Card view (yaw 0, level):** a flower with petals on a stem coming out of a pot. That must read from the card view; the identity question also turns it.

**Size:** real 0.2 x 0.45 x 0.2 m = 0.106u long (x), 0.239u tall (y), 0.106u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is small, so the pictures and questions draw it 1.5 times bigger; the numbers stay its real size.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/129-object-potted-flower.md"`, then open
`.cache/object/potted-flower/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
