# Object task 120: key (library batch 2, real size)

Task: object
Object: key
Card: w1523940
Model: basalt
Size: 0.013 0.034 0.002
Real: 0.025 0.065 0.004
Show: 12
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/key.probe.json
What: a metal door key standing upright, bow at the top, face toward +z

**You make one object and nothing else**: `src/effects/pieces/objects/key.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a metal door key standing upright, bow at the top, face toward +z. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the bow: a round ring at the top, 0.4 of the height across, with a hole in the middle (a torus or a ring slab)
- the shaft: a straight bar down from the bow, 0.12 of the width thick
- the teeth: 2-3 square notches sticking out to one side at the bottom of the shaft, clearly separate
- gold colour with a darker edge

**Card view (yaw 0, level):** a ring at the top of a bar with teeth at the bottom. That must read from the card view; the identity question also turns it.

**Size:** real 0.025 x 0.065 x 0.004 m = 0.013u long (x), 0.034u tall (y), 0.002u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 12 times bigger; the numbers stay its real size.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/120-object-key.md"`, then open
`.cache/object/key/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
