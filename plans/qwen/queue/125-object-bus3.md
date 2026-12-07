# Object task 125: bus3 (library batch 3, big things, real size)

Task: object
Object: bus3
Card: w1523940
Model: basalt
Size: 5.83 1.59 1.325
Real: 11 3 2.5
Show: 0.15
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/bus3.probe.json
What: a city bus seen from the side, front toward +x

**You make one object and nothing else**: `src/effects/pieces/objects/bus3.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Do not open bus.js or bus2.js (earlier, smaller tries).

**What it is:** a city bus seen from the side, front toward +x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a long box with rounded corners, one bright colour (red), a big front window that wraps round the +x end
- a row of 6 large pale-blue windows along the side, on BOTH sides (P.mirror)
- a door: a tall dark double door near the front on the +z side, with two vertical windows
- two big black wheels with grey hubs: one under the front third, one under the back third; a lit sign box over the front window

**Card view (yaw 0, level):** a long box on two wheels with big windows all along the side. That must read from the card view; the identity question also turns it.

**Size:** real 11 x 3 x 2.5 m = 5.83u long (x), 1.59u tall (y), 1.325u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.15 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/125-object-bus3.md"`, then open
`.cache/object/bus3/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
