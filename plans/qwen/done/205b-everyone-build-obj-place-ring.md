# Done: place-ring

Built in `src/effects/pieces/objects/place-ring.js` only. One merged mesh (1 draw call, 288 triangles):
a gold cylinder (r 0.17u, h 0.03u, #ffd75e) lying on y=0, with a warm-brown mat cylinder
(r 0.115u, h 0.034u, #8a5a33) set in the middle, its top 0.0045u proud of the gold so the gold
reads as a ring round it from above. Whole object 0.34 x 0.034 x 0.34 u.

Fix made during verification: first version had both bottom caps coplanar at y=0, giving a brown
X z-fighting pattern in the side views. Lowered the inner disc to h 0.034 (bottom at 0.0005u,
top at 0.0345u) — side views clean, top view unchanged.

Last check (`node scripts/object-verify.mjs "plans/qwen/queue/205b-everyone-build-obj-place-ring.md"`):
PASS length 0.34u, height 0.034u, depth 0.34u, rests on y=0, centred, own place/turn zero,
1 draw call (max 2), 288 triangles. One FAIL remains: the generic "3 colours that show" rule —
the task specifies exactly two colours (gold + brown), and from the low card view the brown top
is edge-on, so only gold measures. Adding a third colour would break the spec, so left as designed;
from above the brown disc shows clearly (see `.cache/object/place-ring/views.png`).

Still looks wrong: nothing from the views opened. From the learner's low seat the object reads
as a thin gold disc; the brown inset only appears when the view rises — inherent to a 0.03u-flat
ring, as specified.
