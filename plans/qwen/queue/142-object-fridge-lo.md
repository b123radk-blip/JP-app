# Object task 142: fridge-lo (thinking-low test: same brief as task 111, which ran on high)

Task: object
Object: fridge-lo
Library: no
Wait: all
Card: w1523940
Model: basalt-low
Size: 0.318 0.901 0.345
Real: 0.6 1.7 0.65
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/fridge.probe.json
What: a tall fridge seen from the front (+z): two doors, top one shorter

**You make one object and nothing else**: `src/effects/pieces/objects/fridge-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a tall fridge seen from the front (+z): two doors, top one shorter. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a tall box with rounded vertical edges, white or pale mint
- a thin dark gap line across the front at 0.65 of the height, splitting it into a short top door and a tall bottom door
- two long vertical handles (dark grey bars 0.03 of the width wide) near the right edge: one on each door
- a dark grey plinth strip at the bottom, 0.04 of the height

**Card view (yaw 0, level):** a tall white box split into two doors, each with a long handle. That must read from the card view; the identity question also turns it.

**Size:** real 0.6 x 1.7 x 0.65 m = 0.318u long (x), 0.901u tall (y), 0.345u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/142-object-fridge-lo.md"`, then open
`.cache/object/fridge-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
