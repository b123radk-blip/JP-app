# Object task 158: desk-fan-lo (thinking A/B test: the same brief on low thinking; its twin desk-fan-hi runs on the other setting)

Task: object
Object: desk-fan-lo
Library: no
Card: w1523940
Model: basalt-low
Size: 0.185 0.239 0.133
Real: 0.35 0.45 0.25
Show: 1.5
Budget: 4
Yaw: 0
Probe: plans/qwen/objects/desk-fan.probe.json
Blind: desk-fan-hi
What: an electric desk fan standing on a table, its blades facing the viewer (+z)

**You make one object and nothing else**: `src/effects/pieces/objects/desk-fan-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. This is a test: build it from this brief alone. Do not open
any other `desk-fan` file or its pictures.

**What it is:** an electric desk fan standing on a table, its blades facing the viewer (+z).

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the base: a white #f2f2f2 flat disc 0.7 of the length across and 0.06 of the height thick
- the stand: a white rod (cylinder) 0.06 of the length thick from the base's middle up to 0.55 of the height
- the cage: a grey #8c8c8c ring (torus) 1.0 of the length across, facing +z, centred at 0.7 of the height, with 6 thin grey rods across it like the spokes of a wheel on its front
- the blades: three light blue #7fb8e0 flat blades (slab ellipses) inside the cage, 120 degrees apart, around a white disc hub at the cage's middle; a white box motor behind the hub (toward -z)

**Card view (yaw 0, level):** a round grey cage on a thin stand with three blue blades inside it. That must read from the card view; the identity question also turns it.

**Size:** real 0.35 x 0.45 x 0.25 m = 0.185u long (x), 0.239u tall (y), 0.133u deep (z), within 25%. At most 4 draw calls, 8000 triangles.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/158-object-desk-fan-lo.md"`, then open
`.cache/object/desk-fan-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
