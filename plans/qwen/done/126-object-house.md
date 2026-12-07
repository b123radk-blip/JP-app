# Report: 126-object-house

## What I changed
`src/effects/pieces/objects/house.js` (only file): a small house seen from the front (+z), resting on y = 0, centred on
x and z, real size 8 x 6.5 x 8 m = 4.24 x 3.445 x 4.24 u. Two draw calls:
1. **Shell**: cream walls (0xf2e4bd, box 3.9 x 1.895 x 3.9 — walls 0.55 of the height), a dark-red (0x8f2a24) triangular
   roof prism — `G.slab` of a rounded triangle (base y 1.78 u overlapping the walls, apex y 3.445, base 4.24 u wide)
   extruded 4.24 u along z so the gable ends face front and back and the roof sticks ~0.17 u past the walls — and a
   brick (0xc06a45) chimney with a cap on the right slope at x 1.0, top y 3.44.
2. **Front details**: brown door (0x7a4a26) 0.66 wide from the ground to 0.35 of the height (y 1.206) with a gold knob
   (0xd9a520, r 0.035) near its right edge; two pale-blue (0xbfe3f2) square windows either side (x ±1.2, y 1.15, glass
   0.60 square on a white 0.74 sash) with white cross frames standing 0.025 u proud of the wall. The same windows are
   mirrored to the back (P.mirror 'z') and a window sits on each side wall; no door there.

## Rounds (look-and-fix)
1. First build FAILED "rests on y = 0: bottom at -0.025u". Measured, not guessed: the detail mesh's lowest vertex was at
   -0.025 u — the window sashes, because `winZ(L(1.2), winY)` passed already-scaled values into a helper that applies
   `L()` again (double scaling put the windows at y ~0.1 instead of 1.15). Fixed by passing raw numbers (`winZ(1.2, 1.15)`).
   Before: bottom -0.025 u. After: bottom 0 u, all checks PASS.
2. Looked at the five views: the card view read as a house (door + knob, two cross-windows under a triangular roof,
   chimney), but the roof slab's bevel 0.08 made thin pointed eave flaps stick out past the gable corners in every view.
   Named defect (outline messy at the eaves) -> roof bevel 0.08 -> 0.04. Before: pointed wing-like flaps at both eave
   corners (card, three-quarter, side views). After: a modest even eave overhang, outline clean.

## Checks (last run, real lines)
```
## Object house: length 4.186u (x), height 3.44u (y), depth 4.24u (z); 2 meshes (draw calls), 1070 triangles; about 188 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcccc 48.3%, #993333 32.7%, #663333 7.2%, #ccccff 5.5%, #ffffff 4.4%, #cc6633 1.8%
Colours from the back: #ffcccc 56.4%, #993333 33.3%, #ccccff 5.6%, #ffffff 4.4%, #cc6633 0.2%
  PASS has something to see: 2 meshes
  PASS length about 4.24u: 4.186u
  PASS height about 3.445u: 3.44u
  PASS depth about 4.24u: 4.24u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1070
  PASS colours that show (3 or more, the second at least 4% of the object): 6 colours over 1.5%, the second 32.7%
VERIFY COMPLETE: geometry passed
```
(No `Opts` in the task, so one plain state; `node --check` clean; `npm test` ends without FAILED.)

## What I see in the render (.cache/object/house/views.png, after the last edit)
- **as the card shows it**: cream walls, brown door with a gold knob, two pale-blue windows with white cross frames,
  dark-red triangular gable roof, brick chimney on the right slope. The tell (roof over door and windows) reads.
- **three-quarter**: same, with depth; eaves overhang evenly.
- **side**: the roof plane with its eave overhang, one window on the side wall; no door (as built).
- **back**: two windows, no door, chimney peeks over the ridge.
- **from above**: ridge line, two roof planes, chimney near the ridge.

## What still looks wrong
- The knob is near the door's right edge (how real doors are), while the brief's phrase "a small gold knob in the
  middle of the front wall" could also be read as the knob dead-centre; I kept the realistic placement.
- The side view is plain (one window, no door) — intentional: the door belongs to the front.