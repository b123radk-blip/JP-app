# Object task 103: umbrella (library at real size, batch 1)

Task: object
Object: umbrella
Card: w1523940
Model: basalt
Size: 0.53 0.477 0.53
Real: 1 0.9 1
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/umbrella.probe.json
Opts: {"closed":1}
What: an open umbrella standing upright, canopy up; opts.closed 0..1 furls it shut around the shaft

**You make one object and nothing else**: `src/effects/pieces/objects/umbrella.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** an open umbrella standing upright, canopy up; opts.closed 0..1 furls it shut around the shaft. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a canopy of 8 panels (alternating two colours) with points at the rim
- a thin central shaft
- a J hooked handle at the bottom
- a tip on top

**Tell:** the dome of the canopy over a hooked handle: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 1 x 0.9 x 1 m = 0.53u long (x), 0.477u tall (y), 0.53u deep (z), within 25%. At most 3 draw calls. Options: {"closed":1} (check that state too: `--opts '{"closed":1}'`; with no options it is the plain state).
**Check:** `node scripts/object-check.mjs umbrella --card w1523940 --yaw 0 --budget 3 --size "0.53 0.477 0.53"`, then open
`.cache/object/umbrella/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
