# Object task: snow-ring (for the card w1386500, planned in 214b-snow-build)

Task: object
Object: snow-ring
Card: w1386500
Model: glimmer-basalt-mix
Size: 0.88 0.88 0.06
Real: 1.66 1.66 0.11
Budget: 1
Yaw: 0
Probe: plans/qwen/objects/214b-snow-build-obj-snow-ring.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!214)\d+b?-(?:plan-)?snow
What: a flat ring of twelve white balls evenly spaced on a circle, seen from the front, length along x and height along y, with a clear gap in the middle

**You make one object and nothing else**: `src/effects/pieces/objects/snow-ring.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a flat ring of twelve white balls evenly spaced on a circle, seen from the front, length along x and height along y, with a clear gap in the middle In the card's scene: the ring of white snowballs flung off the shiba when it shakes (three sizes: small, mid, large).

**What it must have** (the parts a child recognises it by):
- twelve white balls, each 0.03 of the ring diameter, spaced evenly round a circle
- a ring-shaped empty gap in the middle, 0.6 of the diameter across
- a flat ring plane: all twelve balls on one plane, 0.03 thick in depth

**Tell and details:** the tell is a circle of white balls with an empty gap in the middle: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): each ball is round and plain white, with no pattern or face.

**Size:** about 0.88u long (x), 0.88u tall (y), 0.06u deep (z), within 25%. At most 1 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/214b-snow-build-obj-snow-ring.md"`, then open
`.cache/object/snow-ring/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
