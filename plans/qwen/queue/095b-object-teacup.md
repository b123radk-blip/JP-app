# Object task 095b: teacup (again: 095 failed on a watcher bug, the picture question crashed) (library at real size, batch 1)

Task: object
Object: teacup
Card: w1523940
Model: basalt
Size: 0.042 0.048 0.042
Real: 0.08 0.09 0.08
Show: 8.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/teacup.probe.json
Opts: {"steam":1}
What: a Japanese teacup (yunomi): a tall handle-less cup, a little wider at the top, seen from the side

**You make one object and nothing else**: `src/effects/pieces/objects/teacup.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance.

**What it is:** a Japanese teacup (yunomi): a tall handle-less cup, a little wider at the top, seen from the side. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a tall round cup with no handle, slightly wider at the rim
- a pale rim and a darker glaze below (two tones)
- green tea surface showing at the top (the top is tilted a little toward the viewer)
- a small foot ring at the bottom

**Tell:** green tea inside; steam rising when opts.steam is 1: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.08 x 0.09 x 0.08 m = 0.042u long (x), 0.048u tall (y), 0.042u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 8.5 times bigger (`--show 8.5`); the numbers stay its real size. Options: {"steam":1} (check that state too: `--opts '{"steam":1}'`; with no options it is the plain state).
**Check:** `node scripts/object-check.mjs teacup --card w1523940 --yaw 0 --budget 3 --size "0.042 0.048 0.042" --show 8.5`, then open
`.cache/object/teacup/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is; the choices include things a weak version looks like.
