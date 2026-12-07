# Report: 146-object-tree-lo

## What the object is made of
`src/effects/pieces/objects/tree-lo.js`, one `solidProp` (1 draw call, 2592 triangles):
- Trunk: brown tapered cylinder (top r 0.09u, bottom r 0.1325u ≈ 0.1 of the width across), ground to 0.45 of the height (1.43u), plus two short bare brown branches (base r 0.05u, tip r 0.028u, 0.62u long) reaching out at about 22° from the top of the trunk, visible below the crown's silhouette like a picture-book tree.
- Crown: 6 overlapping spheres in two greens — one bright-green centre ball (r 0.85u, top at 0.99H) and five darker-green balls (sides r 0.60u at ±0.74u for the full width, front/back r 0.58u at ±0.72u z, bottom r 0.52u at 1.64u so the crown starts at 0.35H); the darker underside balls keep the bottom round.

Fixed support: the trunk base is flat on y = 0, centred on x and z. The one feature at the card view (yaw 0): a brown trunk under a big round green top, with the two branch stubs showing as brown stubs just under the green mass.

## Checks (last run of `node scripts/object-verify.mjs "plans/qwen/queue/146-object-tree-lo.md"`)
```
## Object tree-lo: length 2.74u (x), height 3.127u (y), depth 2.582u (z); 1 mesh (draw calls), 2592 triangles; about 143 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #336633 74.2%, #669933 18.2%, #663333 7.6%
Colours from the back: #336633 74.2%, #669933 18.2%, #663333 7.6%
  PASS has something to see: 1 meshes
  PASS length about 2.65u: 2.74u
  PASS height about 3.18u: 3.127u
  PASS depth about 2.65u: 2.582u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 2592
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 18.2%
VERIFY COMPLETE: geometry passed
```
The task has no `Opts`, so only the plain state was checked (there is one state). One BRIEF WARN from the checker ("must-have 3 has no number" — the task's own wording "a darker green underside so the crown looks round"); it is about the task text, not the build, and I did not edit the task.

## Views (opened after the clean check)
- As the card shows it: a brown trunk clearly under a big round green top — the tell reads — and the two short branches show as brown stubs reaching out from the trunk just under the green mass.
- Three-quarter / back: the same outline, trunk and both branch stubs visible below the crown; the sides and front/back balls make the top round from every side.
- Side: the same trunk and round top; the branches foreshorten to one small stub under the crown, which is what a real tree shows from there.
- From above: the lumpy ball cluster with the trunk poking out below — fine for a tree.

## What still looks wrong
- The crown is an obviously ball-built cluster (six spheres, as the brief asks); the bright green centre shows in about 18% of the pixels since the dark balls stand in front of it.
- The branch stubs are short and low against the trunk; at seat size (about 143 px wide) they are thin lines, but they show.
- No geometry changes were needed after the first build: the first check passed clean and the views match the brief, so I stopped editing (before/after: none — length 2.74u, height 3.127u, depth 2.582u unchanged).