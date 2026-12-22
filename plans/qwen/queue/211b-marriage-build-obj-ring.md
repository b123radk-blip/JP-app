# Object task: ring (for the card w1254790, planned in 211b-marriage-build)

Task: object
Object: ring
Card: w1254790
Model: glimmer-basalt-mix
Size: 0.011 0.011 0.002
Real: 0.021 0.021 0.004
Show: 36.5
Budget: 1
Yaw: 0
Probe: plans/qwen/objects/211b-marriage-build-obj-ring.probe.json
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!211)\d+b?-(?:plan-)?marriage
What: a plain gold wedding ring: a smooth circular band facing +z, its flat circular face toward the viewer, made from one torus

**You make one object and nothing else**: `src/effects/pieces/objects/ring.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a plain gold wedding ring: a smooth circular band facing +z, its flat circular face toward the viewer, made from one torus In the card's scene: a large gold wedding ring, one held by each person; the two link through each other at the payoff.

**What it must have** (the parts a child recognises it by):
- one smooth gold torus, outer diameter 0.021 m, band 0.004 m thick, facing +z
- a hole: a circular opening 0.8 of the outer diameter through the middle of the band, front to back, empty inside
- one band only, count 1: no gem, no engraving, no second band

**Tell and details:** the tell is one unbroken gold circle with a hollow centre, seen face-on: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the band's circular cross-section: shiny on the outside, plain inside the hollow centre.

**Size:** about 0.011u long (x), 0.011u tall (y), 0.002u deep (z), within 25%. At most 1 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/211b-marriage-build-obj-ring.md"`, then open
`.cache/object/ring/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
