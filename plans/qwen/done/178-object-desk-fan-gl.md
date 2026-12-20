# Report: 178-object-desk-fan-gl

## What I changed
- `src/effects/pieces/objects/desk-fan-gl.js` (only file): one merged `solidProp` (1 draw call) — white base disc (0.7 of length across, 0.06 of height thick), white stand rod to 0.55 of height, grey front+back cage rings (1.0 of length across, centred at 0.7 of height), 3 grey diameters = 6 spokes on the front, 3 light-blue slab-ellipse blades 120° apart, white hub disc, white motor box behind the hub.

## Fix during build
- First verify: spokes rotated about the origin, sweeping outside the fan (length 0.288u, bottom -0.161u). Fixed by rotating the spoke box about its own centre, then translating to the cage centre. Before: FAIL length/height/bottom/centre. After: all PASS (see below).

## Checks
```
Object desk-fan-gl: length 0.195u (x), height 0.265u (y), depth 0.141u (z); 1 mesh (draw calls), 2276 triangles
  PASS length about 0.185u: 0.195u
  PASS height about 0.239u: 0.265u
  PASS depth about 0.133u: 0.141u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 4: 1
  PASS triangles at most 8000: 2276
  PASS colours that show: 3 colours, the second 36.3%
VERIFY COMPLETE: geometry passed
```
No Opts in the task, so only the plain state was verified (no option state exists).

## What I see in the render
- Card view: round grey cage, 6 spokes, three blue blades, white hub/stand/base — reads as a desk fan.
- Three-quarter / side / back / from above: fan shape, motor box behind hub, base disc all correct; nothing stray.

## What still looks wrong
- Cage top reaches 0.265u (brief's own 1.0-length cage centred at 0.7 height implies this); within the checker's 25% tolerance.
- Back motor box looks plain white from behind; acceptable per brief (box behind hub).
