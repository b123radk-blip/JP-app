# Object task 123: bicycle (library batch 3, big things, real size)

Task: object
Object: bicycle
Card: w1523940
Model: basalt
Size: 0.901 0.53 0.292
Real: 1.7 1 0.55
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/bicycle.probe.json
What: a bicycle seen from the side, front toward +x

**You make one object and nothing else**: `src/effects/pieces/objects/bicycle.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a bicycle seen from the side, front toward +x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- two big wheels: thin black rings (torus) with a grey hub and 8 thin spokes each, 0.65 of the height across, touching the ground
- a frame: thin coloured tubes (G.tube) in a diamond / triangle shape joining the two hubs, the seat and the handlebar post
- a black saddle on a short post above the back of the frame
- handlebars: a short bar sticking up at the front with two black grips curving back; pedals: a small crank with two pedals at the bottom middle

**Card view (yaw 0, level):** two big thin wheels joined by a triangle frame with a saddle and handlebars. That must read from the card view; the identity question also turns it.

**Size:** real 1.7 x 1 x 0.55 m = 0.901u long (x), 0.53u tall (y), 0.292u deep (z), within 25%. At most 3 draw calls, 8000 triangles.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/123-object-bicycle.md"`, then open
`.cache/object/bicycle/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
