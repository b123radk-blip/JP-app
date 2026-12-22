# Report: 218b-face-build-obj-face-nose

## What I changed
`src/effects/pieces/objects/face-nose.js` only: replaced the grey box stub with one
`solidProp` holding a single squashed `G.sphere` (r = 0.08u, sy 0.875, sz 0.6875, centre
y = 0.07u), giving exactly 0.16u wide x 0.14u tall x 0.11u deep, brown `0x3a2418` all over,
dome facing +z, resting on y = 0. One draw call, no parts.

## Where I left the plan, and why (or "Nowhere")
Nowhere on geometry. The task has no options, so there is no option state to verify;
`object-verify` ran the plain state only.

## Checks (last lines)
```
Object face-nose: length 0.16u (x), height 0.14u (y), depth 0.108u (z); 1 mesh (draw calls), 396 triangles
  PASS length about 0.16u: 0.16u
  PASS height about 0.14u: 0.14u
  PASS depth about 0.11u: 0.108u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 1: 1
  PASS triangles at most 8000: 396
FIX plain: FAIL colours that show (3 or more, the second at least 4% of the object): 1 colours over 1.5%, the second 0%
```
The colour FAIL is the generic multi-colour rule; this brief explicitly specifies one
colour all over with no parts ("one brown sphere ... the sphere is brown #3a2418 all
over", "no parts"), so the single colour is intended, not a defect. The flat-draw
colour report shows `#333300` (quantised bucket for the dark brown).

## What I see in the render
All five views in `.cache/object/face-nose/views.png`: card view a round smooth dark-brown
dome; three-quarter and back the same round form; side view clearly narrower front-to-back
(0.11u vs 0.16u wide); from above a short ellipse. No box edges, no extra parts.

## What still looks wrong
Nothing geometric. As specified it is a plain brown bump, so on its own it could be
mistaken for a berry/button/stone — in the card it reads as a nose by sitting on the
middle of the ball, which is the scene's job, not the object's.
