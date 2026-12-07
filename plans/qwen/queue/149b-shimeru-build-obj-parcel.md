# Object task: parcel (for the card w1436570, planned in 149b-shimeru-build)

Task: object
Object: parcel
Card: w1436570
Model: basalt-low
Size: 0.29 0.2 0.24
Real: 0.34 0.24 0.28
Budget: 4
Yaw: 0
Probe: plans/qwen/objects/parcel.probe.json
What: a cardboard parcel box seen from the front (+z): its width lies along x, its depth along z; a red ribbon wraps the box in two bands crossing on top near the +x end, and a small red knot with two short tails sits on that crossing, the tails running along z (one toward +z, one toward -z) lying on the box top

**You make one object and nothing else**: `src/effects/pieces/objects/parcel.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a cardboard parcel box seen from the front (+z): its width lies along x, its depth along z; a red ribbon wraps the box in two bands crossing on top near the +x end, and a small red knot with two short tails sits on that crossing, the tails running along z (one toward +z, one toward -z) lying on the box top In the card's scene: the wrapped parcel on the desk; its red ribbon knot is the thing 締める rests on: she pulls the knot's two tails and the knot cinches tight.

**What it must have** (the parts a child recognises it by):
- box: a cardboard #c9a06a box 0.29 wide (x), 0.20 tall and 0.24 deep (z), resting with its bottom face on y 0, centred on its origin
- ribbon: a red #d03040 band 0.035 wide standing 0.006 off the box faces: one band running along x (over the top, down the +z and -z sides) and one band running along z at 0.125 toward +x from the centre (over the top there, down the +x and -x sides at that x), crossing on top at x +0.125, z 0
- knot: a small red #d03040 squashed ball 0.07 wide and 0.045 tall sitting on the ribbon crossing on the box top, its bottom on the top face (part named 'knot')
- tails: two red #d03040 strips 0.016 wide, 0.008 thick and 0.17 long running along z from the knot, one toward +z and one toward -z, lying flat on the box top (parts named 'tailA' toward +z and 'tailB' toward -z)

**Tell and details:** the tell is the small red ribbon knot with two tails sitting on the cardboard box: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the flap seam: a thin darker #a87f4f line 0.004 wide down the middle of the box top, under the ribbon; two small red #d03040 spheres 0.028 wide beside the knot ball, the bow's loops.

**Size:** about 0.29u long (x), 0.2u tall (y), 0.24u deep (z), within 25%. At most 4 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/149b-shimeru-build-obj-parcel.md"`, then open
`.cache/object/parcel/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
