# Report: 207b-snow-build-obj-snow-tray.md

## What I changed (round 3)
- `src/effects/pieces/objects/snow-tray.js` (only file), after the picture question FAIL ("a flat lid",
  then "a book"): the round-2 build had three plain horizontal bands -- dark rim, light wall, dark base --
  which from the level seat camera is exactly a book seen edge-on (covers + pages). The wall band is now
  broken up vertically, so the front profile reads as a framed plank-walled container, not a slab or a book:
  - Dark vertical plank seams (0.0045u wide, standing 0.002u proud of the wall, tilted to follow the wall
    flare) on all four walls: 4 on each long wall, 2 on each short wall.
  - Dark corner posts (0.018u square, full wall height) at the four corners, breaking the horizontal bands
    at both ends of the front profile.
  - Wall colour lightened (0xe8c07e -> 0xe8c07a family, seams/posts 0x4a2c12, base 0x7a5230) for stronger
    contrast against the dark rim and base. Dimensions, flare, rim band (top 30% of height, all four edges),
    pale empty interior floor, and the base lip are unchanged.
- First attempt at this had the front/back rim boxes built with wall thickness instead of length W (a small
  square at x=0 floating over the wall); caught in the zoomed front view and fixed before verifying.

## Where I left the plan, and why
The interior floor still sits 0.023u below the rim (70% of H) rather than "about 0.5 of the height": the seat
camera looks level, so a shallower floor would only make the walls shorter and the front profile flatter.
The floor is plainly visible from above / three-quarter; the front read is carried by the plank seams,
corner posts and rim. No option state was supplied, so only the plain state was verified. The live probe
model server was not answering locally, so the probe was re-run `--dry` (pictures only) in both still and
spinning forms; the watcher still needs to ask the picture questions with a model.

## Checks (paste the real last lines)
```
Object snow-tray: length 0.205u (x), height 0.033u (y), depth 0.152u (z); 1 mesh (draw calls), 440 triangles; about 68 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #666633 41.9%, #333300 33.9%, #ffcc66 24.1%
Colours from the back: #666633 41.9%, #333300 33.9%, #ffcc66 24.1%
  PASS has something to see: 1 meshes
  PASS length about 0.201u: 0.205u
  PASS height about 0.027u: 0.033u
  PASS depth about 0.148u: 0.152u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 440
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 33.9%
VERIFY COMPLETE: geometry passed
```
Probe pictures regenerated with `--dry` (pictures only, not asked):
`.cache/probe/snow-tray-r3/probe-1.png` (still) and `.cache/probe/snow-tray-r3-spin/probe-1.png` (spinning):
dark rim, light planks divided by dark vertical seams, dark corner posts, protruding base -- a planked
rectangular tray from front and three-quarter, no book-like page block.

## What I see in the render
- as the card shows it: dark rim on top, light plank wall with vertical dark seams and dark corner posts,
  medium-brown base lip protruding below -- a shallow container profile, not a flat lid or a book.
- three-quarter / side: same plank-and-post framing on every wall, flared silhouette.
- back: same as front.
- from above: clearly an open rectangular tray -- four walls, dark rim all round, pale empty floor inside.

## What still looks wrong
From a level camera the interior floor is necessarily hidden behind the front wall (true of any real tray
at this height); the tray-ness is carried by the front profile and shows fully from above. The watcher
still needs to ask the picture questions with a model (local model server was not answering).
