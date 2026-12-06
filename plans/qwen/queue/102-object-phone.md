# Object task 102: phone (library at real size, batch 1)

Task: object
Object: phone
Card: w1523940
Model: basalt
Size: 0.037 0.08 0.005
Real: 0.07 0.15 0.01
Show: 5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/phone.probe.json
Opts: {"on":1}
What: a smartphone standing up, screen toward +z; opts.on 0..1 lights the screen (a call screen: a green button)

**You make one object and nothing else**: `src/effects/pieces/objects/phone.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a smartphone standing up, screen toward +z; opts.on 0..1 lights the screen (a call screen: a green button). It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a thin rounded rectangle, dark body
- a screen filling almost all of the front
- a small camera dot at the top
- on: bright screen with a big green call button

**Tell:** a thin dark slab with a glass screen: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.07 x 0.15 x 0.01 m = 0.037u long (x), 0.08u tall (y), 0.005u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 5 times bigger (`--show 5`); the numbers stay its real size. Options: {"on":1} (check that state too: `--opts '{"on":1}'`; with no options it is the plain state).
**Check:** `node scripts/object-check.mjs phone --card w1523940 --yaw 0 --budget 3 --size "0.037 0.08 0.005" --show 5`, then open
`.cache/object/phone/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
