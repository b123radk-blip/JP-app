# Report: 082-object-shoe

## What I changed
Only `src/effects/pieces/objects/shoe.js` (the stub). The shoe is built from three `solidProp` meshes (3 draw calls):

1. **Body** (one mesh): the dark sole (`0x33332e`, a slab of the side outline: flat bottom, toe tip curling up, a
   taller heel block at the back) merged with the brown upper (`0x8a5426`, a slab of the side profile: low rounded
   toe, top line sloping up from toe to a flat-topped ankle collar at the back, heel corner rounding down).
2. **Accents** (one mesh): the cream toe cap (`0xe8d8b0`, a small slab resting on the sole line over the toe front),
   a dark flattened ellipsoid for the ankle opening (`0x121212`), and a thin cream torus as the padded rim.
3. **Laces** (one mesh): four rows of eyelets along the instep with white criss-cross tubes (`0xfaf6ee`) and small
   dark eyelet cylinders (`0x2a2a2e`), all merged.

Sizes are side-profile `THREE.Shape` outlines pushed out along z with `G.slab`, so the side view — the view a child
knows — is the real silhouette.

## Where I left the plan, and why
Nowhere. One deliberate detour worth knowing about: a large slab bevel (0.25-0.28) breaks `ExtrudeGeometry`'s
triangulation on the concave instep-to-ankle region — the side view showed a triangular hole through the upper
(sky through the shoe; I raycast the scene to confirm it was a real hole, not shading). Bevel 0.2 is clean. Any
future object with a concave outline should keep slab bevels at or below ~0.2.

## Checks (paste the real last lines of each)
`node --check src/effects/pieces/objects/shoe.js` — silent (OK).
`npm test` — ends:
```
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
`node scripts/object-check.mjs shoe --card w1523940 --yaw 0 --budget 3 --size "0.34 0.15 0.13"` (last run):
```
## Object shoe: length 0.344u (x), height 0.14u (y), depth 0.122u (z); 3 meshes (draw calls), 4744 triangles, 6 colours
  PASS length about 0.34u: 0.344u
  PASS height about 0.15u: 0.14u
  PASS depth about 0.13u: 0.122u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.004u, z 0u
  PASS draw calls at most 3: 3
  PASS more than one colour: 6 (a sole, laces, a collar, windows: parts read by their colour)
```

## What I see in the render (six rounds of look-and-fix; each view one line)
- **as the card shows it:** reads as a lace-up shoe — brown upper, white laces on the instep, cream toe cap and
  collar rim, dark sole. Early rounds had a triangular hole through the upper (the bevel bug above) and the laces
  floating like beads; both fixed.
- **three-quarter:** clean shoe profile; the opening and laces show on the sloped top.
- **side (heel end):** a rounded brown heel with the cream rim on top — the weakest view, it reads as the back of a
  boot/shoe rather than a shoe alone; the slab is a constant depth so the heel does not taper. Acceptable.
- **back (mirrored profile):** reads as a shoe; laces and toe cap show.
- **from above:** clearly a shoe — dark circular opening with the cream rim, criss-cross laces, cream toe.
- Faults left: none the check names; the heel-end view and the slightly "pancake" collar rim are the softest parts.

Committed as `a2a0abb` (object) — report committed next. Not pushed.