# Object task 126: house (library batch 3, big things, real size)

Task: object
Object: house
Card: w1523940
Model: basalt
Size: 4.24 3.445 4.24
Real: 8 6.5 8
Show: 0.25
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/house.probe.json
What: a small house seen from the front (+z): walls, door, windows, triangular roof

**You make one object and nothing else**: `src/effects/pieces/objects/house.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a small house seen from the front (+z): walls, door, windows, triangular roof. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- walls: a box, cream or pale yellow, 0.55 of the height tall
- a roof: a triangular prism (gable ends at the front and back) sticking out a little past the walls, dark red
- a front door: a brown rectangle with a small gold knob in the middle of the front wall, from the ground to 0.35 of the height
- two square windows (pale blue with a white cross frame) either side of the door, and a small chimney on the roof

**Card view (yaw 0, level):** a door and windows under a triangular roof. That must read from the card view; the identity question also turns it.

**Size:** real 8 x 6.5 x 8 m = 4.24u long (x), 3.445u tall (y), 4.24u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.25 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/126-object-house.md"`, then open
`.cache/object/house/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
