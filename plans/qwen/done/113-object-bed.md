# Report: 113-object-bed

## What the object is made of
`src/effects/pieces/objects/bed.js`, one mesh (1 draw call), 590 triangles, built at 1.06 x 0.292 x 0.53 u:
- **Frame:** a mid-brown wooden base box 0.4 of the height tall on four short legs, running from the headboard to the foot end.
- **Headboard:** a darker brown plank at the -x end, full height, rounded top corners (custom shape, quadratic top arcs), a hair wider than the base.
- **Pillow:** a white soft rounded slab (`G.slab` of a big-radius roundRect, bevel 0.4) lying flat on the base top just off the headboard, 0.2 of the length long.
- **Blanket:** a blue slab over the top from just after the pillow to the foot end, full depth, with side panels hanging 0.15 of the height down both ±z sides.

Silhouette at the card view (yaw 0): a low long frame with a tall rounded-top headboard at the left, a white pillow bump at the head end and a blue blanket over the rest. Fixed support: it rests on y = 0 (legs and headboard). The tell: the white pillow at one end, visible in the card view.

## Checks (real last lines)
`node scripts/object-verify.mjs "plans/qwen/queue/113-object-bed.md"` (no Opts, so the plain state only):

```
## Object bed: length 1.068u (x), height 0.293u (y), depth 0.53u (z); 1 mesh (draw calls), 590 triangles; about 180 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #996633 50.8%, #3366cc 30.6%, #663333 14.3%, #ffffff 4.3%
Colours from the back: #996633 52.7%, #3366cc 31.4%, #663333 11.5%, #ffffff 4.4%
  PASS has something to see: 1 meshes
  PASS length about 1.06u: 1.068u
  PASS height about 0.292u: 0.293u
  PASS depth about 0.53u: 0.53u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.004u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 590
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 30.6%
Pictures: .cache/object/bed/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```

No edits after this run, so this is also the final check. I opened `.cache/object/bed/views.png`:
- **as the card shows it:** low long frame, rounded-top headboard left, white pillow at the head end, blue blanket over the rest — reads as a bed from the side.
- **three-quarter:** same story with depth; headboard, pillow and blanket all visible.
- **side (foot end):** a plain brown foot-end face with the blue blanket edge on top and the legs below — what a bed's foot end really looks like.
- **back:** mirror of the card view, headboard right.
- **from above:** the white rounded pillow and the blue blanket read clearly.

## What still looks wrong
- The pillow is a modest bump at the card view (white 4.3% of pixels); it passes the "second colour at least 4%" rule via the blue, and the tell question only asks that a white pillow is at one end, which it is, but a slightly taller pillow would read stronger.
- No named defect failed a check, so I changed no geometry after the first build (before/after measurements: none needed).