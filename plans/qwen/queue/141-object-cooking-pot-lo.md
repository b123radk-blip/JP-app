# Object task 141: cooking-pot-lo (thinking-low test: same brief as task 110, which ran on high)

Task: object
Object: cooking-pot-lo
Library: no
Wait: all
Card: w1523940
Model: basalt-low
Size: 0.17 0.095 0.127
Real: 0.32 0.18 0.24
Show: 2.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/cooking-pot.probe.json
What: a metal cooking pot with a lid, seen from the side, handles along x

**You make one object and nothing else**: `src/effects/pieces/objects/cooking-pot-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a metal cooking pot with a lid, seen from the side, handles along x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the pot: a short wide cylinder (lathe), 0.75 of the length across, 0.6 of the height tall, steel grey with a darker bottom band
- a lid: a shallow dome just wider than the pot, with a round black knob 0.15 of the length across on top
- two handles: dark loops (G.tube) sticking out 0.12 of the length on the left and the right, just under the rim

**Card view (yaw 0, level):** a short wide pot with a domed lid and a handle out each side. That must read from the card view; the identity question also turns it.

**Size:** real 0.32 x 0.18 x 0.24 m = 0.17u long (x), 0.095u tall (y), 0.127u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2.5 times bigger; the numbers stay its real size.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/141-object-cooking-pot-lo.md"`, then open
`.cache/object/cooking-pot-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
