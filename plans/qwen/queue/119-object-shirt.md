# Object task 119: shirt (library batch 2, real size)

Task: object
Object: shirt
Card: w1523940
Model: basalt
Size: 0.265 0.371 0.027
Real: 0.5 0.7 0.05
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/shirt.probe.json
What: a T-shirt laid flat and standing upright, front (+z)

**You make one object and nothing else**: `src/effects/pieces/objects/shirt.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a T-shirt laid flat and standing upright, front (+z). It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a flat T shape (S.poly outline): a rectangle with two short sleeves sticking out at the top corners, angled down
- a round neck opening: a dark curved notch at the top middle
- one bold colour (blue or green) with a white stripe across the chest
- darker cuffs at the sleeve ends and at the bottom hem

**Card view (yaw 0, level):** a flat T shape with sleeves and a round neck. That must read from the card view; the identity question also turns it.

**Size:** real 0.5 x 0.7 x 0.05 m = 0.265u long (x), 0.371u tall (y), 0.027u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/119-object-shirt.md"`, then open
`.cache/object/shirt/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
