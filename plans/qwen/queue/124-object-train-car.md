# Object task 124: train-car (library batch 3, big things, real size)

Task: object
Object: train-car
Card: w1523940
Model: basalt
Size: 10.6 1.908 1.537
Real: 20 3.6 2.9
Show: 0.1
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/train-car.probe.json
What: one commuter train carriage seen from the side, length along x

**You make one object and nothing else**: `src/effects/pieces/objects/train-car.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** one commuter train carriage seen from the side, length along x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a long box with rounded roof edges, silver or white, with a coloured stripe (green or orange) along the whole side at window-bottom height
- a row of 10 or more pale-blue windows along the side (P.row), on BOTH sides
- 4 doors: tall darker rectangles with a small window each, evenly spaced, on BOTH sides
- wheels: 2 pairs of small black wheels (bogies) near each end under the body, and a pantograph (a thin diamond frame) on the roof

**Card view (yaw 0, level):** a long box with a row of windows, doors and small wheels underneath. That must read from the card view; the identity question also turns it.

**Size:** real 20 x 3.6 x 2.9 m = 10.6u long (x), 1.908u tall (y), 1.537u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.1 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/124-object-train-car.md"`, then open
`.cache/object/train-car/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
