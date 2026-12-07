# Object task 146: tree-lo (thinking-low test: same brief as task 128, which ran on high)

Task: object
Object: tree-lo
Library: no
Wait: all
Card: w1523940
Model: basalt-low
Size: 2.65 3.18 2.65
Real: 5 6 5
Show: 0.3
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/tree.probe.json
What: a leafy tree in summer

**You make one object and nothing else**: `src/effects/pieces/objects/tree-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a leafy tree in summer. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a trunk: a brown tapering cylinder from the ground to 0.45 of the height, 0.1 of the width across, with two short branches at the top
- the crown: 4-6 overlapping green balls (spheres or lumpy icosahedra) of two greens, forming one big round top from 0.35 to 1.0 of the height, the full width
- a darker green underside so the crown looks round

**Card view (yaw 0, level):** a brown trunk under a big round green top. That must read from the card view; the identity question also turns it.

**Size:** real 5 x 6 x 5 m = 2.65u long (x), 3.18u tall (y), 2.65u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.3 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/146-object-tree-lo.md"`, then open
`.cache/object/tree-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
