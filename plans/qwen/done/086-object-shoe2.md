# Report: 086-object-shoe2

## What I changed
`src/effects/pieces/objects/shoe2.js` (only file): a lace-up shoe from the side, toe +x, outer side +z, resting on y = 0.
Three draw calls (3 `solidProp`s in a Group):
1. **Sole** (near-black 0x24262c, roughness 0.9): a dark `G.slab` plate along the whole length (S.poly outline, y 0..~0.03)
   plus a higher rounded heel block (`S.roundRect`, x -0.17..-0.085, up to y ~0.058) at the back.
2. **Upper** (brown 0x8a5a33, roughness 0.6): a 13-point `S.poly` side profile — low rounded toe, the top line sloping
   up from toe to an ankle collar at the back, rounded back corner — as a `G.slab` 0.11 u deep, bevel 0.12. Plus the
   foot opening: a tan padded rim (`G.torus` laid flat, 0xc9a06a) and a dark squashed sphere (0x17181c) sunk into the collar.
3. **Details** (roughness 0.7): a cream toe cap (0xe6dcc4, `S.poly` slab 0.12 u deep so it stands slightly proud of the
   upper at the toe), and the laces — 4 points along the instep raised ~0.007 u above the top line, pure-white
   (0xffffff) criss-cross tubes r 0.013 u spanning the full width (hw 0.052), small dark eyelets (r 0.0075 u) at each
   end, and a white knot (squashed sphere + short tube) at the front.

## Rounds (look-and-fix)
1. First build: read as a shoe in the side/card views; laces were thin dark dashes and the toe-to-ankle line too straight
   (end-on view boxy). -> more profile points for a rounded toe and a curved top line; thicker laces.
2. Laces read white; toe cap was small and low. -> bigger cap wrapping the toe front; lace r 0.0095.
3. Toe cap now shows; eyelets a bit blobby. -> lace r 0.0085 so the white cross shows more.
4. Dark opening was only a hint from the side. -> raised the rim torus and opening 0.003 u so the dark shows over the
   collar silhouette. Re-checked picture: dark slit visible at the collar in the side view.
5. **Probe round** (goal "its laces show" FAILED twice — at seat size the laces were tiny dark-tipped specks, white share
   1.2%): replaced `P.laces` with inline laces — pure white, tube radius 0.0085 -> 0.013 u (0.026 u thick, over the
   0.014 u line guideline), raised ~0.007 u above the instep so the white breaks the top silhouette, and widened to the
   full shoe width (hw 0.046 -> 0.052) so the cross covers the top. First try used `P.laces` with r 0.014 and its
   eyelets came out r 0.018 — big black dots that swallowed the white; so the eyelets are now decoupled at r 0.0075.
   Added a white knot at the front. White share went 1.2% -> 7%; every view shows the laces.

## Checks (last run, real lines)
```
## Object shoe2: length 0.352u (x), height 0.16u (y), depth 0.13u (z); 3 meshes (draw calls), 5962 triangles; about 57 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #996633 51.5%, #333333 30%, #ffcccc 7.7%, #ffffff 7%, #cc9966 2.2%, #000033 1.5%
Colours from the back: #996633 51.8%, #333333 30.1%, #ffcccc 7.5%, #ffffff 6.7%, #cc9966 2.3%, #000033 1.6%
  PASS has something to see: 3 meshes
  PASS length about 0.34u: 0.352u
  PASS height about 0.15u: 0.16u
  PASS depth about 0.13u: 0.13u
  PASS rests on y = 0: bottom at 0.002u
  PASS centred on its origin (x and z): middle at x 0.004u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 5962
  PASS colours that show (3 or more, the second at least 4% of the object): 6 colours over 1.5%, the second 30%
```

## What I see in the render (.cache/object/shoe2/views.png, opened after the last change)
- **as the card shows it:** a brown lace-up shoe: dark sole, a thick white lace band with small dark eyelets standing
  proud along the instep, cream toe cap, dark slit at the padded collar. Reads as a shoe; the laces are the first thing
  you notice.
- **three-quarter:** same, with depth; the white zig-zag of the cross shows on the top; the sole plate and heel block
  read as one dark base.
- **side:** this tile is the end-on view along x; a rounded brown slab on the dark sole with the tan rim on top and the
  white lace ends at the edge — the weakest view, inherently slab-like (the slab has uniform depth), but not one of the
  probe's three views.
- **back:** the mirrored profile; reads as a shoe from the other side, laces white on both sides.
- **from above:** clearest: dark oval foot opening with padded rim, bold white criss-cross laces with small eyelets,
  cream toe.

## What still looks wrong
- The end-on view (tile 3) is a rounded slab — a uniform-depth `G.slab` cannot taper at the toe; only fixable with a
  multi-slab or lathe construction, which I left for the budget.
- From a dead side view the cross still collapses into a white band with eyelet dots; the probe's front and three-
  quarter views show the zig-zag, and the band itself is now thick white, so the laces read there too.