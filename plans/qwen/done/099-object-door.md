# Report: 099-object-door

## What I changed
`src/effects/pieces/objects/door.js` only (the stub). Three draw calls in a Group:
- **frame** (1 solidProp): cream posts and a top (0.045 u wide, 0.048 u deep) plus, only when `opts.open > 0.5`, a
  near-black slab behind the frame standing in for the dark room inside.
- **leaf** (1 solidProp, in a `leaf` group hinged at x = -Wo/2, `rotation.y = open * 1.85` so it swings inward -z):
  warm-brown slab 0.375 x 0.995 u with four raised panels (lighter rounded slab + darker proud inset), mirrored to
  both faces with `P.mirror`.
- **fittings** (1 solidProp, same leaf group): gold knob (rose + stem + ball) on both faces at hand height (y 0.55,
  right side), three dark hinge barrels on the hinge edge.

## Where I left the plan, and why
Nowhere — the object is complete. Notes for the watcher:
- The **side view is a thin cream sliver** with a small gold dot: that is physically what a door in its frame looks
  like from dead side (the frame post is deeper than the leaf), and the tell questions are asked from front /
  three-quarter / back-three-quarter, so I did not chase it. I did not write an `angles` file (no part question failed).
- In the **open state** the bounding box grows (length 0.562, depth 0.39, centre off) because the leaf sticks out —
  expected for a swung door, not a size fault. The open-state back view is mostly the dark slab (the "room" is
  between that camera and the door); front and three-quarter reads are the ones that matter there.

## Checks (paste the real last lines of each)
`node scripts/object-check.mjs door --card w1523940 --yaw 0 --budget 3 --size "0.477 1.06 0.053"`:
```
## Object door: length 0.477u (x), height 1.06u (y), depth 0.066u (z); 3 meshes (draw calls), 6800 triangles; about 77 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #663300 30.6%, #996633 28.3%, #ffcccc 25.7%, #cc9933 15.2%, #ffcc33 0.3%
Colours from the back: #663300 30.6%, #996633 28.3%, #ffcccc 25.7%, #cc9933 15.1%, #ffcc33 0.3%
  PASS length about 0.477u: 0.477u
  PASS height about 1.06u: 1.06u
  PASS depth about 0.053u: 0.066u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 6800
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 28.3%
```
`--opts '{"open":1}'`: all size/mesh/colour goals PASS; the size FAILs (depth 0.39) are the swung leaf, as above.
`npm test`: 87 pass, 0 fail; `content check ok: 855 cards`; `recipe check ok`.

## What I see in the render (three rounds of look-and-fix)
- Round 1 (`.cache/object/door/views.png`): front and three-quarter read as doors, but the panels were solid light
  rectangles (the "rings" were solid slabs hiding the dark insets), the back was all black (the dark doorway slab was
  coplanar with the leaf's back and z-fought over everything), the side was a bare white stick, bottom at -0.002.
  Fixed: proud dark insets on both faces, doorway slab moved and shrunk to the opening, frame depth 0.048, knob
  bigger.
- Round 2: all numbers PASS but the back was still 85% black — from behind, the dark slab sits between that camera
  and the door. Fixed by only building the slab when `open > 0.5` (the task wants the dark doorway only when open;
  shut, the door covers the opening anyway). Front/back colour shares are now identical (mirrored leaf).
- Round 3 (final picture above): as the card shows it — a four-panel brown door in a cream frame with a gold knob,
  unmistakable; three-quarter — the same, with depth; side — a thin cream frame line with the gold knob dot (see
  notes); back — the mirror of the front, knob on the left, panels both sides; from above — the door top and frame
  read. Open state: a big dark doorway with the leaf swung in at the left — reads as "door open".

## Faults left
Nothing measured. The side view staying a sliver is the one honest weakness (real geometry); the open-state back
view being dark is a consequence of the dark-room slab.