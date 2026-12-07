# Report: 129-object-potted-flower

## What I changed
`src/effects/pieces/objects/potted-flower.js` (the stub, replaced) and nothing else.

The object, in one draw call (budget 3):
- **Pot**: terracotta-orange lathe cup (r 0.027 bottom tapering to 0.045 top), 0.0837 tall = 0.35 of the 0.239 height, with a slightly wider rim band (0.045) over the 0.0415 body and a flat close at rim height.
- **Soil**: dark brown flat cylinder (r 0.034, 0.010 thick) inside the rim, top peeking just above the rim close.
- **Stem**: green slim cylinder from the soil (y 0.077) up to 0.203 = 0.85 of the height, a shade thinner at the top.
- **Leaves**: two green flattened ellipsoids on the stem, outer tips angled up (one low on -x at y 0.106, one higher on +x at y 0.139).
- **Flower head** at the stem top facing +z: 8 bright pink flattened-ellipsoid petals around a yellow centre disc, tips 0.0235 from the head centre = 0.047 across ≈ 0.45 of the 0.106 width.

One named-defect fix round (measured before -> after):
- The yellow centre disc showed only **0.1%** of pixels because the petal inner ends (z front 0.00875) covered the disc at z 0.004 (front 0.007). Moved the disc to z 0.010, radius 0.0085 -> 0.0095: yellow now **3.1%**.
- The dark brown soil was invisible (not listed, < 1.5%) behind the closed rim face. Raised the soil 0.002 (y centre 0.080 -> 0.082, thickness 0.008 -> 0.010): dark soil now shows **2.1%**.

## Where I left the plan, and why
Nowhere.

## Checks (last run, `node scripts/object-verify.mjs "plans/qwen/queue/129-object-potted-flower.md"`)
```
## Object potted-flower: length 0.089u (x), height 0.227u (y), depth 0.09u (z); 1 mesh (draw calls), 4448 triangles; about 22 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc6633 64.9%, #669933 10.4%, #ff6699 10.4%, #339933 9.1%, #ffcc33 3.1%, #333333 2.1%
Colours from the back: #cc6633 65.2%, #ff6699 11.4%, #339933 10.8%, #669933 10.5%, #333333 2.1%
  PASS length about 0.106u: 0.089u
  PASS height about 0.239u: 0.227u
  PASS depth about 0.106u: 0.09u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 4448
  PASS colours that show (3 or more, the second at least 4% of the object): 6 colours over 1.5%, the second 10.4%
VERIFY COMPLETE: geometry passed
```
No options state for this task, so one state was checked.

## What I see in the render (final `.cache/object/potted-flower/views.png`)
- **as the card shows it**: pink flower with a yellow centre on a green stem with two leaves, coming out of a terracotta pot with dark soil at the rim. Reads as a flower in a pot.
- **three-quarter**: same, pot round, both leaves and the flower head clear.
- **side**: the flower head edge-on (pink petals as a small vertical stack, thin yellow sliver), leaves as green ellipsoids in profile; the pot taper reads. Correct for a real flower seen from the side.
- **back**: mirror of the card view (petals read from behind too); soil shows.
- **from above**: pot opening with dark brown soil inside, stem and leaves rising, pink petals and yellow centre.

## What still looks wrong
- The yellow centre is small at seat scale (3.1% of pixels); it reads in the 1.5x pictures but at 22 px it is a dot. I left it as specified (0.45-width head with petals around a centre disc) rather than enlarging the disc past what the brief asks.
- Height 0.227 vs 0.239 nominal (petal tips) and width 0.089 vs 0.106: inside the 25% tolerance; the pot is narrower than the full width so the object never exceeds its footprint.