# Object task: guitar (for the card w1419370, planned in 148b-hiku-build)

Task: object
Object: guitar
Card: w1419370
Model: basalt-low
Size: 0.55 0.21 0.06
Real: 1.03 0.4 0.12
Budget: 4
Yaw: 0
Probe: plans/qwen/objects/guitar.probe.json
What: an acoustic guitar seen from the front: its whole length lies along x (the wide body at the -x end, the narrow neck and headstock at the +x end), centred on its origin (half the body toward -x, the neck toward +x), its soundboard face toward +z; a warm honey-wood figure-8 body, a round black soundhole in the middle of the body, six pale strings running from a bridge on the lower body over the soundhole up the neck to the headstock

**You make one object and nothing else**: `src/effects/pieces/objects/guitar.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** an acoustic guitar seen from the front: its whole length lies along x (the wide body at the -x end, the narrow neck and headstock at the +x end), centred on its origin (half the body toward -x, the neck toward +x), its soundboard face toward +z; a warm honey-wood figure-8 body, a round black soundhole in the middle of the body, six pale strings running from a bridge on the lower body over the soundhole up the neck to the headstock In the card's scene: the stringed instrument the woman plays; the guitar is the thing 弾く rests on: her hand sweeps over its strings and notes rise from it.

**What it must have** (the parts a child recognises it by):
- body: two flattened discs joined into a figure-8 lying along x - a bigger one at the -x end (diameter 0.20) and a smaller one beside it toward +x (diameter 0.15) - warm honey wood #b5762a, 0.05 deep
- soundhole: a flat black disc, diameter 0.07, in the middle of the bigger body disc, on the +z face
- neck: a thin dark brown #4a2f1a box, 0.04 wide and 0.30 long, from the body to the +x end, with a slightly taller headstock box 0.05 long at its very end
- strings: six thin pale #e8dcc0 lines, 0.004 thick, from a small dark brown bridge on the lower body, over the soundhole, up the neck to the headstock
- bridge: a small dark brown #4a2f1a box, 0.08 wide and 0.02 long, on the +z face of the lower body disc, 0.06 below the soundhole

**Tell and details:** the tell is the round black soundhole in the middle of the honey-wood figure-8 body, with pale strings crossing over it: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): fret lines: 8 thin dark bars across the neck's top face, evenly spaced every 0.035 of its length; a light ring around the soundhole, 0.008 wide.

**Size:** about 0.55u long (x), 0.21u tall (y), 0.06u deep (z), within 25%. At most 4 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/148b-hiku-build-obj-guitar.md"`, then open
`.cache/object/guitar/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
