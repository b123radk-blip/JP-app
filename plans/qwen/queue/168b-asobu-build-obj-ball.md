# Object task: ball (for the card w1542160, planned in 168b-asobu-build)

Task: object
Object: ball
Card: w1542160
Model: basalt-mix
Size: 0.285 0.285 0.285
Real: 0.36 0.36 0.36
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/ball.probe.json
What: a round playground ball, seen from any side: a white sphere with one red band round its middle and a small dark valve on top; its length, height and depth are equal, it has no front

**You make one object and nothing else**: `src/effects/pieces/objects/ball.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a round playground ball, seen from any side: a white sphere with one red band round its middle and a small dark valve on top; its length, height and depth are equal, it has no front In the card's scene: the thing the two children throw to each other: the play itself.

**What it must have** (the parts a child recognises it by):
- a white (#f2f2f2) sphere of diameter 0.285 u, its centre 0.1425 u above its origin so it rests on the origin
- a red (#e0402c) cylinder of diameter 0.285 u and height 0.075 u, its axis vertical, centred on the sphere's centre: a band round the sphere's widest part
- a dark grey (#4a4a4a) disc 0.045 u across and 0.005 u thick lying flat on the very top of the sphere (the pump valve)
- the sphere width, height and depth are the same, 0.285 u each: round, not an egg

**Tell and details:** the tell is a perfectly round white sphere with a red band around its middle: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the seam where the red band meets the white surface.

**Size:** about 0.285u long (x), 0.285u tall (y), 0.285u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/168b-asobu-build-obj-ball.md"`, then open
`.cache/object/ball/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
