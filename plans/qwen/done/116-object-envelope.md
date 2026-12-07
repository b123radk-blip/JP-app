# Report: 116-object-envelope

## What I changed
Only `src/effects/pieces/objects/envelope.js` (the stub replaced). One draw call (`solidProp`, glow 0.12),
1064 triangles, real size 0.122u x 0.064u x 0.003u resting on y = 0:

- **body**: cream `G.slab(S.roundRect(0.122u, 0.064u, 0.002u, 0, 0.032u), 0.0022u deep, bevel 0.25)` - a thin flat
  slab, wider than tall, standing upright, front face at z = +0.0011u.
- **flap**: two thin grey `G.box` lines, 0.005u wide and 0.0008u deep, from just inside the top corners
  (+-0.056u, 0.060u) meeting in a V at (0, 0.0288u) - 0.55 of the height down from the top - lying on the +z face
  0.0003u proud of it (ends buried in the body so nothing floats).
- **heart seal**: `G.slab(heartShape(), 0.0007u, 0)` scaled to 0.017u x 0.015u, red, centred on the V point
  (0, 0.0288u), covering the meeting of the two lines.
- **stamp**: red square 0.0183u (0.15 of the width) on a white rounded border square 0.004u wider each side,
  top-right corner with a 0.005u margin to the edges, standing 0.0007u and 0.0012u proud of the face.
- **back** (-z): plain cream paper; the brief puts every detail on +z, and the back of a real envelope is the plain
  side, so no `P.mirror`.

Sketch before building: card-view silhouette = a flat cream rectangle; fixed support = its bottom edge on y = 0;
the one measurable feature at the card view (yaw 0, level) = the grey V seam meeting at a red heart 0.55 of the
height down, with the red-and-white stamp in the top-right corner - the tell question ("a V-shaped flap on its
front") is answered by that outline, and the identity question's spin shows the same face plus the plain back.

## Where I left the plan, and why
Nowhere. One geometry change between the two builds, below.

## Checks
`node --check src/effects/pieces/objects/envelope.js` - no output.

`node scripts/object-verify.mjs "plans/qwen/queue/116-object-envelope.md"` - the task has no `Opts:` line, so
object-verify runs the `plain` state only; there is no option state to check. Last run, on the geometry in the
file:

```
## Object envelope: length 0.122u (x), height 0.064u (y), depth 0.003u (z); 1 mesh (draw calls), 1064 triangles; about 68 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffcc 83.9%, #999999 6.9%, #cc3333 5.3%, #ffffff 3.9%
Colours from the back: #ffffcc 100%

  PASS has something to see: 1 meshes
  PASS length about 0.122u: 0.122u
  PASS height about 0.064u: 0.064u
  PASS depth about 0.003u: 0.003u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.001u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1064
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 6.9%

Pictures: .cache/object/envelope/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```

`npm test`: `content check ok: 855 cards`, `recipe check ok`, no failed tests.

The one geometry change, with measured before/after: the white stamp border was 0.0022u thick - below the skill's
line-read threshold for a Show 3.5 object (0.014/3.5 = 0.004u), about 1 px at the learner's seat, and its pixel
share 1.9%. Widened to 0.004u: share 3.9%, the border now reads as a border in the card view; every other number
above is identical to the first build's. The views were opened after the last check.

## What I see in the render (`.cache/object/envelope/views.png`, opened after the last check)
- **as the card shows it**: a flat cream rectangle with the grey V flap from the top corners meeting at a red heart
  at mid height and the red stamp with its white border top-right. Reads as a letter envelope; this is the tell view.
- **three-quarter**: the same face turned, the V, heart and stamp intact with the paper's thin depth showing.
- **side**: edge on - a thin pale slab with the stamp's red edge showing; a real envelope has no other side view.
- **back**: plain cream rectangle, as the brief wants (details on +z only).
- **from above**: the front at an angle, V, heart and stamp still reading.

Nothing else looks wrong. The only open risk is the identity question's spin: at t = 4.9 (220 deg of the 8 s turn)
the plain back faces the camera in that strip, but the same strip's t = 0.05 and t = 0.85 frames show the V flap and
stamp square-on and three-quarter, which is what separates envelope from book / napkin / ticket.