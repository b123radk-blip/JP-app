# Report: 200b-busy-build-obj-letters (object `letters`, card w1519290)

## What the object is made of

`src/effects/pieces/objects/letters.js`, one mesh / **1 draw call** (budget 2), 204 triangles.

- Five cream slabs (`0xf3ead6`), each `0.148u` long (x) and `0.101u` deep (z), `0.0076u` thick, laid flat one on
  another with a `0.0025u` gap: the stack is `0.0505u` tall (task asks 0.048u).
- The four sheets underneath are `0.008u` smaller in x and z than the top one, so the top sheet's edge **steps out**
  over the slab below it (the named detail) — it reads in the card view on the left end and from above.
- A thin grey line (`0x9c968a`, `0.0014u` tall, standing `0.0012u` out) along the top edge of every sheet on the front
  **and** back face: the five paper edges of the tell. Measured at the card view (Show 2.5): the grey share of the
  object's pixels is 13.3%, so the lines really show; at Show 1 each line is ~1 px, which is the thinnest a 0.0025u
  gap can be at this size.
- The top sheet is turned **8°** about y against the one under it.
- A red band (`0xd03040`) `0.012u` wide at x 0: one strip along the top face and the same strip down the front and
  back edges to the ground, each standing `0.0025u` out of the paper. It crosses the top face and the front edge, and
  from above you see its straight edge across the turned top sheet (the other named detail).

Sizes measured: length 0.161u (ask 0.159), height 0.053u (ask 0.048), depth 0.121u (ask 0.111), bottom on y = 0,
centred on x and z. All within the 25% the task allows (the extra height and depth are the band standing off the paper).

## Last check (`node scripts/object-verify.mjs plans/qwen/queue/200b-busy-build-obj-letters.md`)

```
## Object letters: length 0.161u (x), height 0.053u (y), depth 0.121u (z); 1 mesh (draw calls), 204 triangles; about 57 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffcc 79.3%, #999999 13.3%, #cc3333 7.4%
Colours from the back: #ffffcc 81.6%, #999999 10.9%, #cc3333 7.5%

  PASS has something to see: 1 meshes
  PASS length about 0.159u: 0.161u
  PASS height about 0.048u: 0.053u
  PASS depth about 0.111u: 0.111u -> 0.121u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 204
  PASS colours that show: 3 colours over 1.5%, the second 13.3%
VERIFY COMPLETE: geometry passed
```

(The task has no `Opts:`, so there is one plain state; the verify ran once, on the geometry above.)

Views opened: `.cache/object/letters/views.png` at Show 2.5 (all five), plus my own renders at yaw 0 tilt 10, yaw 25
tilt 55 and yaw 40 tilt 20. The card view reads as a stack of flat sheets tied with a red band; from above the top
sheet's 8° turn and the band's straight edge across it both show.

## What I changed and why (measured before / after)

1. **First build was 3.7x too tall in y** (check said `height 0.209u`, ask 0.048): I had written the slab and band y
   positions in metres-scale numbers without the `L()` (u) scaling, so only the x and z numbers were scaled. After
   scaling every y: height 0.209u -> 0.053u, PASS. This also removed the picture's first defect — the slabs looked
   like separate shelves floating far apart.
2. **Band too far to one side and not a band**: first at x +0.035u it read as a small red square on the front face
   (red 2.5-2.7% of the pixels). Moved to x 0, made it a strip along the top face plus strips down the front and back
   edges, each standing 0.0025u off the paper: red share 2.5% -> 7.4%, and the band now crosses the top face and the
   front edge as the task asks.
3. I tried a closed loop (a fourth strip under the sheets, lifting them 0.0025u off the ground) — red 8.7%, but from
   the side it drew a red rectangle *around* the stack instead of a band on it, and it pushed the height to 0.056u.
   Dropped it; the open band (top + front + back, down to the ground) is what a bundle tied with a band looks like.

## What still looks wrong

- The grey paper-edge lines are the thinnest thing here: at the learner's seat the object is ~57 px wide and each line
  is ~1 px, so the "five lines" tell is carried mostly by the shading between the sheets rather than by crisp grey
  lines. A thicker line would fight the 0.0025u gap the task fixes, so I left it.
- From a pure side view (yaw 90) the band's two edge strips are seen edge-on and read as two thin red bars with a gap
  between them; the card view and three-quarter are the views the tell is asked in, and both are fine.
- Nothing else: the outline is a plain stack (which is what paper is), no floating or sunk parts, bottom on y = 0.