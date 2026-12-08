# Report: 169b-hataraku-build-obj-crate

## What the object is made of
One mesh (1 draw call, 144 triangles), `src/effects/pieces/objects/crate.js`:
- body: box 0.29 x 0.20 x 0.24, wood `#b07a44`, bottom on y = 0;
- lid: three boards 0.31 x 0.04 x 0.08 each with 0.01 gaps between them, `#c89a5c`, bottom at y 0.20, overhanging the body 0.01 on every side (overall 0.31 x 0.24 x 0.26 at the lid);
- four corner posts 0.03 x 0.03 x 0.20 standing proud 0.01 at the body's four corners, their outer faces flush with the lid's edge, dark wood;
- two braces 0.025 wide x 0.012 thick crossing the front face corner to corner, `#c89a5c`, each end pulled in 0.019 so its cut corner clears the lid; the upper brace rides 0.012 further out so the two cross stacked (a real crate nails one over the other) instead of interpenetrating at the crossing;
- saw marks: two thin dark strips (0.28 x 0.002 x 0.004) along the lid's front and back edges, on its top face.

## The one change beyond the brief, with measured before/after
The check buckets colours to 6 steps per channel: the brief's post colour `#8a5a30` quantises to the same bucket as the
body `#b07a44` (`#996633`), so only two colours showed and the colour goal failed. I darkened the posts (and the saw
strips) to `#7a4a26`, which buckets to `#663333`, still dark wood. Geometry untouched between the two runs.
- before: `FAIL colours that show ...: 2 colours over 1.5%, the second 35.8%` — `#996633 64.2%, #cc9966 35.8%`
- after: `PASS colours that show ...: 3 colours over 1.5%, the second 35.8%` — `#996633 48.2%, #cc9966 35.8%, #663333 16%`

## Last check lines (`node scripts/object-verify.mjs "plans/qwen/queue/169b-hataraku-build-obj-crate.md"`)
```
## Object crate: length 0.31u (x), height 0.242u (y), depth 0.274u (z); 1 mesh (draw calls), 144 triangles; about 51 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #996633 48.2%, #cc9966 35.8%, #663333 16%
Colours from the back: #996633 67.3%, #663333 16.6%, #cc9966 16.2%
  PASS has something to see: 1 meshes
  PASS length about 0.29u: 0.31u
  PASS height about 0.24u: 0.242u
  PASS depth about 0.24u: 0.274u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.007u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 144
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 35.8%
VERIFY COMPLETE: geometry passed
```
(The task has no `Opts` line, so there is only the plain state to verify.)

## What I see in the views (`.cache/object/crate/views.png`, opened after the clean run)
- as the card shows it: the tell reads — flat overhanging lid on top, dark upright posts at both corners, light X of braces on the front face.
- three-quarter: lid boards, corner posts and the X all read; the lid's plank gaps show on the top edges.
- side: three lid boards with gaps on top, posts at the near and far edges; the stacked brace shows as a thin light slat standing proud of the front edge (see below).
- back: plain body with the posts at the edges and the lid band — a crate's back is plain, as intended.
- from above: three lid boards with the two gaps and the thin saw-mark strips along the front and back edges, the X on the front below.

## What still looks wrong / left for Opus
- Depth is 0.274u, not the brief's "0.26 u deep at the lid": the upper of the two stacked braces rides 0.012 proud of
  the lower one (0.014 past the lid's front edge), so from the side view a thin slat stands proud of the front edge.
  It is within the 25% size tolerance and reads as a nailed slat, but if the brief insists the lid is the deepest part,
  the crossing would need a notch (one brace split in two) or thinner braces.
- The saw marks are two continuous thin dark strips, not individual notches: at the seat the object is only ~51 px wide,
  so notches under ~0.014u would vanish; the strips read as saw lines along the lid's edges from above.
- Post colour is `#7a4a26` instead of the brief's `#8a5a30` (the bucket collision above); visually still dark wood.