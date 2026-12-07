# Object task: polish-cloth (for the card w1523940, planned in 130b-migaku-build)

Task: object
Object: polish-cloth
Card: w1523940
Model: basalt
Size: 0.069 0.026 0.069
Real: 0.13 0.05 0.13
Show: 6
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/polish-cloth.probe.json
What: a soft cleaning cloth folded into a round pad, seen from the side: wider than tall, its loose corners drooping over the pad's edges, length along x, front toward +z

**You make one object and nothing else**: `src/effects/pieces/objects/polish-cloth.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a soft cleaning cloth folded into a round pad, seen from the side: wider than tall, its loose corners drooping over the pad's edges, length along x, front toward +z In the card's scene: what she rubs the shoe with.

**What it must have** (the parts a child recognises it by):
- a soft rounded pad of cloth, wider than tall, light yellow #f0d878
- four loose cloth corners drooping down over the pad's four sides
- one fold crease line running across the top of the pad
- the pad's underside a shade darker than its top

**Tell and details:** the tell is soft cloth corners hanging over a folded pad - it must never read as a box, a ball or a sponge: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the cloth's soft wrinkles on the pad's top.

**Size:** about 0.069u long (x), 0.026u tall (y), 0.069u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/130b-migaku-build-obj-polish-cloth.md"`, then open
`.cache/object/polish-cloth/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
