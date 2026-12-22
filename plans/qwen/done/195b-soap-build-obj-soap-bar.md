# Report: 195b-soap-build-obj-soap-bar

## What I changed (round 3)
Only `src/effects/pieces/objects/soap-bar.js`. The watcher probe read it as "a pink eraser": three thin box
tabs floating just above a thin inset top slab, on a hard rounded block. Rebuilt so it reads as soap:
- Body kept at 0.058 x 0.037 u footprint, corner radius 0.008 u, height 0.0174 u, resting on y = 0; bevel
  lowered 0.28 -> 0.15 so the front face is a flat pink slab, not a pillowy loaf. No separate top slab any more
  (it read as a lid, especially from the side).
- Ridges are now true raised bars: capsules (radius 0.005 u, length 0.026 u) running along z at
  x = -0.0185, 0, +0.0185 u, sunk into the body's top so only a low, uniform band of each pokes up — bands from
  above, gentle bumps from the front, never teeth. Colour `#f8c3d6`.
- Added a small cluster of six flattened white lather bubbles on the top — what a bar of soap does, and what
  an eraser never has. Front face stays plain pink: no label, no dark bars, no disc.
- One merged mesh (1 draw call, budget 2).

## Where I left the plan, and why (or "Nowhere")
Nowhere. Dimensions, rounded corners, three ridges along z and the plain front face are as briefed.

## Checks (paste the real last lines of each)
```
$ node scripts/object-verify.mjs "plans/qwen/queue/195b-soap-build-obj-soap-bar.md"
  Object soap-bar: length 0.058u (x), height 0.021u (y), depth 0.037u (z); 1 mesh (draw calls), 3248 triangles; about 67 px wide at the learner's seat
  Colours as the card shows it (share of the object's pixels, drawn flat): #ff9999 91.8%, #ffcccc 6.3%, #ffffff 1.9%
  Colours from the back: #ff9999 90.3%, #ffcccc 6.3%, #ffffff 3.4%
  PASS has something to see: 1 meshes
  PASS length about 0.058u: 0.058u
  PASS height about 0.019u: 0.021u
  PASS depth about 0.037u: 0.037u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 3248
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 6.3%
  VERIFY COMPLETE: geometry passed
```
The picture probe is watcher-side only (`scripts/lib/object-probes.mjs`, called from `qwen-watch.mjs`); it
re-runs on the next watch pass. Local equivalent checked: `.cache/object/soap-bar/views.png` after each edit.

## What I see in the render (`.cache/object/soap-bar/views.png`)
- Card view: pink slab bar with a row of pale ridges and white lather bumps along the top edge — foam, not
  eraser stripes.
- Three-quarter: three raised bands across the top, plain pink front.
- Side: plain pink slab face with the pale top strip; no lid, nothing under the bar.
- Back: same as card view.
- From above: rounded-rectangle top, wider than deep, with three uniform parallel bars running front-to-back
  and white bubbles between them.

## What still looks wrong
At the card's grazing angle the top is compressed to a thin strip, so the ridges read mainly as bumps there;
the three-band tell is clearest from above / three-quarter. Nothing else outstanding.
