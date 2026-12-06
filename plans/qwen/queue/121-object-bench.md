# Object task 121: bench (library batch 2, real size)

Task: object
Object: bench
Card: w1523940
Model: basalt
Size: 0.795 0.451 0.265
Real: 1.5 0.85 0.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/bench.probe.json
What: a park bench seen from the front (+z): seat and backrest of wooden slats on metal legs

**You make one object and nothing else**: `src/effects/pieces/objects/bench.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a park bench seen from the front (+z): seat and backrest of wooden slats on metal legs. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a seat: 3 brown wooden slats side by side at 0.5 of the height, the full length (P.row)
- a backrest: 2 slats above and behind the seat, leaning back a little, from 0.6 to 0.95 of the height
- two black metal side frames at the ends, each shaped like the side of the bench (leg, seat support, back support, armrest)

**Card view (yaw 0, level):** wooden slats for a seat and a back on two black side frames. That must read from the card view; the identity question also turns it.

**Size:** real 1.5 x 0.85 x 0.5 m = 0.795u long (x), 0.451u tall (y), 0.265u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/121-object-bench.md"`, then open
`.cache/object/bench/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
