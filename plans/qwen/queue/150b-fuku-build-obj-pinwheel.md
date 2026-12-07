# Object task: pinwheel (for the card w1370760, planned in 150b-fuku-build)

Task: object
Object: pinwheel
Card: w1370760
Model: basalt-low
Size: 0.3 0.81 0.1
Real: 0.18 0.5 0.06
Budget: 4
Yaw: 0
Probe: plans/qwen/objects/pinwheel.probe.json
What: a garden pinwheel standing upright on a long stick, seen from the front (+z): the stick runs straight up along +y from the object's origin (its bottom, the end that goes into the ground), and at the top of the stick a head of four flat blades arranged round a small round hub, the blades' faces toward +z (the way the learner sees them); the whole thing stands 0.81 tall and 0.30 wide

**You make one object and nothing else**: `src/effects/pieces/objects/pinwheel.js` (skill make-an-object; parts kit
`src/effects/pieces/object-parts.js`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** a garden pinwheel standing upright on a long stick, seen from the front (+z): the stick runs straight up along +y from the object's origin (its bottom, the end that goes into the ground), and at the top of the stick a head of four flat blades arranged round a small round hub, the blades' faces toward +z (the way the learner sees them); the whole thing stands 0.81 tall and 0.30 wide In the card's scene: the garden pinwheel planted in the ground beside the word: wind cannot be seen, so the pinwheel's four blades turning round is the thing that shows it.

**What it must have** (the parts a child recognises it by):
- stick: a wooden #c89a60 cylinder 0.04 wide and 0.66 long standing up along +y from the object's origin, centred on x 0 and z 0 (part named 'stick')
- blades: a group (part named 'blades') whose own origin sits at (0, 0.66, 0), holding the four blades and the hub, so that turning this group about its z axis turns the blades round the hub while the stick stays still
- hub: a red #d03040 disc 0.09 across and 0.03 thick, its face toward +z, at the blades group's origin (0, 0.66, 0), where the four blades meet
- blades: four flat slabs 0.02 thick lying in the plane that faces +z, each 0.12 long and 0.09 wide, reaching from the hub's rim out to 0.15 from the group's origin, one pointing up, one right, one down and one left (90 degrees apart), the up and down ones red #d03040 and the left and right ones yellow #f0c040

**Tell and details:** the tell is the four flat blades radiating from a small red round hub at the top of the long thin stick: it must read in the declared card view. Check each detail from the view named in its probe. Details (right up close, and seen where a person would really notice them; see the skill: fair angles): each blade's outer edge cut straight across 0.09 wide, its inner end 0.04 wide where it meets the hub (a trapezoid slab); a thin white #f4f0e8 ring 0.012 wide round the hub's edge on its +z face.

**Size:** about 0.3u long (x), 0.81u tall (y), 0.1u deep (z), within 25%. At most 4 draw calls.
**Check:** `node scripts/object-verify.mjs "plans/qwen/queue/150b-fuku-build-obj-pinwheel.md"`, then open
`.cache/object/pinwheel/views.png` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
