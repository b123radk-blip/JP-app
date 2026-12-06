# Report: 098-object-chair

## What I changed
`src/effects/pieces/objects/chair.js` only (it was already registered in `objects/index.js`). One mesh, one draw call
(budget 3): four square tapered legs (4-sided cylinders, thicker at the top), the two back legs running on to full
height as backrest uprights with round sphere tops, a rounded seat slab at 0.45 m, three dark horizontal slats with
see-through gaps between the uprights, and a fat red rounded cushion on the seat (its wood rim still showing).
Colours: warm wood `#a06a36`, dark slats `#6e4520`, red cushion `#d8402c` — the three colours show from front and back
(63 / 28 / 9%).

## Rounds (look-and-fix)
1. First version (box legs, 3 slats, small cushion): read as a chair in every view; upright tops were sharp cut-offs
   and the cushion timid.
2. Round sphere tops on the uprights, cushion bigger and fatter: reads the same (tops are subtle at seat size); the
   thin bright line in the side view is the slat edge catching light.
3. Tapered the legs for a less-boxy frame — first attempt rotated the leg cylinder about z and tilted the legs
   (check went FAIL 0.545u long); fixed to rotate about y (the cylinder axis), all PASS again.

## Checks (last run)
```
node scripts/object-check.mjs chair --card w1523940 --yaw 0 --budget 3 --size "0.239 0.451 0.239"
## Object chair: length 0.239u (x), height 0.451u (y), depth 0.239u (z); 1 mesh (draw calls), 2516 triangles; about 39 px wide at the learner's seat
Colours as the card shows it: #996633 62.9%, #663333 27.9%, #cc3333 9.2%
  PASS length about 0.239u: 0.239u
  PASS height about 0.451u: 0.451u
  PASS depth about 0.239u: 0.239u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 2516
  PASS colours that show: 3 colours over 1.5%, the second 27.9%
```
`npm test`: content check ok, recipe check ok (0 pairs >= 0.72).

## What still looks wrong
- The side view is a thin flat profile (what a chair side really is); the cushion red still shows there.
- At the seat the chair is only ~39 px wide, so the three slats read as one dark band rather than three separate
  lines; widening the gaps more would eat into the uprights, so I left it.
- No probe angles file written: every tell (slats, cushion) shows from front, three-quarter and back already.