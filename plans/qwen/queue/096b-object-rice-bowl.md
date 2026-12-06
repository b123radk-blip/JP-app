# Object task 096b: rice-bowl (again: the watcher was restarted before it checked 096) (library at real size, batch 1)

Task: object
Object: rice-bowl
Card: w1523940
Model: basalt
Size: 0.117 0.037 0.069
Real: 0.22 0.07 0.13
Show: 3.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/rice-bowl.probe.json
What: a rice bowl heaped with white rice, a pair of chopsticks laid across the top, bowl centred, chopsticks along x

**You make one object and nothing else**: `src/effects/pieces/objects/rice-bowl.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a rice bowl heaped with white rice, a pair of chopsticks laid across the top, bowl centred, chopsticks along x. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a round bowl, wider than tall, coloured glaze outside
- a dome of white rice heaped above the rim (grains suggested by bumps)
- two thin chopsticks laid across the bowl, sticking out past it

**Tell:** the white heap of rice in a round bowl: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.22 x 0.07 x 0.13 m = 0.117u long (x), 0.037u tall (y), 0.069u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 3.5 times bigger (`--show 3.5`); the numbers stay its real size.
**Check:** `node scripts/object-check.mjs rice-bowl --card w1523940 --yaw 0 --budget 3 --size "0.117 0.037 0.069" --show 3.5`, then open
`.cache/object/rice-bowl/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
