# Report: 207b-snow-build-obj-snow-tray.md

## What I changed
- `src/effects/pieces/objects/snow-tray.js` (only file), after the picture question FAIL ("a flat lid"):
  the old build was a 0.027u-high slab of near-identical wood shades, so from the seat camera (level with
  the object, so the interior can never show) it read as one flat board. Rebuilt so the tray reads from its
  front profile alone:
  - Height raised to 0.033u (+22%, inside the 25% tolerance); length/depth unchanged (0.201 x 0.148u).
  - Bottom board thickened to 0.010u in a darker wood (0x6e4a28) and the four walls set in 0.011u from the
    board edges, so the base plank protrudes as a visible lip and the light walls (0xe0b57e) sit recessed
    between base and rim — three bands, not one slab.
  - Walls are flared trapezoid extrusions (base narrower than top), 0.014u thick, no lid; dark rim ledges
    (0x5a3718, top 30% of height) run along all four top edges, proud of the walls.
  - Pale interior floor (0xecd9ae) inset inside the walls, empty, no lid. One `solidProp` (1 draw call,
    248 triangles).

## Where I left the plan, and why
The interior floor sits 0.023u below the rim (70% of H) rather than "about 0.5 of the height": the seat
camera looks level, so a shallower floor would only make the walls shorter and the front profile flatter.
The floor is plainly visible from above / three-quarter; the front read is carried by the recessed wall
band and rim. No option state was supplied, so only the plain state was verified.

## Checks (paste the real last lines)
```
Object snow-tray: length 0.205u (x), height 0.033u (y), depth 0.152u (z); 1 mesh (draw calls), 248 triangles; about 68 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #666633 46.2%, #cc9966 27.1%, #663333 26.7%
PASS length about 0.201u: 0.205u
PASS height about 0.027u: 0.033u
PASS depth about 0.148u: 0.152u
PASS rests on y = 0: bottom at 0u
PASS draw calls at most 2: 1
PASS triangles at most 8000: 248
PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 30%
VERIFY COMPLETE: geometry passed
```
Probe pictures regenerated with `--dry` (pictures only, not asked): `.cache/probe/w1386500/probe-1.png`
shows the recessed light wall band with end notches between the dark base and dark rim in all three frames.

## What I see in the render
- as the card shows it: dark base plank, recessed light wall band, dark rim on top — a shallow container
  profile, not a flat lid.
- three-quarter / side: same three bands, wall recess and flare visible.
- back: same as front.
- from above: clearly an open rectangular tray — four walls, dark rim all round, pale empty floor inside.

## What still looks wrong
From a level camera the interior floor is necessarily hidden behind the front wall (true of any real tray
at this height); the tray-ness is carried by the front profile and shows fully from above. The watcher
still needs to ask the picture questions with a model.
