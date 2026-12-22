# Object task: panel-door (for the card w1266970, planned in 215b-door-build)

Task: object
Object: panel-door
Card: w1266970
Model: glimmer-basalt-mix
Size: 0.54 1.02 0.05
Real: 1.02 1.92 0.094
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/215b-door-build-obj-panel-door.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!215)\d+b?-(?:plan-)?door
What: a single flat panel door leaf seen from the front (+z), origin at the bottom of its left hinge edge, leaf extending +x, height +y

**You make one object and nothing else**: `src/effects/pieces/objects/panel-door.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a single flat panel door leaf seen from the front (+z), origin at the bottom of its left hinge edge, leaf extending +x, height +y In the card's scene: the panel door the shiba pushes open and goes through (hinged on its left edge).

**What it must have** (the parts a child recognises it by):
- one warm-brown slab 0.54u wide, 1.02u tall, 0.05u thick, front face toward +z
- a slab, raised on the front face: 4 of them, two columns of two, each 0.2u wide and 0.4u tall
- 1 round gold sphere knob 0.03u across, at 0.55u height near the free (right) edge
- 3 dark cylinders on the left edge, one at each of 0.16u, 0.51u and 0.86u height

**Tell and details:** the tell is a tall flat leaf with a gold knob near the free edge and raised panels on its front face: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the gold knob sits on a short stem on the front face; the hinge barrels stand on the left edge only.

**Size:** about 0.54u long (x), 1.02u tall (y), 0.05u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/215b-door-build-obj-panel-door.md"`, then open
`.cache/object/panel-door/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
