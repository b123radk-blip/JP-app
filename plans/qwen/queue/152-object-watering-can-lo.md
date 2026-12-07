# Object task 152: watering-can-lo (thinking A/B test: the same brief on low thinking; its twin watering-can-hi runs on the other setting)

Task: object
Object: watering-can-lo
Library: no
Card: w1523940
Model: basalt-low
Size: 0.239 0.159 0.095
Real: 0.45 0.3 0.18
Show: 1.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/watering-can.probe.json
Blind: watering-can-hi
What: a garden watering can seen from the side, spout toward +x

**You make one object and nothing else**: `src/effects/pieces/objects/watering-can-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. This is a test: build it from this brief alone. Do not open
any other `watering-can` file or its pictures.

**What it is:** a garden watering can seen from the side, spout toward +x.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the tank: a green #3c9a4a cylinder lying on its round end, standing upright, 0.55 of the length across and 0.8 of the height tall, at the back (-x) half
- the spout: a thin green rod (tube) 0.04 of the length thick, rising from the tank's lower front at 40 degrees up toward +x, reaching 0.95 of the height
- the rose: a grey #9a9a9a disc 0.12 of the length across on the spout's tip, facing up-forward
- the handle: a green arch (half ring) over the tank's top, from its front edge to its back edge, 0.2 of the height above the tank

**Card view (yaw 0, level):** a green tank with a long thin spout rising to the front and an arch handle on top. That must read from the card view; the identity question also turns it.

**Size:** real 0.45 x 0.3 x 0.18 m = 0.239u long (x), 0.159u tall (y), 0.095u deep (z), within 25%. At most 3 draw calls, 8000 triangles.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/152-object-watering-can-lo.md"`, then open
`.cache/object/watering-can-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
