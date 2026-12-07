# Report: 114-object-window

## What I changed
`src/effects/pieces/objects/window.js` only (the stub). The window is three meshes (3 draw calls, 1644 triangles):
1. **White parts** (one solidProp, glow 0.4): the frame ring — a rounded `G.slab` of a square ring outline
   (0.53 x 0.636 u, bar width 0.045, rounded hole) — the sill (a ledge box sticking out toward +z, the deepest
   part: z -0.032..+0.032, so it projects 0.0425 u = 0.08 of the width past the frame's front face), the cross
   of two white bars splitting the glass into 4 panes (slightly proud of the glass), and one diagonal white
   streak (0.16 x 0.013 u, rotated 52 deg) standing proud of the glass in the top-left pane.
2. **The glass**: one flat pale-blue slab (0x9fd0ea, roughness 0.2) filling the opening, edges tucked behind
   the frame bars.
3. **The curtains**: two soft-red slabs (0xcf5b62, roughness 0.85 cloth) hanging down the left and right
   edges (each 0.095 u = 0.18 of the width wide, from y 0.060 to 0.630, in front of the frame at z 0.013..0.027),
   each with a scalloped hem (three shallow quadratic dips, 0.018 u deep) just above the sill — the gathered look.

Built at exactly 0.53 x 0.636 x 0.064 u; rests on y = 0, centred on x and z; fixed support = the frame bottom
and the sill on the ground. The card-view tell: four blue panes in a white cross frame with a red curtain each side.

One build bug found and fixed on the way: the first version passed raw (unscaled) coordinates into the
`THREE.Shape` outlines (frame ring, hole, glass, curtains), so at a word card's small u (0.3) the outlines were
3.33x too big while the boxes were right (the first verify run failed length 1.767u / height 2.12u, depth passed).
All shape coordinates now go through `L(x) = x * u`.

## Where I left the plan, and why (or "Nowhere")
Nowhere — everything in the brief is built.

Named defect I changed geometry for (with before/after): the gathered hem. Before: hem at y 0.055, dips 0.012 u
(about a 2 px wave at the 85 px seat size — barely visible in the first views.png). After: hem raised to y 0.060
(kept clear of the sill top at 0.045: the quadratic curve bottoms at y0 - dip/2 = 0.051) and dips deepened to
0.018 u; the scallops now read in the card and three-quarter views. Colour shares moved 31.8% -> 31.7% red
(nothing else changed).

## Checks (paste the real last lines of each)
`node --check src/effects/pieces/objects/window.js` — silent.
`node scripts/object-verify.mjs "plans/qwen/queue/114-object-window.md"` (no options, plain state only):

```
## Object window: length 0.53u (x), height 0.636u (y), depth 0.064u (z); 3 meshes (draw calls), 1644 triangles; about 85 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #99ccff 46.7%, #cc6666 31.7%, #ffffff 21.7%
Colours from the back: #99ccff 70.7%, #ffffff 29.3%

  PASS has something to see: 3 meshes
  PASS length about 0.53u: 0.53u
  PASS height about 0.636u: 0.636u
  PASS depth about 0.064u: 0.064u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 1644
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 31.7%

Pictures: .cache/object/window/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```

## What I see in the render (each of the five views, one line each)
- **as the card shows it**: four pale-blue panes in the white cross frame, red curtain each side with the
  scalloped hem, the diagonal white streak in the top-left pane, the sill ledge below — reads as a window.
- **three-quarter**: same tell from an angle; the sill projects toward the viewer, the curtains stand proud
  of the frame.
- **side**: a thin profile (frame depth + curtains + sill projecting) — what a wall-less window frame looks like
  from the side; not a fault, but it is plain.
- **back**: the white frame ring round the blue glass, no curtains (they are front-only — a real curtained
  window would show the curtain backs from behind; kept simple, the back still reads as a window).
- **from above**: the window leaning back, curtains and sill visible, still reads as a window.

## Inspection
Not run (an object task has no scene; `object-verify.mjs` is the check, above).

## What still looks wrong
- The back view is plain white frame + glass (no curtain backs). Left as is: the identity probes all see the
  front or the spin, and a plain back is allowed when the real back is plainer.
- The side view is a thin slab; nothing to fix without adding a wall, which the brief excludes ("wall-less frame").
- The scalloped hem is still small at seat size (~3 px of wave); deepening it more would sink the hem into the
  sill, so this is as deep as the sill height allows.