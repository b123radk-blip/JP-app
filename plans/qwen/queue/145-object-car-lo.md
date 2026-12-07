# Object task 145: car-lo (thinking-low test: same brief as task 122, which ran on high)

Task: object
Object: car-lo
Library: no
Wait: all
Card: w1523940
Model: basalt-low
Size: 2.226 0.795 0.954
Real: 4.2 1.5 1.8
Show: 0.45
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/car.probe.json
What: a small family car seen from the side, front toward +x

**You make one object and nothing else**: `src/effects/pieces/objects/car-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a small family car seen from the side, front toward +x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a rounded slab outline (S.poly / S.roundRect): low long lower body, a shorter cabin on top set a little back, one bright colour (red or blue)
- windows: two pale-blue side windows in the cabin with a body-coloured pillar between them, on BOTH sides (P.mirror)
- two big black wheels with grey hubs (P.wheel), 0.42 of the height across, one under the front, one under the back, half hidden by the body
- a yellow headlight at the front end and a red light at the back end; a grey bumper strip at each end

**Card view (yaw 0, level):** a low body with a window cabin on top and two big wheels. That must read from the card view; the identity question also turns it.

**Size:** real 4.2 x 1.5 x 1.8 m = 2.226u long (x), 0.795u tall (y), 0.954u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.45 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/145-object-car-lo.md"`, then open
`.cache/object/car-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
