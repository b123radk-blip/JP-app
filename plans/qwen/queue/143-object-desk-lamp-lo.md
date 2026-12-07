# Object task 143: desk-lamp-lo (thinking-low test: same brief as task 115, which ran on high)

Task: object
Object: desk-lamp-lo
Library: no
Wait: all
Card: w1523940
Model: basalt-low
Size: 0.133 0.239 0.106
Real: 0.25 0.45 0.2
Show: 1.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/desk-lamp.probe.json
What: a desk lamp seen from the side: round base, bent arm, cone shade pointing down-forward toward +x

**You make one object and nothing else**: `src/effects/pieces/objects/desk-lamp-lo.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a desk lamp seen from the side: round base, bent arm, cone shade pointing down-forward toward +x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a round heavy base: a flat cylinder 0.6 of the length across, dark
- an arm in two straight pieces with a joint: up from the base, then leaning forward (+x)
- a cone shade (a lathe, wide end down-forward) at the top of the arm, bright yellow or red outside
- a pale bulb just showing inside the wide end of the shade

**Card view (yaw 0, level):** a cone shade on a bent arm over a round base. That must read from the card view; the identity question also turns it.

**Size:** real 0.25 x 0.45 x 0.2 m = 0.133u long (x), 0.239u tall (y), 0.106u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 1.5 times bigger; the numbers stay its real size.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/143-object-desk-lamp-lo.md"`, then open
`.cache/object/desk-lamp-lo/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
