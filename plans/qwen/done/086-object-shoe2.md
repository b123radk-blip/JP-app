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
   upper at the toe), and `P.laces` — 4 points along the instep, white criss-cross tubes (0xf5f0e4, r 0.0085 u) with dark
   eyelets at each end.

## Rounds (look-and-fix)
1. First build: read as a shoe in the side/card views; laces were thin dark dashes and the toe-to-ankle line too straight
   (end-on view boxy). -> more profile points for a rounded toe and a curved top line; thicker laces.
2. Laces read white; toe cap was small and low. -> bigger cap wrapping the toe front; lace r 0.0095.
3. Toe cap now shows; eyelets a bit blobby. -> lace r 0.0085 so the white cross shows more.
4. Dark opening was only a hint from the side. -> raised the rim torus and opening 0.003 u so the dark shows over the
   collar silhouette. Re-checked picture: dark slit visible at the collar in the side view.

## Checks (last run, real lines)
```
## Object shoe2: length 0.352u (x), height 0.16u (y), depth 0.13u (z); 3 meshes (draw calls), 5534 triangles; about 57 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #996633 54.9%, #333333 31.8%, #ffcccc 8.2%, #cc9966 2.4%, #000033 1.6%, #ffffcc 1.2%
  PASS has something to see: 3 meshes
  PASS length about 0.34u: 0.352u
  PASS height about 0.15u: 0.16u
  PASS depth about 0.13u: 0.13u
  PASS rests on y = 0: bottom at 0.002u
  PASS centred on its origin (x and z): middle at x 0.004u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 5534
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 31.8%
```

## What I see in the render (.cache/object/shoe2/views.png, opened after the last change)
- **as the card shows it:** a brown lace-up shoe: dark sole, white laces with dark eyelets along the instep, cream toe
  cap, dark slit at the padded collar. Reads as a shoe.
- **three-quarter:** same, with depth; the sole plate and heel block read as one dark base.
- **side:** this tile is the end-on view along x; a rounded brown slab on the dark sole with the tan rim on top — the
  weakest view, inherently slab-like (the slab has uniform depth), but not one of the probe's three views.
- **back:** the mirrored profile; reads as a shoe from the other side (laces and cap stand proud on both sides).
- **from above:** clear shoe: dark oval foot opening with padded rim, white criss-cross laces, cream toe.

## What still looks wrong
- The end-on view (tile 3) is a rounded slab — a uniform-depth `G.slab` cannot taper at the toe; only fixable with a
  multi-slab or lathe construction, which I left for the budget.
- The white laces read as a white band with dark dots at seat size (~57 px); the criss-cross is clearer from above than
  from the side.