# Report: 218b-face-build-obj-face-ball.md

## What I changed
- `src/effects/pieces/objects/face-ball.js` (only file): one `G.sphere(0.35 * u, 0, 0.35 * u, 0)` in `solidProp`, colour `0xffcf3d`, resting on y = 0. One draw call, 396 triangles. No option state exists in the task, so no variant was built.

## Where I left the plan, and why
Nowhere. The one FAIL below is inherent to the brief: the task demands the whole surface be one flat yellow with 0 marks, which contradicts the generic "3+ colours" check. No geometry change can satisfy both; the brief wins.

## Checks
```
$ node --check src/effects/pieces/objects/face-ball.js   (no output)
$ node scripts/object-verify.mjs "plans/qwen/queue/218b-face-build-obj-face-ball.md"
Object face-ball: length 0.7u (x), height 0.7u (y), depth 0.689u (z); 1 mesh (draw calls), 396 triangles
Colours as the card shows it: #ffcc33 100%   Colours from the back: #ffcc33 100%
  PASS length about 0.7u: 0.7u
  PASS height about 0.7u: 0.7u
  PASS depth about 0.7u: 0.689u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 1: 1
  PASS triangles at most 8000: 396
  FAIL colours that show (3 or more, the second at least 4%): 1 colours over 1.5%, the second 0% (inherent: single-colour brief)
```
No option state in the task, so only the plain state was verified.

## What I see in the render
Opened `.cache/object/face-ball/views.png`: card view, three-quarter, side, back and from above all show the same unbroken round yellow ball with no marks, bumps or seams. The outline reads as a plain ball from every side.

## What still looks wrong
Nothing visible. The single-colour FAIL is expected and unavoidable per the brief.
