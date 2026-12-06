# Object task 112: desk (library batch 2, real size)

Task: object
Object: desk
Card: w1523940
Model: basalt
Size: 0.583 0.382 0.318
Real: 1.1 0.72 0.6
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/desk.probe.json
What: a wooden desk seen from the front (+z), seen three-quarter in scenes

**You make one object and nothing else**: `src/effects/pieces/objects/desk.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a wooden desk seen from the front (+z), seen three-quarter in scenes. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the top: a flat wooden slab 0.05 of the height thick, the full length
- four square legs at the corners, lighter or the same wood
- a drawer block under the right half of the top, 0.3 of the height tall, with ONE small round brass knob on its front
- the space under the left half is open (you see through to the back legs)

**Card view (yaw 0, level):** a flat top on legs with a drawer under one side. That must read from the card view; the identity question also turns it.

**Size:** real 1.1 x 0.72 x 0.6 m = 0.583u long (x), 0.382u tall (y), 0.318u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/112-object-desk.md"`, then open
`.cache/object/desk/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
