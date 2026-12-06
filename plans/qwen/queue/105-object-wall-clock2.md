# Object task 105: wall-clock2 (redo of wall-clock: its brief was read literally)

Task: object
Object: wall-clock2
Card: w1523940
Model: basalt
Size: 0.159 0.159 0.027
Real: 0.3 0.3 0.05
Show: 2.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/wall-clock2.probe.json
What: a round wall clock, face toward +z, showing ten past ten; opts.h (0-12) and opts.m (0-60) turn the hands

**You make one object and nothing else**: `src/effects/pieces/objects/wall-clock2.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Do not open `wall-clock.js` (an earlier try); build from this brief.

**What it is:** a round wall clock, face toward +z, showing ten past ten; opts.h (0-12) and opts.m (0-60) turn the hands. It goes into the shared object library at its real size.

**What it must have** (each part as a shape: build exactly these shapes):
- a round rim: a torus or a short wide cylinder ring, bright red, about 0.1 of the radius thick
- the face: a flat white disc inside the rim, on the front only; the back is a plain red or grey disc with nothing on it
- 12 tick marks: small black rectangles around the face edge, the ones at 12, 3, 6 and 9 twice as long
- hour hand: ONE plain thick black bar (a thin box, no fingers, no hand shape, no curves) from the centre to 0.5 of the radius, pointing at 10
- minute hand: ONE plain thin black bar from the centre to 0.85 of the radius, pointing at 2
- a small round red cap over the centre where the bars meet

**Tell:** a round white face with tick marks and two thin bars from the centre: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.3 x 0.3 x 0.05 m = 0.159u long (x), 0.159u tall (y), 0.027u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2.5 times bigger (`--show 2.5`); the numbers stay its real size.
**Check:** `node scripts/object-check.mjs wall-clock2 --card w1523940 --yaw 0 --budget 3 --size "0.159 0.159 0.027" --show 2.5`, then open
`.cache/object/wall-clock2/views.png` and look at every view. After you finish, the watcher asks a model that sees only the
picture what it is, and a fresh model describes your five views in its own words; that description is compared with
this brief.
