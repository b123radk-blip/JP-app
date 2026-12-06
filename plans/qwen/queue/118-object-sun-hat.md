# Object task 118: sun-hat (library batch 2, real size)

Task: object
Object: sun-hat
Card: w1523940
Model: basalt
Size: 0.191 0.069 0.191
Real: 0.36 0.13 0.36
Show: 2
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/sun-hat.probe.json
What: a straw sun hat, seen from the side, crown up

**You make one object and nothing else**: `src/effects/pieces/objects/sun-hat.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a straw sun hat, seen from the side, crown up. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a crown: a rounded dome (lathe) 0.45 of the width across, straw yellow
- a wide flat brim: a disc around the bottom of the crown, the full width, slightly drooping at the edge, straw yellow
- a red ribbon band around the bottom of the crown, 0.2 of the crown height, with a small bow at the side

**Card view (yaw 0, level):** a rounded crown on a wide brim with a ribbon. That must read from the card view; the identity question also turns it.

**Size:** real 0.36 x 0.13 x 0.36 m = 0.191u long (x), 0.069u tall (y), 0.191u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2 times bigger; the numbers stay its real size.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/118-object-sun-hat.md"`, then open
`.cache/object/sun-hat/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
