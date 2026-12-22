# Object task: hood (for the card w1217730, planned in 206b-face-build)

Task: object
Object: hood
Card: w1217730
Model: glimmer-basalt-mix
Size: 0.5 0.45 0.54
Real: 0.5 0.45 0.54
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/206b-face-build-obj-hood.probe.json
Blind: q-\w+-qp\.js
What: a tall baggy hood seen from the side: a straight cylinder skirt hanging down over the whole head and neck, a round dome top, the rim at the bottom (+y is up, front toward +z), no face hole, no peak, no strings

**You make one object and nothing else**: `src/effects/pieces/objects/hood.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a tall baggy hood seen from the side: a straight cylinder skirt hanging down over the whole head and neck, a round dome top, the rim at the bottom (+y is up, front toward +z), no face hole, no peak, no strings In the card's scene: the blank hood the man pulls back off his head to reveal his face: the whole meaning rests on it hiding the face, then leaving it.

**What it must have** (the parts a child recognises it by):
- a straight cylinder skirt of deep teal cloth, 0.5u across and 0.38 * hu tall, hanging from the dome to the rim at the neck
- a round deep teal dome on top of the skirt, 0.12 * hu tall
- a thin dark band 0.02 * hu tall ringing the bottom rim, slightly wider than the skirt
- a blank front: the skirt is one unbroken surface, with no face opening and no peak

**Tell and details:** the tell is a tall blank teal hood hanging down over the head with a round dome and a dark rim band, no face hole: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the dark band is a touch wider than the skirt; the skirt is z-scaled 1.08 so it clears the face front-to-back.

**Size:** about 0.5u long (x), 0.45u tall (y), 0.54u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/206b-face-build-obj-hood.md"`, then open
`.cache/object/hood/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
