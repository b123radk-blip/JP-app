# Object task 127: shop-front (library batch 3, big things, real size)

Task: object
Object: shop-front
Card: w1523940
Model: basalt
Size: 2.65 1.855 0.636
Real: 5 3.5 1.2
Show: 0.4
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/shop-front.probe.json
What: a small shop front seen from the front (+z): big window, door, striped awning, sign board

**You make one object and nothing else**: `src/effects/pieces/objects/shop-front.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan.

**What it is:** a small shop front seen from the front (+z): big window, door, striped awning, sign board. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the front wall: a flat slab, pale grey, the full size
- a striped awning: a slanted slab sticking out 0.3 of the depth above the window and door, red and white stripes (decal or alternating slabs)
- a big shop window on the left (pale blue glass with a few coloured shapes behind it: goods on shelves) and a glass door on the right
- a sign board above the awning: a dark rectangle with a few bright blocks on it (no readable letters needed)

**Card view (yaw 0, level):** a striped awning over a big front window and a door. That must read from the card view; the identity question also turns it.

**Size:** real 5 x 3.5 x 1.2 m = 2.65u long (x), 1.855u tall (y), 0.636u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.4 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/127-object-shop-front.md"`, then open
`.cache/object/shop-front/views.png` and look at every view. The watcher then asks a model that sees only the picture
what it is and whether the card-view feature shows, and a fresh model describes your five views; that description is
compared with this brief.
