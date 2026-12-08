# Report: 169b-hataraku-build-obj-crate

## What the object is made of
One mesh (1 draw call, 144 triangles), `src/effects/pieces/objects/crate.js`:
- body: box 0.29 x 0.20 x 0.24, wood `#b07a44`, bottom on y = 0;
- lid: three boards 0.31 x 0.04 x 0.08 each with 0.01 gaps between them, `#c89a5c`, bottom at y 0.20, overhanging the body 0.01 on every side (overall 0.31 x 0.24 x 0.26 at the lid);
- four corner posts 0.045 (x) x 0.03 (z) x 0.20 standing proud 0.01 at the body's four corners, their outer faces flush with the lid's edge, dark wood `#6f4220` (round 2: 0.03 -> 0.045 wide, see below);
- two braces 0.025 wide x 0.012 thick crossing the front face, `#c89a5c`, each end stopping 0.004 short of the post's inner face so the X is framed by the posts; the upper brace rides 0.012 further out so the two cross stacked (a real crate nails one over the other) instead of interpenetrating at the crossing;
- saw marks: two thin dark strips (0.28 x 0.002 x 0.004) along the lid's front and back edges, on its top face.

## The one change beyond the brief, with measured before/after
The check buckets colours to 6 steps per channel: the brief's post colour `#8a5a30` quantises to the same bucket as the
body `#b07a44` (`#996633`), so only two colours showed and the colour goal failed. I darkened the posts (and the saw
strips) to `#7a4a26`, which buckets to `#663333`, still dark wood. Geometry untouched between the two runs.
- before: `FAIL colours that show ...: 2 colours over 1.5%, the second 35.8%` — `#996633 64.2%, #cc9966 35.8%`
- after: `PASS colours that show ...: 3 colours over 1.5%, the second 35.8%` — `#996633 48.2%, #cc9966 35.8%, #663333 16%`

## Round 3: "the corner posts show" FAILED again at seat size — posts made bolder
The watcher's round-2 probe (card view, `plans/qwen/objects/out/crate-r2-view1/probe-3.png`) asked "Are there upright
posts at the corners of the box?" and the model answered "no" once ("flat panel sides, no vertical posts") and "yes"
once; wanted "yes". On a 2x close-up the posts DO show — they are there but too small at the learner's seat.
- Fair-angle question: on a real crate the corner posts are the frame — a person notices them from the front straight
  away, so no `crate-angles.json`; the part had to get bigger and bolder.
- Changes: post section 0.045 -> **0.06 wide along x** (~20% of the face, what a real crate's framing is; it grows
  inward from the corner so the outer face stays flush with the lid's edge and the size is unchanged), depth
  0.03 -> **0.035** (now standing 0.005 proud of the body instead of 0.01; the lid still overhangs it by 0.005),
  colour `#6f4220` -> **`#5c3316`** so it stays apart from the body's shading even in the corner's dark tone.
  The braces follow the posts' new inner face automatically (`bl` is computed from `POSTW`).
- `node scripts/object-verify.mjs` after the change:
```
## Object crate: length 0.31u (x), height 0.242u (y), depth 0.274u (z); 1 mesh (draw calls), 144 triangles; about 51 px wide at the learner's seat
Colours as the card shows it: #996633 38.2%, #663300 32.1%, #cc9966 29.7%   (posts were #663333 24.4%, now 32%)
Colours from the back: #996633 52%, #663300 31.9%, #cc9966 16.2%
  PASS length about 0.29u: 0.31u   PASS height about 0.24u: 0.242u   PASS depth about 0.24u: 0.274u
  PASS rests on y = 0   PASS centred on its origin   PASS draw calls at most 3: 1   PASS triangles at most 8000: 144
  PASS colours that show (3 or more, the second at least 4%): 3 colours over 1.5%, the second 32.1%
VERIFY COMPLETE: geometry passed
```
- Views opened (`.cache/object/crate/views.png`): as the card shows it, the two posts are now heavy dark upright bands
  at the face's left and right edges with the light X framed between them — about 10 px wide at the 51 px seat, twice
  the round-2 sliver. Three-quarter, side and back show them at the corners too; the dark share is ~32% from every
  side. Nothing else changed.

## Round 2: the picture question "the corner posts show" FAILED, and what I changed
The watcher's probe (round 1, card view, `plans/qwen/objects/out/crate-r1-view1/probe-3.png`) asked "Are there upright
posts at the corners of the box?" and the model answered "no" once ("a plain crate with cross planks and a top board")
and "yes" once. Before editing I checked the picture and the geometry:
- the posts were there and not occluded (y 0..0.20, the lid starts at 0.20), but at the brief's 0.03 section a post is
  a tenth of the 0.29 length, and it stands at the extreme corner where the shading is already darkest; at the seat the
  whole crate is 51 px wide, so the post was a ~5 px dark sliver on top of an already dark corner. Nothing about it
  broke the outline: its outer faces were exactly flush with the lid's edge, so the silhouette ran straight from the
  ground to the lid and gave the post away only as a tint.
- the question is fair (the brief asks for corner posts and the tell names them), so the part had to be made to read:
  **wider** (0.03 -> 0.045 along x, growing inward from the corner so the outer face stays flush with the lid's edge),
  **a stronger colour** (`#7a4a26` -> `#6f4220`, still dark wood, still bucketing apart from the body), and the braces
  now stop 0.004 short of each post's inner face, so the X is framed by the posts instead of the posts being cut by the
  brace tips.

`node scripts/object-verify.mjs` after the change (geometry untouched otherwise):
```
## Object crate: length 0.31u (x), height 0.242u (y), depth 0.274u (z); 1 mesh (draw calls), 144 triangles; about 51 px wide at the learner's seat
Colours as the card shows it: #996633 43.4%, #cc9966 32.1%, #663333 24.4%   (posts were 16%)  Colours from the back: #996633 59.6%, #663333 24.2%, #cc9966 16.2%
  PASS has something to see: 1 meshes
  PASS length about 0.29u: 0.31u      PASS height about 0.24u: 0.242u      PASS depth about 0.24u: 0.274u
  PASS rests on y = 0: bottom at 0u   PASS centred on its origin: middle at x 0u, z 0.007u
  PASS draw calls at most 3: 1        PASS triangles at most 8000: 144
  PASS colours that show (3 or more, the second at least 4%): 3 colours over 1.5%, the second 32.1%
VERIFY COMPLETE: geometry passed
```

What the views show after it (`.cache/object/crate/views.png`, opened): as the card shows it, the two dark posts are
clear upright bands at the front face's left and right edges with the light X between them; three-quarter shows the
near post as a column with its own front and side faces; the side and back views show the posts at both edges too (the
dark share is 24% from every side, so the tell is not front-only); from above the lid boards and saw strips still read.

## Last check lines (round 1, before the change above; `node scripts/object-verify.mjs "plans/qwen/queue/169b-hataraku-build-obj-crate.md"`)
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
- Post colour is `#5c3316` instead of the brief's `#8a5a30` (the bucket collision above, darkened further in rounds 2
  and 3); visually still dark wood.
- The post section is `0.06` wide along x and `0.035` deep instead of the brief's `0.03` (round 3). Reason and
  measurements above: at 0.03 the post was invisible to the picture question from the card view, at 0.045 the answer
  was still split. The post still stands at the corner, y 0..0.20, its outer face flush with the lid's edge, and the
  crate's overall size is unchanged (0.31 x 0.242 x 0.274).