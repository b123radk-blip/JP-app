# Report: 120-object-key

## What the object is made of
One `solidProp` (1 draw call, 860 triangles): a gold torus bow (tube r 0.001u, centre-line R 0.0058u, outer width
0.0136u = 0.4 of the height, hole through z), a gold shaft box (0.00156u wide = 0.12 of the width, 0.002u deep) running
from y = 0 up into the ring, a dark-bronze collar box at the shoulder where the shaft meets the bow, and three
dark-gold square teeth (0.0028 x 0.002u) sticking out to +x along the lower shaft, spaced with 0.0018u gaps.
Size 0.014 x 0.034 x 0.002 u, resting on y = 0, face toward +z.

## What I changed
- First build failed one named check: `FAIL colours that show (3 or more ...): 2 colours over 1.5%, the second 15.2%`.
  Fix: added the dark-bronze collar at the key's shoulder (a real key detail, not just a palette hack).
  Measured before/after: colours 2 -> 3; shares went from `#ffcc33 84.8%, #996600 15.2%` to
  `#ffcc33 80%, #996600 14.7%, #663300 5.3%`; all other lines unchanged (size, rests, draw calls, triangles).
- No other geometry changes after that.

## Checks (last run of `node scripts/object-verify.mjs "plans/qwen/queue/120-object-key.md"`)
```
## Object key: length 0.014u (x), height 0.034u (y), depth 0.002u (z); 1 mesh (draw calls), 860 triangles; about 26 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcc33 80%, #996600 14.7%, #663300 5.3%
Colours from the back: #ffcc33 81.1%, #996600 13.6%, #663300 5.3%
  PASS has something to see: 1 meshes
  PASS length about 0.013u: 0.014u
  PASS height about 0.034u: 0.034u
  PASS depth about 0.002u: 0.002u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 860
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 14.7%
Pictures: .cache/object/key/views.png
VERIFY COMPLETE: geometry passed
```
The task has no `Opts:`, so only the plain state was checked (object-verify runs one state when none is given).
`npm test`: `pass 87, fail 0`, content check ok, recipe check ok.

## Views (.cache/object/key/views.png, opened after the final check)
- as the card shows it: a gold ring on top of a straight bar, three clearly separate dark teeth at the bottom right —
  the card-view tell (ring + bar + teeth) reads.
- three-quarter: same outline with the ring's depth showing, teeth still separate.
- side: a thin flat edge with the ring's profile — a real key is flat, so this is correct, not a defect.
- back: the same ring-and-teeth picture mirrored (the key is flat; both sides read).
- from above: the ring's oval and the shaft with the teeth below it.

## What still looks wrong
Nothing I could name as a measured defect. The teeth are small at seat scale (the object is only 26 px wide), but at
the task's Show 12 they read clearly in the card view; the identity spin should hold since even the edge-on side view
keeps the ring + bar silhouette. Commits: `key object: gold ring bow, shaft, three dark teeth (task 120)` and this
report. Not pushed.