# Object task: gold-ring (for the card w1254790, planned in 204b-marriage-build)

Task: object
Object: gold-ring
Card: w1254790
Model: glimmer-basalt-mix
Size: 0.01 0.01 0.004
Real: 0.019 0.019 0.008
Show: 40
Budget: 1
Yaw: 0
Probe: plans/qwen/objects/204b-marriage-build-obj-gold-ring.probe.json
Blind: q-\w+-qp\.js
What: a plain gold ring: one thin gold circle band standing upright, its round face toward +z, the circle centred on the origin

**You make one object and nothing else**: `src/effects/pieces/objects/gold-ring.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a plain gold ring: one thin gold circle band standing upright, its round face toward +z, the circle centred on the origin In the card's scene: the ring each wears on a raised hand (two instances: hisRing and herRing).

**What it must have** (the parts a child recognises it by):
- one gold torus band forming a round circle, outer diameter 0.01u at scale 1, band thickness 0.004u at scale 1
- the band flat in the x-y plane, its round face toward +z, depth 0.004u at scale 1
- a plain polished gold colour 0xd4af37 all round the band, with 0 gems and 0 decorations

**Tell and details:** the tell is a plain gold circle band standing upright, seen as a round gold circle from the front: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the band has even thickness all round the circle.

**Size:** about 0.01u long (x), 0.01u tall (y), 0.004u deep (z), within 25%. At most 1 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/204b-marriage-build-obj-gold-ring.md"`, then open
`.cache/object/gold-ring/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
