# Object task: place-ring (for the card w1202150, planned in 205b-everyone-build)

Task: object
Object: place-ring
Card: w1202150
Model: glimmer-basalt-mix
Size: 0.34 0.03 0.34
Real: 0.64 0.06 0.64
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/205b-everyone-build-obj-place-ring.probe.json
Blind: q-\w+-qp\.js
What: a flat gold ring lying flat on the ground, round, front toward +z (a flat disc seen edge-on from the side, round from above)

**You make one object and nothing else**: `src/effects/pieces/objects/place-ring.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a flat gold ring lying flat on the ground, round, front toward +z (a flat disc seen edge-on from the side, round from above) In the card's scene: the gold ring marking the one empty front place in front of the group; gal2 fills it by standing in it.

**What it must have** (the parts a child recognises it by):
- an outer flat disc: a gold cylinder 0.34u across and 0.03u tall, its top flat and level
- a darker inner disc: a brown cylinder 0.23u across and 0.035u tall set in the middle, slightly above the gold, so the gold shows as a ring round it
- the ring is gold #ffd75e all the way round, bright against the ground
- a low flat slab: the whole object stays within 0.035u of the ground, so a person standing in it is not hidden by it

**Tell and details:** the tell is a gold ring round a plain brown disc, lying flat on the ground: a marked place for one person to stand in: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the inner disc is a warm brown mat colour, not gold.

**Size:** about 0.34u long (x), 0.03u tall (y), 0.34u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/205b-everyone-build-obj-place-ring.md"`, then open
`.cache/object/place-ring/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
