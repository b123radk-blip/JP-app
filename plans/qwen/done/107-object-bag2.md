# Report: 107-object-bag2

## What I changed
Only `src/effects/pieces/objects/bag2.js` (replaced the grey box stub). The object is a soft shoulder bag built from
three solidProps (3 draw calls, under the budget of 3):

- **body** (solidProp 1): `G.slab(S.roundRect(0.212u, 0.082u, 0.03u), 0.07u, 0.3)` — a soft rounded-rectangle tan
  leather slab (`#A9743F`), resting on y = 0.
- **strap** (solidProp 2): ONE thin tube arch (`G.tube`, r = 0.004u ≈ 0.04 of the bag width) through 8 points leaving
  both top corners and rising to a smooth rounded apex ~0.171u — a long thin shoulder strap, not a short handle.
- **flap** (solidProp 3): a darker brown rounded panel (`#7A4A22`) covering the top half of the front at +z, a thin
  cream stitch line (`#F2E6BC`, r = 0.0028u) tracing its edge, and one small gold buckle cylinder (`#E8B84B`) in its
  middle.

## Rounds (look-and-fix)
1. First build: strap read as a short thick lunchbox **handle**, flap covered nearly the whole front, stitch line too
   thick. Fixed: taller + thinner strap, flap shrunk to the top half, thinner stitch.
2. Second build: strap apex was a sharp **pointed peak** (shopping-bag hook). Fixed: 8 evenly-spaced points for a
   rounded arch, apex lowered a little.
3. Third/final build: thinned the strap tube to 0.004u so it reads as a thin shoulder strap. Opened all five views.

## Checks (last real run)
```
## Object bag2: length 0.212u (x), height 0.171u (y), depth 0.084u (z); 3 meshes (draw calls), 2264 triangles; about 69 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #996633 59.9%, #663333 27.2%, #ffffcc 10.5%, #ffcc33 2.4%
Colours from the back: #996633 100%
  PASS length about 0.212u: 0.212u
  PASS height about 0.159u: 0.171u
  PASS depth about 0.08u: 0.084u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2264
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 27.2%
```
All PASS. `node --check` clean.

## What I see in the render (each of the five views)
- **as the card shows it**: a tan rounded bag with a darker flap, gold buckle and cream stitching on the front, and a
  thin strap arching high above — reads as a shoulder bag.
- **three-quarter**: same, with the flap and buckle standing proud of the body; strap still clearly a shoulder strap.
- **side**: small rounded body with the strap looping up; the gold buckle pokes out on the near side. Reads as a bag.
- **back**: plain tan rounded body with the strap arch behind it — correct, the real back is plain.
- **from above**: rounded body with the flap band and buckle, strap arcing over. Reads fine.

## What still looks wrong
- The brief's "rising in a long arch to **twice the bag height** above it" cannot coexist with the `--size` target
  (0.159u tall, ±25% → ≤0.199u). A strap arcing to twice the body height would make the object ~0.35u tall and fail the
  height check. I prioritised the numeric size (height 0.171u, PASS) and made the strap as tall/thin as the budget
  allows, so it reads as a long thin shoulder strap rather than a handle. If Opus wants a truly taller arch, the size
  target has to grow.
- The strap is a round tube, not a true flat band (a slab extruded along the arch); at seat size it reads as a strap
  either way, so I kept the tube to stay at 3 draw calls.
- No angles file written: the tells (strap arch, flap, buckle) all show from the front and three-quarter.