# Object task 156: post-box-lo (thinking A/B test: the same brief on low thinking; its twin post-box-hi runs on the other setting)

Task: object
Object: post-box-lo
Library: no
Card: w1523940
Model: basalt-low
Size: 0.212 0.689 0.212
Real: 0.4 1.3 0.4
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/post-box.probe.json
Blind: post-box-hi
What: a round red Japanese street post box standing on the pavement, the slot side facing +z

**You make one object and nothing else**: `src/effects/pieces/objects/post-box-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. This is a test: build it from this brief alone. Do not open
any other `post-box` file or its pictures.

**What it is:** a round red Japanese street post box standing on the pavement, the slot side facing +z.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a red #d22a2a cylinder 0.9 of the length across, from the base to 0.85 of the height
- the cap: a red dome (hemisphere) on top of the body, a little wider than it (1.0 of the length across), with a thin dark red #8a1818 ring where the dome meets the body
- the slot: a black #151515 box 0.5 of the length wide and 0.04 of the height tall on the front (+z) of the body at 0.72 of the height, under a small red slab ledge
- the base: a dark grey #3a3a3a disc 0.95 of the length across and 0.05 of the height thick under the body

**Card view (yaw 0, level):** a tall red cylinder with a rounded top and a black slot on its front. That must read from the card view; the identity question also turns it.

**Size:** real 0.4 x 1.3 x 0.4 m = 0.212u long (x), 0.689u tall (y), 0.212u deep (z), within 25%. At most 3 draw calls, 8000 triangles.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/156-object-post-box-lo.md"`, then open
`.cache/object/post-box-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
