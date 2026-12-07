# Object task: photo1 (for the card w1298790, planned in 133b-toru-build)

Task: object
Object: photo1
Card: w1298790
Model: basalt
Size: 0.17 0.22 0.006
Real: 0.09 0.12 0.006
Show: 2
Budget: 3
Yaw: 8
Probe: plans/qwen/objects/photo1.probe.json
What: a printed snapshot standing upright, its front (+z) toward the learner: a white paper border all round and the picture printed inside it, seen from the front

**You make one object and nothing else**: `src/effects/pieces/objects/photo1.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a printed snapshot standing upright, its front (+z) toward the learner: a white paper border all round and the picture printed inside it, seen from the front In the card's scene: the printed snapshot the camera hands up after the flash, showing the shiba dog it just photographed: the result of 撮る.

**What it must have** (the parts a child recognises it by):
- a flat white paper card, portrait, its front face toward +z
- a pale green rectangle filling the middle of the card, leaving an even white border about one tenth of the card's width on all four sides
- an orange-brown shiba dog printed flat inside that green rectangle: a round head, two triangular ears on top of it, an oval body under the head, all one flat orange-brown shape
- a thin curled orange-brown tail shape leaving the body's right side
- no glossy sheen, no frame, no corner mounts: plain paper

**Tell and details:** the tell is a white paper border all round a printed picture of the shiba dog (a round head with two triangular ears, an oval body and a curled tail) on a pale green ground: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the white border is even on all four sides; the dog's two eyes are two dark dots on its head.

**Size:** about 0.17u long (x), 0.22u tall (y), 0.006u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/133b-toru-build-obj-photo1.md"`, then open
`.cache/object/photo1/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
