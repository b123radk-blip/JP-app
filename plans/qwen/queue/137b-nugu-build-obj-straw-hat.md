# Object task: straw-hat (for the card w1416400, planned in 137b-nugu-build)

Task: object
Object: straw-hat
Card: w1416400
Model: basalt
Size: 0.38 0.15 0.38
Real: 0.36 0.14 0.36
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/straw-hat.probe.json
What: a wide straw sun hat seen from the side: a round crown rising from a wide flat round brim, the brim in the x-z plane, the crown up (+y)

**You make one object and nothing else**: `src/effects/pieces/objects/straw-hat.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a wide straw sun hat seen from the side: a round crown rising from a wide flat round brim, the brim in the x-z plane, the crown up (+y) In the card's scene: the straw sun hat the man takes off his head: the whole meaning rests on it leaving his head and coming back.

**What it must have** (the parts a child recognises it by):
- a flat disc of pale yellow straw: the brim, 0.38u across and 0.02u thick
- a cylinder of pale yellow straw as the crown, 0.2u across and 0.13u tall above the brim
- a ring of dark brown cloth 0.03u tall round the crown's base

**Tell and details:** the tell is the wide flat pale-yellow straw brim ringing a round crown: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the straw weave lines on the brim.

**Size:** about 0.38u long (x), 0.15u tall (y), 0.38u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/137b-nugu-build-obj-straw-hat.md"`, then open
`.cache/object/straw-hat/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
