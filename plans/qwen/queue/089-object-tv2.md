# Object task 089: tv2 (rerun of 085-object-tv with the fixed checks)

Task: object
Object: tv2
Card: w1610400
Model: basalt
Size: 0.42 0.32 0.12
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/tv2.probe.json
Opts: {"on":1}

**You make one object and nothing else**: `src/effects/pieces/objects/tv2.js` (skill make-an-object). No scene, no
plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** A flat television on its stand, seen from the front (front toward +z). For つける (to switch on): opts.on (0..1) turns the screen on, so it must read as a TV both off and on.

**What it must have** (the parts a child recognises it by):
- a wide thin screen (about 16:9) with a dark frame (bezel) around it
- the screen dark grey when off, with a faint diagonal shine
- a stand or two feet under the middle
- a small power light in a corner of the frame (red off, green on)
- opts.on = 1: the screen glows bright with a simple picture (a sky, a sun, a hill), its material brighter

**Size:** about 0.42u long (x), 0.32u tall (y), 0.12u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-check.mjs tv2 --card w1610400 --yaw 0 --budget 3 --size "0.42 0.32 0.12"`, then open
`.cache/object/tv2/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.

**Start fresh:** do not open `src/effects/pieces/objects/tv.js` (an earlier version of this object) or its report; build your own from this brief. The parts kit `src/effects/pieces/object-parts.js` is new: read it.
