# Object task 108: teacup3 (pilot of the reviewed object checks: a state contract and view-bound questions)

Task: object
Object: teacup3
Card: w1523940
Model: basalt
Size: 0.042 0.048 0.042
Real: 0.08 0.09 0.08
Show: 8.5
Budget: 3
Yaw: 0
Probe: plans/qwen/objects/teacup3.probe.json
Opts: {"steam":1}
StateCheck: {"bounds":{"len":[0.032,0.053],"h":[0.049,0.085],"d":[0.032,0.053],"cx":[-0.01,0.01],"cz":[-0.01,0.01]},"off":"steam-off","on":"steam-on"}
What: a Japanese teacup (yunomi): a tall cup with no handle, a little wider at the top, seen from the side; opts.steam 1 adds three wavy steam wisps above it

**You make one object and nothing else**: `src/effects/pieces/objects/teacup3.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Do not open `teacup.js` or `teacup2.js` (earlier tries); build from this brief.

**What it is:** a Japanese teacup (yunomi): a tall cup with no handle, a little wider at the top, seen from the side; opts.steam 1 adds three wavy steam wisps above it. It goes into the shared object library at its real size.

**What it must have** (each part as a shape: build exactly these shapes):
- the cup: a lathe, straight-ish sides widening slightly to the rim, walls about 0.08 of its width thick, open at the top (a real hollow, not a lid)
- tea: a FLAT pale-green disc INSIDE the cup, 0.15 of the cup height BELOW the rim (never level with or above the rim, never domed)
- two-tone glaze: the top third a pale cream band, the lower two thirds a deep blue or green
- a small foot ring at the bottom, narrower than the cup

**Card view (yaw 0, level):** the tall handleless vessel with a narrower foot and a contrasting pale upper band. **From above:** a flat green liquid surface visible through the opening, its centre 0.15 vessel heights below the rim. **Steam (opts):** 2-3 thin pale curved strands rising above the opening while the vessel keeps exactly its shape and size.

**Tell:** a tall handle-less cup with pale green tea showing at the top: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.08 x 0.09 x 0.08 m = 0.042u long (x), 0.048u tall (y), 0.042u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 8.5 times bigger (`--show 8.5`); the numbers stay its real size. Options: {"steam":1} (check that state too: `--opts '{"steam":1}'`).
**Check:** `node scripts/object-check.mjs teacup3 --card w1523940 --yaw 0 --budget 3 --size "0.042 0.048 0.042" --show 8.5`, then open
`.cache/object/teacup3/views.png` and look at every view. After you finish, the watcher asks a model that sees only the
picture what it is, and a fresh model describes your five views in its own words; that description is compared with
this brief.
