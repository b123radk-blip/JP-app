# Object task 086: shoe2 (rerun of 082-object-shoe with the fixed checks)

Task: object
Object: shoe2
Card: w1523940
Model: basalt
Size: 0.34 0.15 0.13
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/shoe2.probe.json

**You make one object and nothing else**: `src/effects/pieces/objects/shoe2.js` (skill make-an-object). No scene, no
plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** A lace-up shoe, seen from the side (its toe points +x, its outer side faces the learner at +z). For 磨く (to polish): a cloth will rub it until it shines, so it must read as a shoe even when small.

**What it must have** (the parts a child recognises it by):
- a thick dark sole along the whole length, a little higher at the heel (a heel block at the back)
- the upper: low and rounded at the toe, rising to an ankle collar at the back; its top line slopes up from toe to ankle
- a dark opening on top at the back (where the foot goes in), with a padded rim
- laces: white criss-cross lines across the top front half, a few eyelets
- a toe cap or a side stripe in another shade

**Size:** about 0.34u long (x), 0.15u tall (y), 0.13u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-check.mjs shoe2 --card w1523940 --yaw 0 --budget 3 --size "0.34 0.15 0.13"`, then open
`.cache/object/shoe2/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.

**Start fresh:** do not open `src/effects/pieces/objects/shoe.js` (an earlier version of this object) or its report; build your own from this brief. The parts kit `src/effects/pieces/object-parts.js` is new: read it.
