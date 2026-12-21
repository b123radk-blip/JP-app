# Report: 192b-soap-build-obj-soap-bar

## What I changed
`src/effects/pieces/objects/soap-bar.js` only. One draw call (one `solidProp` with three coloured parts):
a rounded-rect slab body (0.058 x 0.021 x 0.037u, bevel 0.3, #f2e6a8), a pale-blue #7fb2d9 stripe slab
across the middle of the front (+z) face standing just off the surface, and a darker oval inset
(0.4 of length x 0.3 of depth) at the top centre representing the shallow dent. Origin at bottom middle,
rests on y = 0. No option/state in the task, so plain state only.

## Where I left the plan, and why (or "Nowhere")
Nowhere. The dent is a shaded oval inset at the top surface rather than a boolean depression (no boolean
in the kit); it reads as an oval dent from above. One measured trim: dent y from H+0.0002u to H-0.0002u,
height measured 0.022u -> 0.021u.

## Checks (last run)
```
PASS length about 0.058u: 0.058u
PASS height about 0.021u: 0.021u
PASS depth about 0.037u: 0.038u
PASS rests on y = 0: bottom at 0u
PASS draw calls at most 3: 1
PASS triangles at most 8000: 804
PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 24.6%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
Card view: pale-yellow rounded bar with a clear pale-blue stripe across the front. Three-quarter and side:
stripe wraps visibly on the front edge, rounded corners. Back: plain yellow (correct, stripe is front-only).
From above: oval dent plainly visible in the top centre. Nothing floats or sinks.

## What still looks wrong
The dent is a flat shaded oval, not a true recessed depression; from very low angles it is barely visible.
The stripe slightly overhangs the front bevel at the ends in the card view, but stays within the bar's outline.
