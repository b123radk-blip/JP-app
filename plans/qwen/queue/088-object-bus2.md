# Object task 088: bus2 (rerun of 084-object-bus with the fixed checks)

Task: object
Object: bus2
Card: w1410590
Model: basalt
Size: 0.75 0.34 0.26
Budget: 4
Yaw: 0
Probe: plans/qwen/objects/bus2.probe.json

**You make one object and nothing else**: `src/effects/pieces/objects/bus2.js` (skill make-an-object). No scene, no
plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** A city bus seen from the side (its front points +x, its side faces the learner at +z). For 待つ (to wait): it arrives at a bus stop, so it must read as a bus, not a car or a box.

**What it must have** (the parts a child recognises it by):
- a long body with rounded corners, much longer than it is tall
- a row of 4-5 big pale windows along the upper half, a bigger windscreen at the front
- a door with glass near the front
- two big dark wheels with grey hubs, half under the body
- headlights at the front and a destination sign strip above the windscreen

**Size:** about 0.75u long (x), 0.34u tall (y), 0.26u deep (z), within 25%. At most 4 draw calls.
**Check:** `node scripts/object-check.mjs bus2 --card w1410590 --yaw 0 --budget 4 --size "0.75 0.34 0.26"`, then open
`.cache/object/bus2/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.

**Start fresh:** do not open `src/effects/pieces/objects/bus.js` (an earlier version of this object) or its report; build your own from this brief. The parts kit `src/effects/pieces/object-parts.js` is new: read it.
