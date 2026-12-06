# Object task 097: kettle (library at real size, batch 1)

Task: object
Object: kettle
Card: w1523940
Model: basalt
Size: 0.117 0.117 0.085
Real: 0.22 0.22 0.16
Show: 3.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/kettle.probe.json
Opts: {"steam":1}
What: a stovetop kettle seen from the side, spout toward +x

**You make one object and nothing else**: `src/effects/pieces/objects/kettle.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a stovetop kettle seen from the side, spout toward +x. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a round squat body (metal, light reflections)
- a long spout rising out of the front at an angle
- an arched handle over the top
- a lid with a knob

**Tell:** the spout and the arched handle on top: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.22 x 0.22 x 0.16 m = 0.117u long (x), 0.117u tall (y), 0.085u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 3.5 times bigger (`--show 3.5`); the numbers stay its real size. Options: {"steam":1} (check that state too: `--opts '{"steam":1}'`; with no options it is the plain state).
**Check:** `node scripts/object-check.mjs kettle --card w1523940 --yaw 0 --budget 3 --size "0.117 0.117 0.085" --show 3.5`, then open
`.cache/object/kettle/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
