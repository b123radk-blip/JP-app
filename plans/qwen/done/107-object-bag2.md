# Report: 107-object-bag2

## What I changed
Only `src/effects/pieces/objects/bag2.js`. The object is a soft shoulder bag built from three solidProps
(3 draw calls, at the budget of 3):

- **body** (solidProp 1): `G.slab(S.roundRect(0.212u, 0.082u, 0.03u), 0.07u, 0.15)` — a soft rounded-rectangle tan
  leather slab (`#A9743F`), resting on y = 0. Bevel cut from 0.3 to 0.15 this round: at 0.3 the bevel shrinks the
  front face's outline by ~0.015u, so things mounted on the front (flap top, strap ends) sat on the rounded bevel
  instead of on the leather, and the strap's lower ends floated in front of the rounded top edge.
- **strap** (solidProp 2): ONE thin flat band (tube r = 0.004u, flattened to 0.004u thick in z, ~0.008u wide =
  0.04 of the bag width) leaving the two top corners (x = +/-0.085u, on the front face near the rounded corners)
  and rising in a wide, low arch (0.17u wide vs 0.09u tall) to a 0.16u apex — a shoulder strap, never a handle.
  Built at local z = 0, flattened with `scale.z = 0.5`, THEN moved with `position.z = fz`.
- **flap** (solidProp 3): a darker brown rounded panel (`#7A4A22`, 0.0049u proud) on the top half of the front, a
  fine cream stitch line (`#F2E6BC`, r = 0.002u, closed loop) round its edge, and one gold button (`#E8B84B`,
  r = 0.009u) in its middle. The stitch and the button crown the flap edge by under a pixel at view scale, so at
  the sides the flap reads as a dark panel edge with a fine stitch on it — no pale or gold stud poking out.

## Rounds (look-and-fix)
1. (earlier) strap read as a short thick handle; flap too big; stitch too thick. Fixed over three builds.
2. **Watcher re-review, failure 1 — "the strap rises from the back corners over the top instead of leaving the
   bag's top corners."** Two causes found and fixed: (a) the band's points were baked at z = fz and then the mesh
   was scaled `scale.z = 0.5`, which scales about the mesh origin and dragged the whole band to z = fz/2, i.e.
   INSIDE the body, so the ends hid behind the top edge and the arch looked like it grew out of the back of the
   top; (b) the arch was narrow (half-width 0.04u on a 0.106u half-body), so it never touched the corners and
   read as a radio handle. Now: band built at z = 0, flattened, moved to the front face; arch spans corner to
   corner and is wider than tall; the body bevel cut so the ends land on the front face instead of floating on
   the bevel.
3. **Watcher re-review, failure 2 — "a side stub: a small pale-gold cylindrical protrusion on the right side
   near the top, attached to nothing."** The side view's pale sliver was the stitch tube and the proud gold
   button seen edge-on at the front edge. Fixed: the flap edge is now the side cue (a dark strip 0.0049u proud),
   and the stitch and button protrude by <0.001u (under a pixel at seat scale), so the side shows leather, then
   the dark flap edge, then a hairline of stitch — all attached. Pixel-scanned the side view to confirm the pale
   band is now a sub-pixel crown on the dark flap edge.
4. Final build: opened all five views (front, three-quarter, side, back, above) plus 3x zooms of side/front/
   three-quarter/above. All read as a soft shoulder bag.

## Checks (last real run)
```
## Object bag2: length 0.212u (x), height 0.16u (y), depth 0.076u (z); 3 meshes (draw calls), 2280 triangles; about 69 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #996633 71.6%, #663333 21.8%, #ffffcc 5.2%, #ffcc33 1.3%
Colours from the back: #996633 100%
  PASS has something to see: 3 meshes
  PASS length about 0.212u: 0.212u
  PASS height about 0.159u: 0.16u
  PASS depth about 0.08u: 0.076u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.003u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2280
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 21.8%
```
All PASS. `node --check` clean. (The gold button shows at 1.3% — under the report's 1.5% line but plainly a gold
dot in the front and three-quarter views; the rule needs 3 colours over 1.5% and there are 3.)

## What I see in the render (each of the five views)
- **as the card shows it**: a tan rounded bag; ONE thin strap leaving both top corners in a wide low arch; a
  darker flap on the top half of the front with a cream stitch line round it and one gold button in its middle.
- **three-quarter**: same, the flap panel and button standing proud of the leather; strap still a thin shoulder
  strap; the button's rim facets are visible up close but invisible at seat size.
- **side**: rounded tan body; the strap a thin line rising from the front top corner, attached; the front edge
  shows the dark flap strip with a hairline of stitch on it. No stray stud.
- **back**: plain tan rounded body with the strap arch rising behind it — correct, the real back is plain.
- **from above**: rounded body, the flap band and button on the front slope, the strap arcing corner to corner.

## What still looks wrong
- The brief's strap "rising in a long arch to **twice the bag height** above it" cannot coexist with the
  `--size` target (0.159u tall, ±25% → ≤0.199u): twice the body height above the bag would make the object
  ~0.25u tall and fail the height check. The arch rises ~0.09u (about one body height) over a 0.17u span, which
  is the tallest thin arch that fits; if Opus wants the literal twice-height arch, the size target must grow.
- The strap is a flattened tube, not a slab extruded along the arch; at seat size it reads as a flat band either
  way, and the tube keeps the object at 3 draw calls.
- No angles file offered, so none written: the tells (corner-leaving strap arch, flap + stitch + button) all
  show from the front and three-quarter.