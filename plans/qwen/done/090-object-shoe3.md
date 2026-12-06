# Report: 090-object-shoe3

## What I changed
Only `src/effects/pieces/objects/shoe3.js` (rebuilt the stub) plus `plans/qwen/objects/out/shoe3-angles.json` (fair-angle
note for the laces detail) and this report. No scene, no other file.

The shoe is one merged mesh (`solidProp`, 1 draw call, ~5190 triangles):
- **sole**: `G.slab(S.poly(...))` dark `#26221f`, flat bottom, top line rising toward the heel (a wedge / heel block),
  a small toe lift at the front;
- **upper**: `G.slab(S.poly(...))` brown `#8a5a34`, low rounded toe, top line sloping up to a rounded ankle collar at
  the back with a dip at the throat;
- **toe cap**: cream `#e9dcc4` slab wrapping the front, a shade wider than the upper so it shows on both sides;
- **opening**: dark squashed dome on the top back + tan padded-rim torus around it;
- **laces**: `P.laces` white criss-cross over the instep (r 0.009u) with dark eyelet studs at the sides.

Rounds of look-and-fix: round 1 exposed a rim bug (`G.torus(...)` places at x,y,z then I called `.rotateX` on the
already-translated geometry, swinging the rim out to z=0.136; fixed by rotate-then-translate). Round 2: heel sole
thicker, deeper throat dip, opening smaller (it read as a handle blob in profile). Round 3: rounder heel curve, bigger
darker opening so it shows from three-quarter and above; final round boldened the laces slightly.

## Where I left the plan, and why
Nowhere — object done. All object-check lines PASS.

## Checks (last lines of the final run)
```
PASS length about 0.34u: 0.337u
PASS height about 0.15u: 0.143u
PASS depth about 0.13u: 0.125u
PASS rests on y = 0: bottom at 0u
PASS centred on its origin (x and z): middle at x -0.001u, z 0u
PASS draw calls at most 3: 1
PASS triangles at most 8000: 5190
PASS colours that show (3 or more, the second at least 4% of the object): 6 colours over 1.5%, the second 38%
```
Colours as the card shows it: #996633 (upper) 48.7%, #333333 (sole) 31.5%, #ffcccc (cap) 8.2%, #cc9966 (rim) 5.3%,
#000000 (opening) 4.6%, #ffffff (laces) 1.6%.

## What I see in the views (`.cache/object/shoe3/views.png`, opened after the last change)
- as the card shows it: reads as a lace-up shoe — dark wedge sole, brown upper rising to the ankle, cream toe cap,
  white lace band with black eyelets along the top.
- three-quarter: reads as a shoe; the dark opening is only a subtle patch from here.
- side (end-on down x): a tall brown wall — the collar silhouette dominates; unavoidable for a flat slab end-on, the
  tell does not depend on this view.
- back: same profile as the card view, reads as a shoe.
- from above: laces criss-cross clear, dark opening oval with the tan rim plain.

## What still looks wrong
- The end-on ("side") view is boxy: a slab cannot taper the heel, so the collar reads as a wall from straight down the
  shoe's length. Acceptable; every viewing angle a person sees a shoe from is covered.
- The opening is subtle at the seat from the card view (hidden behind the collar edge, as on a real shoe at eye level);
  it reads from above/three-quarter. The laces are thin at 56 px (~3 px lines), so I wrote
  `plans/qwen/objects/out/shoe3-angles.json` (`"its laces show"`: yaw 30, tilt 40 — where a person really sees laces).