# Object task 114: window (library batch 2, real size)

Task: object
Object: window
Card: w1523940
Model: basalt
Size: 0.53 0.636 0.064
Real: 1 1.2 0.12
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/window.probe.json
What: a house window seen from the front (+z), in a wall-less frame, with curtains

**You make one object and nothing else**: `src/effects/pieces/objects/window.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a house window seen from the front (+z), in a wall-less frame, with curtains. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a white frame: a square ring of bars around a pale-blue glass area, plus a cross of white bars splitting the glass into 4 panes
- a sill: a white ledge sticking out 0.08 of the width at the bottom
- two curtains: soft red slabs hanging down the left and right edges, each 0.18 of the width wide, gathered (wavy) at the bottom
- the glass: a flat pale-blue plane with one diagonal white streak (a reflection) in the top-left pane

**Card view (yaw 0, level):** four blue glass panes in a white cross frame with curtains each side. That must read from the card view; the identity question also turns it.

**Size:** real 1 x 1.2 x 0.12 m = 0.53u long (x), 0.636u tall (y), 0.064u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/114-object-window.md"`, then open
`.cache/object/window/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
