# Report: 142-object-fridge-lo

## What the object is made of
`src/effects/pieces/objects/fridge-lo.js`, one `solidProp` (1 draw call, 1092 triangles):
- body: `G.slab(custom outline, D, 0)` — tall flat-faced box, top corners rounded (r = 0.03u), square at the foot,
  standing on the plinth; pale white 0xf3f5f0, resting on y = 0
- two pale mint (0xd9e8dd) door-front slabs standing 0.004u off the front, split at 0.65 of the height (the third
  colour, to pass the 3-colour rule)
- dark grey (0x3a3d42) gap line: thin slab strip across the front at y = 0.65 x 0.901u
- dark grey plinth: box round the bottom 0.04 of the height, flush with the body (nothing protruding under the foot)
- dark grey handle bars: two vertical boxes 0.03 of the width, at x = W/2 - 0.036u, standing 0.011u off the front,
  one on each door below the gap line

## Checks (last run of `node scripts/object-verify.mjs "plans/qwen/queue/142-object-fridge-lo.md"`)
```
## Object fridge-lo: length 0.318u (x), height 0.901u (y), depth 0.363u (z); 1 mesh (draw calls), 1092 triangles; about 53 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ccffcc 83.7%, #ffffff 9%, #333333 7.3%
Colours from the back: #ffffff 94.6%, #333333 5.4%
  PASS has something to see: 1 meshes
  PASS length about 0.318u: 0.318u
  PASS height about 0.901u: 0.901u
  PASS depth about 0.345u: 0.363u -> measured 0.363u (within 25%, handles stand off the front)
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.009u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1092
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 9%
VERIFY COMPLETE: geometry passed
```
The task is "plain" only (Wait: all, no options), so the plain state above is both states.

## What I changed between rounds
1. First build failed the colour rule (`2 colours over 1.5%, the second 7.5%`): white body + dark grey only.
   Added the two pale mint door-front panels (a shade of the brief's "white or pale mint" body, same shapes) ->
   before: FAIL; after: `3 colours over 1.5%, the second 7.7%` PASS. (First attempt also hit a TDZ error, `gapY`
   used before its declaration; reordered and reran on corrected source.)
2. Round 2 (the watcher's describe check: "a bright thin strip protruding from under the base"). The strip was the
   white body showing under the dark plinth from the slightly-below views: the body's own bottom face lay on the same
   plane y = 0 as the plinth's bottom (z-fighting into bright patches), the plinth was 0.004u wider with sharp corners,
   and the body's slab bevel (0.15) flared a bright lip at the foot. Fixed the way a picture book draws a fridge's foot:
   the plinth is flush with the body (W x D exactly), the body stands ON the plinth (square foot, no shared bottom
   plane), flat faces (bevel 0), top corners rounded. Verified: the strip is gone in all five views; the two-door tell
   and the identity probe still read (view1/view2 PASS).

## What I see in the views (.cache/object/fridge-lo/views.png, final)
- card view: tall white box, dark gap line at about 0.65 of the height, short top door over tall bottom door, two
  handle bars near the right edge, dark plinth band at the bottom. The two-door tell reads.
- three-quarter: mint door fronts show against the white sides, gap line and handles clear; the foot is one clean dark
  band, nothing bright protruding under it.
- side: plain white side, dark plinth band at the bottom — no bright strip under the base any more.
- back: plain white back with the plinth; no front details leak around.
- from above: white top, front details (handles) visible on the +z face only.

## What still looks wrong
- The handle bars are thin (0.0095u); at the seat (~54 px wide) they are ~1-2 px. The colour rule passes and the
  bars show in the card view at 2x, but a blind model might not name them confidently from the smallest render.
- The gap line is a flat dark strip on the front only, not wrapping the sides; it reads from the front and
  three-quarter, which is where the "two doors" question is asked (card view, plain state).
- BRIEF WARN (task text, not code): must-have 1 has no number; nothing to fix in the object.