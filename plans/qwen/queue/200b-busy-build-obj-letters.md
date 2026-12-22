# Object task: letters (for the card w1519290, planned in 200b-busy-build)

Task: object
Object: letters
Card: w1519290
Model: basalt-mix
Size: 0.159 0.048 0.111
Real: 0.3 0.09 0.21
Show: 2.5
Budget: 2
Yaw: 0
Probe: plans/qwen/objects/200b-busy-build-obj-letters.probe.json
Blind: plans/(?:qwen|haiku)/qplans/(?!200), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!200|019-boushi|examples|<), plans/qwen/objects/(?!200), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!busy\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
What: a thick stack of flat paper sheets seen three-quarter from the front: the sheets lie horizontal, length along x, the stack's top face up (+y), its front edge toward +z

**You make one object and nothing else**: `src/effects/pieces/objects/letters.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a thick stack of flat paper sheets seen three-quarter from the front: the sheets lie horizontal, length along x, the stack's top face up (+y), its front edge toward +z In the card's scene: the bundle of paper her arm is full of.

**What it must have** (the parts a child recognises it by):
- five cream blocks stacked flat one on another, each a slab 0.28 by 0.19 of the bundle's footprint, the stack 0.09 high
- the stack's front edge showing five thin grey lines 0.002 apart where the paper edges are
- a red band 0.02 wide wrapped round the stack, crossing its top face and its front edge
- the top slab turned 8 degrees about the vertical axis against the slab under it

**Tell and details:** the tell is the stack's front edge: five thin white paper lines with a red band round the middle of the stack: best in the card view; at least plain from one of six sides (see the skill). Details (right up close, seen where a person would really notice them): the red band's straight edge across the top slab; the small step where the top slab overhangs the slab under it.

**Size:** about 0.159u long (x), 0.048u tall (y), 0.111u deep (z), within 25%. At most 2 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/200b-busy-build-obj-letters.md"`, then open
`.cache/object/letters/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
