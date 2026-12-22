# Report: 195b-soap-build-obj-soap-bar

## What I changed
Only `src/effects/pieces/objects/soap-bar.js` (stub replaced). One `solidProp` (1 draw call, 700 triangles):
- Body: top-view rounded rectangle (`S.roundRect` 0.058 x 0.037 u, corner radius 0.008 u) extruded as the bar's height via `G.slab` (bevel 0.28 for rounded edges), rotated flat, pink `#e98bb1`. Front face toward +z, plain — no label, bars or disc.
- Three raised ridges across the top: light-pink `#f6c3d6` bars (0.006 x 0.003 x 0.028 u) running along z at x = -0.018, 0, +0.018 u, inset from the front/back faces.
- Thin darker-pink `#d96695` base rim (0.055 x 0.034 x 0.0016 u) as the third flat colour, visible as a bottom edge from the card view.

## Where I left the plan, and why (or "Nowhere")
Nowhere. First version had only 2 flat colours (checker needs 3); the first base rim (0.003 u thick) read as a separate dish under the soap, so I thinned it to 0.0016 u and inset it — it now reads as a bottom edge line. Measured height 0.022 u (includes ridge tops) vs brief 0.019 u, within the 25% tolerance.

## Checks (paste the real last lines of each)
```
$ node --check src/effects/pieces/objects/soap-bar.js   (no output)
$ node scripts/object-verify.mjs "plans/qwen/queue/195b-soap-build-obj-soap-bar.md"
  PASS length about 0.058u: 0.058u
  PASS height about 0.019u: 0.022u
  PASS depth about 0.037u: 0.037u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 700
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 12.8%
  VERIFY COMPLETE: geometry passed
$ npm test
  content check ok: 855 cards ... recipe check ok
```

## What I see in the render (`.cache/object/soap-bar/views.png`)
- Card view: pink rounded bar, three light ridges peeking over the top, thin darker bottom edge, front plain.
- Three-quarter: ridges read as raised bars across the top.
- Side: plain pink slab face with the thin base line, one ridge visible.
- Back: same as card view, plain.
- From above: rounded-rectangle top with three parallel ridges running front-to-back, wider than deep.

## What still looks wrong
The darker base rim is a generic third-colour device; from the card view it is a thin line, acceptable, but it is the weakest read — it could faintly suggest a saucer under the bar at the lowest angle. No geometry change beyond that is needed for the probes (ridges visible above-front; front plain).
