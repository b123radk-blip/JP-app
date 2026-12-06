# Object task: shower-column (for the card w1547450, planned in 093b-abiru-build)

Task: object
Object: shower-column
Card: w1547450
Model: basalt
Size: 0.24 1.08 0.66
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/shower-column.probe.json
What: a standing shower column seen from the side: a round base plate on the floor, a tall thin silver pipe rising 1u, an arm curving forward (+z) from the top of the pipe, ending in a wide flat round shower head that faces straight down

**You make one object and nothing else**: `src/effects/pieces/objects/shower-column.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a standing shower column seen from the side: a round base plate on the floor, a tall thin silver pipe rising 1u, an arm curving forward (+z) from the top of the pipe, ending in a wide flat round shower head that faces straight down In the card's scene: the fixture the water dashes down from above the girl.

**What it must have** (the parts a child recognises it by):
- a round dark base plate resting on the floor
- a tall thin silver pipe about 1u high rising from the base
- an arm curving forward from the top of the pipe
- a wide flat round shower head under the arm's end, facing straight down

**Tell and details:** the tell is the wide round shower head at the top of a tall thin pipe, facing straight down: it must read at the learner's seat from every side (exaggerate it like a picture book if it does not). Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the small holes on the shower head's downward face; a collar ring where the arm meets the pipe.

**Size:** about 0.24u long (x), 1.08u tall (y), 0.66u deep (z), within 25%. At most 3 draw calls.
**Check:** `node scripts/object-check.mjs shower-column --card w1547450 --yaw 0 --budget 3 --size "0.24 1.08 0.66"`, then open
`.cache/object/shower-column/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
