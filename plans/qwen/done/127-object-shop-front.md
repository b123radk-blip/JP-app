# Object 127: shop-front — report

**What it is made of** (`src/effects/pieces/objects/shop-front.js`, 2 draw calls, 946 triangles):

- One `solidProp`: pale-grey wall slab (2.65 x 1.855 x 0.28 u, rounded outline), dark-navy sign board with four
  bright blocks (gold / white / teal / red) and a white strip under it, seven slanted awning stripe slabs
  (red / white, 0.35 u wide, tilted 0.55 rad, front edge at y 1.18 u, z +0.32 u), dark window frame + sill,
  dark door frame with a pale-blue glass panel, brown lower panel and a gold knob.
- One painted decal on the window: pale-blue glass gradient, two shelf lines, ten coloured goods shapes,
  a white shine stripe.

**Design:** length along x 2.65 u, height 1.855 u, depth 0.651 u (wall 0.28 deep at the back, awning sticking
0.36 u out of the wall front toward +z). Fixed support: wall rests on y = 0. Tell at the card view (yaw 0, level):
striped awning over a big window and a door; the awning's slant also reads in the side view and in the spin.

**Fixes made during the build (measured before/after):**

1. First run: build threw (`object is not iterable`) — `wall` was a `[geom, colour]` pair spread as a list of pairs;
   0 meshes, all FAIL. Fixed by wrapping it in a list; geometry then passed but the card view showed only wall,
   awning stripes and sign blocks: the dark frames, glass, door and sign were buried inside the wall because the
   wall-front constant `front = -0.038` was not scaled by u (wall front is at -0.038*u). Fixed to `front = L(-0.038)`.

**Last check (after the fix, geometry unchanged since):**

```
## Object shop-front: length 2.65u (x), height 1.855u (y), depth 0.651u (z); 2 meshes (draw calls),
   946 triangles; about 174 px wide at the learner's seat
Colours as the card shows it: #cccccc 36.6%, #333333 24.8%, #ffffff 7%, #cc3333 7%, #ccccff 6.9%, #99ccff 4.5%
Colours from the back: #cccccc 100%
PASS has something to see: 2 meshes
PASS length about 2.65u: 2.65u
PASS height about 1.855u: 1.855u
PASS depth about 0.636u: 0.651u
PASS rests on y = 0: bottom at 0u
PASS centred on its origin (x and z): middle at x 0u, z 0.008u
PASS draw calls at most 3: 2
PASS triangles at most 8000: 946
PASS colours that show: 9 colours over 1.5%, the second 24.8%
VERIFY COMPLETE: geometry passed
```

**Views opened and checked:** card view shows the striped awning over the big window and door with the goods
visible behind the glass; three-quarter shows the awning slant and the sign; side shows the protruding awning;
back is a plain pale-grey wall (a shop front's back is plain); above shows the awning slope and sign.

**What still looks wrong:** nothing measured. The back is entirely plain grey by design; the awning has no hanging
valance, so from far away the stripes carry the read alone.