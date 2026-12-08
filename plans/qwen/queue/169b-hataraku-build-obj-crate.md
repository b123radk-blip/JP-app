# Object task: crate (for the card w1451150, planned in 169b-hataraku-build)

Task: object
Object: crate
Card: w1451150
Model: basalt-mix
Size: 0.29 0.24 0.24
Real: 0.55 0.45 0.45
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/crate.probe.json
What: a square wooden packing crate seen from the front: its length along x, its front toward +z, its bottom on the object's origin; a lid of three boards on top, corner posts, and two diagonal braces crossing on the front face

**You make one object and nothing else**: `src/effects/pieces/objects/crate.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a square wooden packing crate seen from the front: its length along x, its front toward +z, its bottom on the object's origin; a lid of three boards on top, corner posts, and two diagonal braces crossing on the front face In the card's scene: the wooden box he is nailing shut: the work itself, the thing his labour is on.

**What it must have** (the parts a child recognises it by):
- the body: a box 0.29 u long (x), 0.20 u high (y) and 0.24 u deep (z), wood #b07a44, its bottom on the object's origin (y 0)
- the lid: a box 0.31 u long, 0.04 u high and 0.26 u deep of lighter wood #c89a5c, its bottom at y 0.20, so it overhangs the body by 0.01 u on every side
- four corner posts: boxes 0.03 u by 0.03 u in section and 0.20 u high, dark wood #8a5a30, standing at the four corners of the body from y 0 to y 0.20
- two braces on the front face (+z): thin bars 0.025 u wide and 0.012 u thick, one from the body's lower left corner to its upper right corner and one from its lower right to its upper left, light wood #c89a5c
- the whole crate is 0.29 u long, 0.24 u high (the lid's top at y 0.24) and 0.26 u deep at the lid

**Tell and details:** the tell is a square wooden box with a flat lid on top and upright posts at its four corners: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the gaps between the boards of the lid; the saw marks along the lid's edges.

**Size:** about 0.29u long (x), 0.24u tall (y), 0.24u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/169b-hataraku-build-obj-crate.md"`, then open
`.cache/object/crate/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
