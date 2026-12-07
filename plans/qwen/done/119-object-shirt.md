# Report: 119-object-shirt

## What I changed
`src/effects/pieces/objects/shirt.js` only (the stub). One draw call (`solidProp`), 3816 triangles:
- **Body:** one `G.slab` of an `S.poly` T outline (12 points, corners rounded 0.008u): torso ±0.085u wide to
  shoulders at y 0.371, armpits at 0.28, short sleeves out to ±0.1325u angled down (cuff outer edge
  0.245–0.30), depth 0.019u, bevel 0.2. Bold blue 0x2f6fd6.
- **White stripe** across the chest: `S.roundRect` 0.168 × 0.032u at y 0.2, proud of the front face (z +0.011u).
- **Navy details** (0x17356e): bottom hem band (0.168 × 0.028u at y 0.021) and cuff bands on the sleeve ends,
  all mirrored to the back with `P.mirror(..., 'z')`; back shows stripe + hem, no neck.
- **Neck:** a dark half-disc notch (ellipse 0.045 × 0.042u) on the front top edge only.
Origin bottom-middle, rests on y = 0, centred on x and z. No options (task has no `Opts` line), so only the
plain state was checked.

## What I changed after the first check (measured before/after)
- First build passed all geometry lines; the pictures showed one named defect: the cuff bands started at
  x ±0.113u, covering ~41% of each sleeve's visible span, so the sleeves read as dark stubs. Thinner to
  x ±0.118u (band 0.0145u, just over the 0.014u show threshold): navy share of the card view fell
  14.6% → 13.6% and the sleeves now read blue with a dark cuff tip. No other numbers changed.

## Checks (last run, final geometry)
```
## Object shirt: length 0.265u (x), height 0.373u (y), depth 0.027u (z); 1 mesh (draw calls), 3816 triangles; about 42 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #3366cc 79.1%, #003366 13.6%, #ffffff 7.3%
Colours from the back: #3366cc 83.3%, #003366 9.3%, #ffffff 7.3%
  PASS has something to see: 1 meshes
  PASS length about 0.265u: 0.265u
  PASS height about 0.371u: 0.373u
  PASS depth about 0.027u: 0.027u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 3816
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 13.6%
VERIFY COMPLETE: geometry passed
```
`node scripts/object-verify.mjs "plans/qwen/queue/119-object-shirt.md"`; `node --check` clean. Opened
`.cache/object/shirt/views.png` after both builds.

## Views after the final check
- **Card view:** flat blue T, sleeves angled down, dark round neck notch top middle, white chest stripe,
  dark hem — the tell reads.
- **Three-quarter:** same outline in perspective, stripe and cuffs wrap visibly.
- **Side:** a thin flat slab with the stripe edge showing — right for a laid-flat shirt.
- **Back:** plain blue with stripe and hem mirrored, no neck notch (real T-shirt backs sit higher).
- **From above:** the shirt leaning back, neck notch visible over the front edge.

## What still looks wrong
- The cuff bands are only ~2 px at seat scale (0.0145u); they read mainly as slightly darker sleeve tips.
  Any thicker goes back to sleeves reading dark, so this is the compromise.
- Height 0.373u vs the 0.371u target is the neck shape topping 0.3735u; well inside the 25% bound.