# Object task 144: camera-lo (thinking-low test: same brief as task 117, which ran on high)

Task: object
Object: camera-lo
Library: no
Wait: all
Card: w1523940
Model: basalt-low
Size: 0.069 0.048 0.042
Real: 0.13 0.09 0.08
Show: 6
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/camera.probe.json
What: a camera seen from the front (+z): lens facing the viewer

**You make one object and nothing else**: `src/effects/pieces/objects/camera-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a camera seen from the front (+z): lens facing the viewer. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a black rounded box, wider than tall
- a big round lens: a short thick cylinder (0.55 of the height across) sticking out of the front middle, grey ring, dark blue glass centre with a white glint
- a small bump on top at the left (the viewfinder) and a red button on top at the right
- a silver band across the top 0.2 of the front

**Card view (yaw 0, level):** a black box with a big round lens in front. That must read from the card view; the identity question also turns it.

**Size:** real 0.13 x 0.09 x 0.08 m = 0.069u long (x), 0.048u tall (y), 0.042u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 6 times bigger; the numbers stay its real size.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/144-object-camera-lo.md"`, then open
`.cache/object/camera-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
