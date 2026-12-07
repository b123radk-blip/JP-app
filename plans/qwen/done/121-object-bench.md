# Report: 121-object-bench

## What the object is made of
`src/effects/pieces/objects/bench.js`, one `solidProp` (1 draw call, 1780 triangles):
- **Seat:** 3 full-length (0.795u) rounded wooden slats (`P.row` along z) at 0.5 of the height (y 0.2255u), gaps between them you can see through; light wood `0xb5793f`.
- **Backrest:** 2 full-length slats from ~0.6 to 0.95 of the height, leaning back 0.07 rad (tops toward -z), each placed just in front of its support; darker wood `0x7a4a26`.
- **Two black metal side frames** (`0x26262c`) at the ends, each shaped like the bench side: front leg to a seat rail, seat rail under the slats, leaning back support to full height, and an armrest on a short post.

Silhouette at the card view (yaw 0): a low horizontal seat line and two back slats above it on two dark end frames — the gaps let the backdrop through, so it reads as slats, not a board. Fixed support: rests on y = 0 (bottom at -0.008u from the slat bevel). One measurable feature: the backrest of slats — the probe's `tell` at the card view.

## Where I left the plan, and why
Nowhere. One geometry change: the first verify passed everything except the colour rule (2 colours; it wants 3, second >= 4%). I split the wood into a lighter seat tone and darker back tone (before: #996633 82.8% / #333333 17.2%, FAIL; after: #663333 63% / #cc6633 19.7% / #333333 17.2%, PASS). No other file touched.

## Checks (last run, `node scripts/object-verify.mjs "plans/qwen/queue/121-object-bench.md"`, plain state)
```
## Object bench: length 0.795u (x), height 0.452u (y), depth 0.257u (z); 1 mesh (draw calls), 1780 triangles; about 130 px wide at the learner's seat
Colours as the card shows it: #663333 63%, #cc6633 19.7%, #333333 17.2%
  PASS length about 0.795u: 0.795u
  PASS height about 0.451u: 0.452u
  PASS depth about 0.265u: 0.257u
  PASS rests on y = 0: bottom at -0.008u
  PASS centred on its origin (x and z): middle at x 0u, z -0.011u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1780
  PASS colours that show (3 or more, the second at least 4%): 3 colours over 1.5%, the second 19.7%
VERIFY COMPLETE: geometry passed
```
(The task has no options, so only the plain state exists.)

## Views (opened after the final check)
- **as the card shows it:** wooden slatted seat and two back slats on two black end frames — reads as a bench.
- **three-quarter:** armrest and leaning back clear.
- **side:** bench-side profile: leg, seat rail, leaning back support, armrest on its post.
- **back:** slats and frames, the seat slats' top faces visible.
- **from above:** three seat slats with gaps, two back slats behind.

## What still looks wrong
Nothing measured. Minor: the bottom is -0.008u below 0 (slat bevel), inside tolerance; the armrest welds slightly into the back support (a joined frame, not a fault a viewer sees).