# Object task: big-feather (for the card w1252560, planned in 190b-light-weight-build)

Task: object
Object: big-feather
Card: w1252560
Model: glimmer-basalt-mix
Size: 0.133 0.048 0.008
Real: 0.25 0.09 0.015
Show: 3
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/190b-light-weight-build-obj-big-feather.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!190), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!190|019-boushi|examples|<), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log(?! --oneline)|show(?! --stat)|blame|reflog)
What: a large feather seen from the side, length along x, shaft from the left base to the right tip, flat oval vanes above and below the shaft, front (+z) showing the vane face

**You make one object and nothing else**: `src/effects/pieces/objects/big-feather.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a large feather seen from the side, length along x, shaft from the left base to the right tip, flat oval vanes above and below the shaft, front (+z) showing the vane face In the card's scene: the feather she holds that floats up, the thing light is shown by.

**What it must have** (the parts a child recognises it by):
- a long thin brown shaft along x, 0.9 of the length, from the left base to the right tip
- one big flat cream oval vane above the shaft, widest in the middle
- one smaller flat cream oval vane below the shaft
- a dark brown tip cap covering the last 0.1 of the length at the right end of the shaft
- a short pale quill base covering the first 0.05 of the length at the left end of the shaft

**Tell and details:** the tell is a long brown shaft with two big cream oval vanes either side of it: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): the dark brown tip cap covers only the last 10% of the shaft; the upper vane is about twice as wide as the lower vane.

**Size:** about 0.133u long (x), 0.048u tall (y), 0.008u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/190b-light-weight-build-obj-big-feather.md"`, then open
`.cache/object/big-feather/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
