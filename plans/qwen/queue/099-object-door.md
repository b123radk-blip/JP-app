# Object task 099: door (library at real size, batch 1)

Task: object
Object: door
Card: w1523940
Model: basalt
Size: 0.477 1.06 0.053
Real: 0.9 2 0.1
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/door.probe.json
Opts: {"open":1}
What: a house door in its frame, front +z, hinges on the left (-x); opts.open 0..1 swings it open inward

**You make one object and nothing else**: `src/effects/pieces/objects/door.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a house door in its frame, front +z, hinges on the left (-x); opts.open 0..1 swings it open inward. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a wooden door slab with panels
- a frame around it (posts and a top)
- a round or lever handle on the right at hand height
- when open: a dark doorway behind

**Tell:** a door in a frame with a handle: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.9 x 2 x 0.1 m = 0.477u long (x), 1.06u tall (y), 0.053u deep (z), within 25%. At most 3 draw calls. Options: {"open":1} (check that state too: `--opts '{"open":1}'`; with no options it is the plain state).
**Check:** `node scripts/object-check.mjs door --card w1523940 --yaw 0 --budget 3 --size "0.477 1.06 0.053"`, then open
`.cache/object/door/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
