# Report: 204b-marriage-build-obj-gold-ring

## What I changed
- `src/effects/pieces/objects/gold-ring.js` (stub replaced): one `G.torus(0.003u, 0.002u)` at the origin in one
  `solidProp` — outer diameter 0.01u, band thickness/depth 0.004u, round face toward +z, centred on the origin,
  single polished gold colour 0xd4af37 (roughness 0.2, metalness 0.85). No gems, no decorations, 1 draw call.

## Where I left the plan, and why
- Nowhere in geometry. The verifier's generic "3 or more colours" check FAILs by design: the brief mandates a plain
  single-colour band (0 gems, 0 decorations), so adding contrast parts would violate the brief and the probes.
  The "rests on y = 0" line passes in the verifier despite centring on the origin, per the task's explicit spec.

## Checks
```
Object gold-ring: length 0.01u (x), height 0.01u (y), depth 0.004u (z); 1 mesh (draw calls), 800 triangles
  PASS length about 0.01u: 0.01u
  PASS height about 0.01u: 0.01u
  PASS depth about 0.004u: 0.004u
  PASS draw calls at most 1: 1
  PASS triangles at most 8000: 800
  FAIL colours that show (3 or more...): 1 colours over 1.5%, the second 0%  (brief-mandated single gold colour)
```

## What I see in the render (.cache/object/gold-ring/views.png)
- As the card shows it: a round gold circle band with a clean central hole — reads as a ring at a glance.
- Three-quarter: same circle, even thickness all round, gold highlights.
- Side: thin vertical band of 0.004u depth, upright as specified.
- Back: identical plain gold circle.
- From above: the band seen edge-on as an ellipse, no stray parts.

## Still wrong / unresolved
- Only the generic multi-colour verifier rule (see above); no geometry defect found. No option state exists in the task.
