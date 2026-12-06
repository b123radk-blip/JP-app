# Object task 100: wall-clock (library at real size, batch 1)

Task: object
Object: wall-clock
Card: w1523940
Model: basalt
Size: 0.159 0.159 0.027
Real: 0.3 0.3 0.05
Show: 2.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/wall-clock.probe.json
What: a round wall clock, face toward +z; opts.h (0-12) and opts.m (0-60) set the hands

**You make one object and nothing else**: `src/effects/pieces/objects/wall-clock.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a round wall clock, face toward +z; opts.h (0-12) and opts.m (0-60) set the hands. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a round rim (a bold colour)
- a white face with 12 bold tick marks (12, 3, 6, 9 bigger)
- a short thick hour hand and a long minute hand from the centre
- a centre cap

**Tell:** a round face with numbers or ticks and two hands: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.3 x 0.3 x 0.05 m = 0.159u long (x), 0.159u tall (y), 0.027u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2.5 times bigger (`--show 2.5`); the numbers stay its real size. Options h and m only turn the hands (plain state: 10 past 10, the classic clock picture).
**Check:** `node scripts/object-check.mjs wall-clock --card w1523940 --yaw 0 --budget 3 --size "0.159 0.159 0.027" --show 2.5`, then open
`.cache/object/wall-clock/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
