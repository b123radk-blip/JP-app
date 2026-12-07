# Report: 128-object-tree

## What the object is made of
`src/effects/pieces/objects/tree.js`, one `solidProp` (1 draw call, 2592 triangles):
- Trunk: brown tapered cylinder (top r 0.09u, bottom r 0.135u ≈ 0.1 of the width), ground to 0.45 of the height, plus two short bare brown branches (base r 0.055u, tip r 0.03u, 0.62u long) reaching out at about 22° from the top of the trunk, just below the crown's silhouette, the way a picture-book tree shows bare branches under the foliage.
- Crown: 6 overlapping spheres in two greens — one bright-green centre ball (r 0.85u, top at 0.99H) and five darker-green balls (sides r 0.60u at ±0.74u for the full width, front/back r 0.58u at ±0.72u z, bottom r 0.52u at 1.64u so the crown starts at 0.35H); the darker underside balls keep the bottom round.

## Checks (last run of `node scripts/object-verify.mjs "plans/qwen/queue/128-object-tree.md"`)
```
## Object tree: length 2.74u (x), height 3.127u (y), depth 2.582u (z); 1 mesh (draw calls), 2592 triangles; about 143 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #336633 73.9%, #669933 18.2%, #663333 7.9%
Colours from the back: #336633 73.9%, #669933 18.2%, #663333 7.9%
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
The task has no `Opts`, so only the plain state was checked (there is one state).

## Views (opened after the check)
- As the card shows it: a brown trunk clearly under a big round green top — the tell reads — and the two short branches show as brown stubs reaching out from the trunk just under the green mass.
- Three-quarter / side / back: the same outline, trunk and both branch stubs visible below the crown; sides and front/back balls make the top round from every side.
- From above: the lumpy ball cluster with the trunk poking out below — fine for a tree.

## Round after the watcher
A fresh model described the five views as "a cartoon tree: brown stick trunk with a clump of green ball foliage" and found the brief's **two short branches at the top of the trunk** missing: they ran up and out at the trunk top, entirely inside the crown's side balls (tips only reached x ±0.35u against the crown edge at ±1.37u).

Fix: the branches now run outward at about 22° above horizontal from the top of the trunk (bases at x ±0.02u, y 1.14u, tips at x ±0.60u, y 1.36u), inside the empty band between the trunk and the crown's underside (the underside balls only cover x within ±0.52u low down; the side balls' bottoms sit higher at those x). The tips clear the side-ball surface (normalised distance 1.07 > 1), so the stubs stay bare and visible against the crown from the front, three-quarter and back; from the side they foreshorten to one small stub under the crown, which is what a real tree shows from there. Verified in the views after the change: two brown stubs read under the green mass in every turning view.

## What still looks wrong
- The crown is an obviously ball-built cluster (six spheres, as the brief asks); the bright green centre shows only in the top ~18% of pixels since the dark balls stand in front of it.
- The branch stubs are short and low against the trunk; at seat size (about 143 px wide) they are thin lines, but they show.