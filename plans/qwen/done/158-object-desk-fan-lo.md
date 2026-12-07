# Report: 158-object-desk-fan-lo

## What I changed
Built `src/effects/pieces/objects/desk-fan-lo.js` (only file touched). One `solidProp` mesh, 1864 triangles:
- base: white #f2f2f2 disc, 0.7 L across (0.37 L u radius), 0.06 H thick, resting on y = 0
- stand: white cylinder rod, ~0.06 L thick, up to 0.55 H (slightly tapered, at z = -0.02 u so the blades clear it)
- cage: grey #8c8c8c torus, R = 0.475 L, facing +z at 0.7 H; 6 thin grey rods (0.0028 u radius) through the hub at 30° steps (12 half-spokes, wheel-like)
- blades: three light-blue #7fb8e0 slab ellipses (0.26 L x 0.13 L, thin slab) 120° apart at radius 0.20 L, inside the cage; white hub disc at the cage middle; white motor box behind (toward -z)

Fixed support: the flat base on y = 0. One measurable feature at the card view: the round grey cage with three blue blades inside it (the tell).

One geometry change after the first check: enlarged the motor box (0.13 L x 0.13 L x 0.28 D -> 0.17 L x 0.17 L x 0.42 D, moved to z = -0.16 D) because it did not read from the back view; back white share went 28% -> 30.3%.

## Where I left the plan, and why
Nowhere.

## Checks (real last lines of `node scripts/object-verify.mjs "plans/qwen/queue/158-object-desk-fan-lo.md"`)
```
## Object desk-fan-lo: length 0.188u (x), height 0.261u (y), depth 0.137u (z); 1 mesh (draw calls), 1864 triangles; about 46 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #66cccc 40.3%, #999999 37%, #ffffff 22.7%
Colours from the back: #999999 35%, #66cccc 34.7%, #ffffff 30.3%
  PASS length about 0.185u: 0.188u
  PASS height about 0.239u: 0.261u
  PASS depth about 0.133u: 0.137u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 4: 1
  PASS triangles at most 8000: 1864
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 37%
VERIFY COMPLETE: geometry passed
```
The task has no option state, so only the plain state exists; I ran the check once before and once after the motor change (same numbers).

## What I see in the views (.cache/object/desk-fan-lo/views.png, opened after the final check)
- card: round grey cage, three blue blades and white hub inside, white stand and base — reads as an electric fan; the tell shows
- three-quarter: cage, blades and the motor edge behind read clearly
- side: thin cage edge on the stand with the white motor box behind — a real desk fan reads like this from the side
- back: cage ring, spokes and the white motor visible behind the hub
- from above: disc base, rod, cage ellipse with blades — fine

## What still looks wrong
- Height is 0.261 u against the nominal 0.239 u (+9%, inside the 25% band): the cage at 0.7 H with R = 0.475 L puts the rim above the nominal top; kept because the brief fixes both the cage centre and its diameter.
- The blades are flat slabs, not pitched; from the side they vanish into the cage plane (a real fan's blades are seen edge-on too).
- The stand sits slightly behind the base's centre (z = -0.02 u) so the blades clear it; from the side it looks a little off-centre, but the origin check passes.