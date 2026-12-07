# Report: 146-object-tree-lo

## Round 2 (watcher's describe check)
The fresh model described the first build as "a simple cartoon tree: brown trunk with a ball-shaped green canopy" —
the brief's **two short branches at the top of the trunk** were missing. Cause: the branch tips (≈ x ±0.60, y 1.37)
sat inside the side crown balls (they covered x 0.11-1.37, y 1.37-2.63), so the branches were completely hidden.

Fix in `src/effects/pieces/objects/tree-lo.js` (picture-book fork, read as a child would see it):
- Branches: longer (1.2u vs 0.62u), a little thicker (base r 0.06u, tip 0.035u), rising only 14° so they stay
  **under** the green balls; their tips (x ±1.21, y 1.59) clear the raised side balls' undersides.
- Side balls lifted and shrunk (r 0.67u at x ±0.70, y 2.15): the crown still reaches the full width (±1.37u) but its
  underside is now at y 1.48, above the branches. Front/back balls (r 0.55u) lifted to y 2.05; centre ball raised to
  y 2.30 (top at 3.15 ≈ 1.0 H); the dark underside ball (r 0.44u at y 1.55) still starts the crown at 0.35 H.

## What the object is made of
`src/effects/pieces/objects/tree-lo.js`, one `solidProp` (1 draw call, 2592 triangles):
- Trunk: brown tapered cylinder (top r 0.09u, bottom r 0.1325u ≈ 0.1 of the width across), ground to 0.45 of the height
  (1.43u), plus two short bare brown branches forking out from its top nearly level, visible below the crown's
  silhouette like a picture-book tree.
- Crown: 6 overlapping spheres in two greens — one bright-green centre ball (r 0.85u, top at 1.0 H) and five darker-
  green balls (sides r 0.67u at ±0.70u for the full width, front/back r 0.55u at ±0.70u z, bottom r 0.44u at y 1.55u
  so the crown starts at 0.35 H); the darker underside ball keeps the bottom round.

Fixed support: the trunk base is flat on y = 0, centred on x and z. The one feature at the card view (yaw 0): a brown
trunk under a big round green top, with the two short branches reading as a brown fork just under the green mass.

## Checks (last run of `node scripts/object-verify.mjs "plans/qwen/queue/146-object-tree-lo.md"`)
```
## Object tree-lo: length 2.807u (x), height 3.167u (y), depth 2.483u (z); 1 mesh (draw calls), 2592 triangles; about 146 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #336633 75.7%, #669933 15%, #663333 9.3%
Colours from the back: #336633 75.7%, #669933 15%, #663333 9.3%
  PASS has something to see: 1 meshes
  PASS length about 2.65u: 2.807u
  PASS height about 3.18u: 3.167u
  PASS depth about 2.65u: 2.483u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 2592
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 15%
VERIFY COMPLETE: geometry passed
```
The task has no `Opts`, so only the plain state was checked (there is one state). One BRIEF WARN from the checker
("must-have 3 has no number") is about the task text, not the build; the task was not edited.

## Views (opened after the clean check)
- As the card shows it: a brown trunk under a big round green top, and the two short branches clearly read as a
  brown fork sticking out left and right just under the green mass — the missing part now shows.
- Three-quarter / back: the same fork under the crown; the sides and front/back balls keep the top round.
- Side: the branches foreshorten to a small brown stub in front of the trunk, which is what a real tree shows from there.
- From above: the lumpy ball cluster with the trunk poking out below — fine for a tree.

## What still looks wrong
- The crown is still an obviously ball-built cluster (six spheres, as the brief asks); the bright green centre shows
  in about 15% of the pixels.
- No angles file was needed: the branches now read from the card view itself.