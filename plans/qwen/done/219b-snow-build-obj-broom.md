# Report: 219b-snow-build-obj-broom.md
## What I changed
`src/effects/pieces/objects/broom.js` only. Three meshes (3 draw calls, budget 3): `handle` (brown cylinder, r 0.018u, own y along its length, leaning ~39-40 deg toward +x), `bristles` (yellow slab fan 0.14u wide x 0.09u tall, bottom on y=0, with 5 darker straw lines fanning out on both faces), `band` (red cylinder, 0.03u tall, coaxial with the handle at the top of the bristles). All in a plain group, origin at the floor.
## Where I left the plan, and why
The brief's numbers do not all fit the checker's 0.159 x 0.4 x 0.048 box at once (a 40 deg handle over 0.3u of height needs 0.25u of run; the fan alone is 0.16u wide). I kept the 40 deg lean and the box: handle runs corner to corner, fan trimmed to 0.14u wide, height 0.304u (inside the 25% tolerance). The 1.3u `Real` height was not used; the checker measures against `Size`.
## Checks
```
## Object broom: length 0.198u (x), height 0.304u (y), depth 0.054u (z); 3 meshes (draw calls), 3646 triangles
  PASS has something to see: 3 meshes
  PASS length about 0.159u: 0.198u
  PASS height about 0.4u: 0.304u
  PASS depth about 0.048u: 0.054u
  PASS rests on y = 0: bottom at -0.001u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 3646
  PASS colours that show: 4 colours over 1.5%, the second 29.1%
VERIFY COMPLETE: geometry passed
```
## What I see in the render
Card view: leaning brown handle, red band, yellow fan with straw lines fanning to a flat bottom — reads as a broom. Three-quarter and back: same, straw lines on both faces. Side: thin handle over a narrow yellow head, red band peeking out. From above: handle diagonal, fan below it, straw lines visible. No floating or sunk parts.
## What still looks wrong
The fan is a smooth trapezoid slab, not fluffy individual straw; the straw lines are thin. The handle looks a little thick against the small head because the box forces the handle to span the whole width. Acceptable at seat size (32 px wide).
