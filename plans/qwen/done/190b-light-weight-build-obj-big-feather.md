# Done: big-feather

Built in `src/effects/pieces/objects/big-feather.js` (only file changed, plus this report).

What it is made of: one merged `solidProp` (1 draw call, 1180 triangles) — two flat cream
ellipse slabs (`G.slab` + `absellipse`): a large upper vane (0.10u wide, 0.036u tall) and a
smaller lower vane (0.075u wide, 0.016u tall, about half the upper's height), a thin brown
shaft box along x (0.12u = 0.9 of the length, proud of the vanes in z), a dark-brown tip cap
covering the last 0.1 of the shaft, and a pale quill base covering the first 0.05. Resting on
y = 0, centred on x/z.

Last check (`node scripts/object-verify.mjs "plans/qwen/queue/190b-light-weight-build-obj-big-feather.md"`):
all PASS — length 0.12u, height 0.046u, depth 0.01u, rests on y=0, 1 draw call, 3 colours
(second 11.6%). VERIFY COMPLETE: geometry passed. No Opts/option state in the task, so plain only.

Fix made: first build had the shaft only touching the vanes' edges and a too-thin lower vane;
shifted the upper vane down and the lower vane up so the shaft crosses both, then re-verified.

Still looks wrong: the vanes are plain smooth ellipses with no barbs/feather texture, and the
tip cap reads as a small dark block rather than a tapered cap; acceptable at card size, but a
slight taper would help. The back view is identical to the front (flat, no asymmetry).
