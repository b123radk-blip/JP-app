# Report: 203b-early-build-obj-school-gate

## What I changed
- Replaced the stub in `src/effects/pieces/objects/school-gate.js` with one merged `solidProp` (1 draw call): two dark blue square posts (0.155u wide, 0.9u tall, at the ends, leaving a 0.7u opening), flat square caps 0.06u thick on top, a horizontal top rail (0.06u high at y 0.87H), a lower rail (0.9u wide, 0.06u high at 0.33 of the height), and a light sign board (0.3 of the width, 0.18 of the height, centred on the top rail, front +z) with 3 thin dark bars across its front.
- One measured fix: sign bars moved from z 0.045u/depth 0.014u to z 0.043u/depth 0.012u, depth 0.097u -> 0.094u.
- Watcher repair round: the sign hung below the top rail (centre at 0.81·H, top flush with the rail's top), so a blind model read it as a small white sign hanging from the rail. Moved the sign centre to `railY` (0.87·H), so the board now straddles the top rail, centred on it horizontally and vertically; the 3 bars follow via `signY`. No other geometry changed.

## Where I left the plan, and why
Nowhere.

## Checks
```
Object school-gate: length 1.025u (x), height 0.9u (y), depth 0.094u (z); 1 mesh (draw calls), 120 triangles
PASS length about 1.01u: 1.025u / PASS height about 0.9u: 0.9u / PASS depth about 0.08u: 0.094u
PASS rests on y = 0: bottom at 0u / PASS draw calls at most 3: 1 / PASS triangles at most 8000: 120
PASS colours that show (3 or more, the second at least 4%): 3 colours, second 9.4%
VERIFY COMPLETE: geometry passed
```
No options/state in the task, so only the plain state was verified.

## What I see in the render
- Card view: gate reads at a glance — two tall posts, top rail, lower rail, clear opening, light sign with 3 dark bars straddling the top rail (no longer hanging below it).
- Three-quarter: same, sign bars visible on the front face, caps read.
- Side: thin profile, post and rail depths only (expected for a flat gate).
- Back: plain light sign back, rails and posts (bars are front-only, as specified).
- From above: posts, rails and sign slab visible.

## What still looks wrong
Nothing blocking. The sign's back is plain (bars are front-only by design). Depth 0.094u is 17% over the nominal 0.08u (within the 25% tolerance) due to the sign bars standing proud of the front face.
