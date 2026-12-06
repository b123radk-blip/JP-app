# Object task 113: bed (library batch 2, real size)

Task: object
Object: bed
Card: w1523940
Model: basalt
Size: 1.06 0.292 0.53
Real: 2 0.55 1
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/bed.probe.json
What: a single bed seen from the side, head of the bed at -x

**You make one object and nothing else**: `src/effects/pieces/objects/bed.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a single bed seen from the side, head of the bed at -x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a wooden frame: a low box base, 0.4 of the height tall, on short legs
- a tall wooden headboard at the -x end, the full height, rounded top
- a white pillow: a soft rounded slab lying on top at the headboard end, 0.2 of the length long
- a blue blanket: a slab covering the top from just after the pillow to the foot end, hanging 0.15 of the height down the side

**Card view (yaw 0, level):** a low long frame with a headboard, a white pillow and a blanket. That must read from the card view; the identity question also turns it.

**Size:** real 2 x 0.55 x 1 m = 1.06u long (x), 0.292u tall (y), 0.53u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/113-object-bed.md"`, then open
`.cache/object/bed/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
