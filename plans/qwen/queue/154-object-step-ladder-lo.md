# Object task 154: step-ladder-lo (thinking A/B test: the same brief on low thinking; its twin step-ladder-hi runs on the other setting)

Task: object
Object: step-ladder-lo
Library: no
Card: w1523940
Model: basalt-low
Size: 0.265 0.636 0.371
Real: 0.5 1.2 0.7
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/step-ladder.probe.json
Blind: step-ladder-hi
What: an open folding step ladder standing on the floor, seen from the side: two legs spread like an upside-down V, the steps facing +z

**You make one object and nothing else**: `src/effects/pieces/objects/step-ladder-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. This is a test: build it from this brief alone. Do not open
any other `step-ladder` file or its pictures.

**What it is:** an open folding step ladder standing on the floor, seen from the side: two legs spread like an upside-down V, the steps facing +z.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- two rails at the front: two grey #b8bcc2 rods (boxes 0.04 x 0.04 of the height thick) 0.5 of the length apart in x, leaning back 15 degrees, from the floor to the top
- two rails at the back: the same grey rods leaning forward 15 degrees, meeting the front rails at the top: from the side the legs make an upside-down V
- four steps: orange #e08a2a flat boards (slabs) between the two front rails, evenly spaced from 0.2 to 0.8 of the height, each 0.18 of the depth deep
- the top cap: an orange box across the top where the rails meet, 0.6 of the length wide

**Card view (yaw 0, level):** an upside-down V of grey legs with orange steps between the front legs. That must read from the card view; the identity question also turns it.

**Size:** real 0.5 x 1.2 x 0.7 m = 0.265u long (x), 0.636u tall (y), 0.371u deep (z), within 25%. At most 2 draw calls, 8000 triangles.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/154-object-step-ladder-lo.md"`, then open
`.cache/object/step-ladder-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
