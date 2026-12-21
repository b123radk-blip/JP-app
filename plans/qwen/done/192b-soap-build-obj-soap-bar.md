# Report: 192b-soap-build-obj-soap-bar

## What I changed
`src/effects/pieces/objects/soap-bar.js` only. One draw call (one `solidProp` with three coloured parts):
a rounded-rect slab body (0.058 x 0.021 x 0.037u, bevel 0.3, #f2e6a8), a pale-blue #7fb2d9 stripe slab
across the middle of the front (+z) face, and a darker oval inset
(0.4 of length x 0.3 of depth) at the top centre representing the shallow dent. Origin at bottom middle,
rests on y = 0. No option/state in the task, so plain state only.

Watcher round 2 (stripe read as a separate lid/handle stuck on, protruding past the left and right edges):
the stripe was 0.96 of the body width and stood proud of the front face, so its ends sat over the body's
corner bevel and poked past the flat front. Shortened it to 0.048u (inside the flat front, which the
bevel shrinks by 0.18*H at each end) and sunk it into the body (0.0012u thick, centred 0.0002u behind the
front plane) so only a hair shows: a stripe painted on the front face, ending before the rounded corners.

## Where I left the plan, and why (or "Nowhere")
Nowhere. The dent is a shaded oval inset at the top surface rather than a boolean depression (no boolean
in the kit); it reads as an oval dent from above. One measured trim: dent y from H+0.0002u to H-0.0002u,
height measured 0.022u -> 0.021u.

## Checks (last run)
```
PASS length about 0.058u: 0.058u
PASS height about 0.021u: 0.021u
PASS depth about 0.037u: 0.037u
PASS rests on y = 0: bottom at 0u
PASS draw calls at most 3: 1
PASS triangles at most 8000: 804
PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 24.6%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
Card view: pale-yellow rounded bar with a clear pale-blue stripe across the front, its ends stopping on
the flat front face inside the rounded corners (no overhang, no separate bar). Three-quarter and side:
stripe stays on the front face, rounded corners. Back: plain yellow (correct, stripe is front-only).
From above: oval dent plainly visible in the top centre. Nothing floats or sinks.

## What still looks wrong
The dent is a flat shaded oval, not a true recessed depression; from very low angles it is barely visible.
