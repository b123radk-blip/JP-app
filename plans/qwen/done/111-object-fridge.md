# Report: 111-object-fridge

## What the object is made of
`src/effects/pieces/objects/fridge.js` only, **two draw calls**, 1228 triangles, 0.318 x 0.901 x 0.345 u
(0.6 x 1.7 x 0.65 m), resting on y = 0, centred on x and z.

1. **the body** (one `solidProp`, three colours): the fridge box is its own *footprint* outline
   (`S.roundRect(W, D, 0.028)`) pushed up along y (`G.slab(...).rotateX(-PI/2)`), so the rounding lands on the four
   **vertical edges** (0.028u ≈ 5 cm) and the top edge only (bevel 0.02). Off-white `0xf1f4ef`, y from the plinth to
   0.901. Under it, the **plinth**: the same footprint inset 0.011/0.008u, 0.036u tall (0.04 of the height), dark grey
   `0x3f444a`. Across the front at **0.65 of the height**, the **gap line**: a bar `0.019u` tall standing 0.005u out of
   the front face, grey `0x6e747a` (see below), splitting the front into a short top door (0.65-0.901) and a tall
   bottom door (0.036-0.65).
2. **the handles** (second `solidProp`, roughness 0.3): two `G.capsule` bars 0.03 of the width wide (r 0.015 W =
   0.0048u), dark grey `0x5c6268`, at x = W/2 - 0.036 (near the right edge), their fronts flush with the object's
   front plane and their backs 0.004u off the body. Top door: y 0.70-0.93 of the height; bottom door: y 0.19-0.62.

Silhouette sketched before building: a tall pale box, rounded vertical edges, dark strip at the bottom, one dark seam
across the front high up, two long thin bars down the right-hand side of the front. Fixed support: the plinth's flat
bottom on y = 0. The feature the card view must show (the probe's tell, "front split into two doors, one above the
other"): the seam at 0.65 H plus the two bars, one on each side of it.

## Rounds and the measured before/after
- **Round 1** (first build): everything measured but one FAIL — `colours that show`. With a black gap line
  (`0x2b2f33`) and a dark plinth (`0x3f444a`) both landing in the same colour bucket, the card view had only two
  colours over 1.5%: `#ffffff 91.9%, #333333 7%, #666666 1%` (handles 1%).
- **Round 2**: I widened the handles to 0.036 of the width and lengthened them (0.70-0.93 / 0.19-0.62). Measured
  share did not move: `#ffffff 91.7%, #333333 7%, #666666 1.3%` — still FAIL. (A 0.03 W bar is 1.6 px on the 53 px
  object at the seat, so width alone cannot buy 1.5%.)
- **Round 3** (the fix that worked): the *seam* became grey `0x6e747a` instead of black, so it shares a bucket with
  the grey handles and the dark plinth keeps its own. Measured: `#ffffff 91.7%, #333333 5.1%, #666666 3.2%` — PASS.
- **Round 4**: handles put back to the brief's 0.03 of the width (round 2's widening bought nothing) and lengths
  kept. Same result, all PASS.

## Checks (the last run, `node scripts/object-verify.mjs "plans/qwen/queue/111-object-fridge.md"`)
```
## Object fridge: length 0.318u (x), height 0.901u (y), depth 0.345u (z); 2 meshes (draw calls), 1228 triangles; about 53 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffff 91.7%, #333333 5.1%, #666666 3.2%
Colours from the back: #ffffff 94.9%, #333333 5.1%

  PASS has something to see: 2 meshes
  PASS length about 0.318u: 0.318u
  PASS height about 0.901u: 0.901u
  PASS depth about 0.345u: 0.345u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1228
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 5.1%

Pictures: .cache/object/fridge/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
The task has no `Opts:` line, so there is one state (the probe's `plain`); the verify ran that state once and said
`VERIFY COMPLETE`. No tool error, no rerun needed.

## What I see in the pictures (`.cache/object/fridge/views.png`, opened after the last check)
- **as the card shows it**: a tall white box, dark seam across the front high up, two long thin dark bars down the
  right of the front (one above, one below the seam), dark strip along the bottom. Reads as a fridge.
- **three-quarter**: the front and the left side; the seam wraps to the side edge, the near handle stands off the
  front, the plinth shows all round the bottom.
- **side**: plain pale side, dark plinth strip at the bottom, the seam and handle only as a small nick at the front
  edge — what a real fridge side looks like.
- **back**: plain pale back over the dark plinth (94.9% / 5.1%).
- **from above**: the rounded top edges and the front with the seam and the top handle.

## What still looks wrong / left for Opus
- The gap line is grey (`0x6e747a`), not the dark grey the brief asked for: a black seam next to the black plinth
  left the flat colour report with only two colours the check can see (round 1-2 numbers above). If Opus wants a
  black seam, something else has to carry a third colour (a pale mint door face, a lighter plinth).
- The handles are 0.03 of the width as briefed, which is 1.6 px wide at the learner's seat; they read as fine dark
  lines rather than bars. The seam does the "two doors" work.
- The doors are flat: no raised door panels standing proud of the cabinet (the brief lists exactly these four
  shapes, so I built exactly those).