# Report: 083-object-coat

## What I changed
`src/effects/pieces/objects/coat.js` only (replaced the stub). The coat: a red (`0xb03a2e`) torso slab with sloping
shoulders and a wider hem, two sleeve slabs bulging past it, and three draw calls:
1. body — torso + both sleeves (extruded `THREE.Shape` outlines, `G.slab`, rounded edges);
2. darks — maroon (`0x5a1c12`) lapel chevron from the collar to a chest point, dark tube seams down each sleeve's inner
   edge, dark cuff bands at the sleeve ends, a centre front opening strip, two pocket boxes, a centre back seam, and a
   near-black (`0x2b2b2b`) strap + torus hanging loop at the collar top (the scene hangs it there);
3. golds — four `0xf2c14e` buttons squashed spheres down the front.

## Where I left the plan, and why
Nowhere.

## Checks (last run)
`node scripts/object-check.mjs coat --card w1207610 --yaw 0 --budget 3 --size "0.36 0.46 0.09"`:
```
## Object coat: length 0.369u (x), height 0.458u (y), depth 0.093u (z); 3 meshes (draw calls), 10994 triangles, 5 colours
  PASS length about 0.36u: 0.369u
  PASS height about 0.46u: 0.458u
  PASS depth about 0.09u: 0.093u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.003u
  PASS draw calls at most 3: 3
  PASS more than one colour: 5 (a sole, laces, a collar, windows: parts read by their colour)
```
Also `node --check` clean. I did not run `npm test` (object library is not part of the deck content checks; the task
says change nothing else).

## What I see in the render (`.cache/object/coat/views.png`, three rounds of look-and-fix)
- as the card shows it: a red coat — dark lapel V, gold button row, pockets, dark cuffs, sleeve seams; the loop on its
  strap at the collar reads as the hanging point.
- three-quarter: same reading, sleeves clearly bulge past the torso.
- side: a flat hanging slab (correct for a coat hung flat; the cuff and loop profile show).
- back: plain red with a centre back seam and the strap — reads as a coat back, not a blob.
- from above: the slab with buttons and seams showing along the top edge.

Rounds: (1) sleeves blended into the torso and the loop floated — widened the sleeve bulge, replaced the thin seam
boxes with dark tubes along the inner sleeve edge, added a strap joining collar to loop. (2) torso shoulders looked
hunched under the sleeves and the back was featureless — widened the shoulder tips and added the centre back seam.
(3) no further faults I would change.

## What still looks wrong
- The side view is inherently plain (the real object is); nothing to fix there.
- The sleeve seams are front-only tubes; from a steep side angle the sleeve/torso boundary relies on shading alone.