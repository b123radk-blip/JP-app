# Report: 198b-soap-build-obj-soap.md

## What I changed
`src/effects/pieces/objects/soap.js` only (one draw call, `solidProp`), plus this report.

The object is a **rounded-rectangle pink slab standing on y = 0**, 0.24u long (x), 0.16u tall, 0.08u deep, front
toward +z. Three parts in one mesh:
- the slab: `G.slab(S.roundRect(0.24, 0.16, r 0.035), 0.08, bevel 0.2)` in pink `#ef8fa8` — the bevel rounds the
  front and back edges, the roundRect rounds the four corners of the outline;
- the tell: a pale pink oval `#fbd9e5`, 0.15 x 0.076u (`absellipse`, curveSegments 16), flat on the middle of the
  front at z = 0.042 (0.002u proud of the front face, so it never sinks in);
- the highlight: a white `#fdf6f2` rounded band 0.185 x 0.016u along the top edge of the front (0.1 of the slab's
  height), also 0.002u proud.

The back is plain pink (real bars are), so the object still reads from one of the six sides.

## Where I left the plan, and why
Nowhere. One geometry change after the first clean check: the oval's outline was faceted at the default 6 curve
segments (visible as a hexagonal edge in the card view). Before: 804 triangles, `#ffcccc` 23%. After (`curveSegments: 16`
on the oval): 1044 triangles, `#ffcccc` 24%, oval edge smooth. All size/placement numbers unchanged.

## Checks
`node scripts/object-verify.mjs "plans/qwen/queue/198b-soap-build-obj-soap.md"` (last run, unchanged source since):

```
## Object soap: length 0.24u (x), height 0.16u (y), depth 0.086u (z); 1 mesh (draw calls), 1044 triangles; about 58 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ff9999 67.9%, #ffcccc 24%, #ffffff 8.1%
Colours from the back: #ff9999 100%

  PASS has something to see: 1 meshes
  PASS length about 0.24u: 0.24u
  PASS height about 0.16u: 0.16u
  PASS depth about 0.08u: 0.086u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.003u
  PASS its own place and turn are zero: a scene can set it safely
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 1044
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 24%

Pictures: .cache/object/soap/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```

(No `Opts:` in the task, so there is only the plain state; nothing was paired.) `npm test` ends
`recipe check ok`, no FAILED.

## What I see in the render (`.cache/object/soap/views.png`, five views)
- **as the card shows it:** a pink rounded bar, clearly longer than tall, with a pale oval across the middle and a
  white band along the top edge — reads as a bar of soap, not a box.
- **three-quarter:** same three parts, the oval still oval and centred; the slab's rounded corners show.
- **side:** a narrow rounded pink slab with the oval and the white band edge-on at the front — no stray geometry.
- **back:** plain pink rounded rectangle (meant; the back is undecorated).
- **from above:** the pink top with the white band and the top of the oval across the front edge.

## Inspection
Not run: this is an object task with no scene, no card and no plan; `object-verify.mjs` is its check, and it passes
every line above. Nothing is left looking wrong to me. The one thing a blind question might catch is that the oval is
one shade paler than the slab (`#fbd9e5` on `#ef8fa8`, 24% of the card view's pixels), which is the brief's detail, not
a fault.
