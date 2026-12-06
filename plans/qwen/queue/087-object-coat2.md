# Object task 087: coat2 (rerun of 083-object-coat with the fixed checks)

Task: object
Object: coat2
Card: w1207610
Model: basalt
Size: 0.36 0.46 0.09
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/coat2.probe.json

**You make one object and nothing else**: `src/effects/pieces/objects/coat2.js` (skill make-an-object). No scene, no
plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** A coat as it hangs on a hook, seen from the front (front toward +z, the learner). For 掛ける (to hang up): it hangs from a hook by its collar, so it must read as a coat, not a towel or a bag.

**What it must have** (the parts a child recognises it by):
- shoulders sloping down from a collar at the top; a V of lapels below the collar
- two sleeves hanging down beside the body, clearly separate from it (a visible gap or a dark seam) and ending in cuffs
- a front opening down the middle with 3-4 buttons in a contrasting colour
- two pockets; the hem at the bottom a little wider than the shoulders
- a small hanging loop at the top of the collar (the scene hangs it there)

**Size:** about 0.36u long (x), 0.46u tall (y), 0.09u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-check.mjs coat2 --card w1207610 --yaw 0 --budget 3 --size "0.36 0.46 0.09"`, then open
`.cache/object/coat2/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.

**Start fresh:** do not open `src/effects/pieces/objects/coat.js` (an earlier version of this object) or its report; build your own from this brief. The parts kit `src/effects/pieces/object-parts.js` is new: read it.
