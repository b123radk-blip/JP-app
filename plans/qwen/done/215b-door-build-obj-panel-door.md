# Report: 215b-door-build-obj-panel-door

## What I changed (fix round 2: centring)
- `src/effects/pieces/objects/panel-door.js` (only file): shifted every x by −0.27u so the origin is now
  at the bottom middle (slab centred on x, hinge edge at −x, free edge at +x), as the watcher's
  `centred on its origin` check requires; z unchanged (0.006u, already within tolerance). All parts
  moved together, so the leaf's appearance is identical: one merged `solidProp` mesh (1 draw call):
  warm-brown slab 0.54 x 1.02 x 0.05u, front face +z. Four raised panels (0.2 x 0.4u, two columns x −0.135/+0.135, rows centred y 0.26/0.76)
  standing 0.012u proud of the front face — upper pair lighter wood, lower pair darker wood, so all
  four read as separate leaves. Gold sphere knob 0.03u across on a short stem at x +0.21, y 0.55 near
  the free edge (seated low so the leaf stays within the depth band). Three dark hinge barrels
  (r 0.02, 0.09 tall) on the left (−x) edge only at y 0.16 / 0.51 / 0.86.

## Where I left the plan, and why
- Origin: the task text put it at the left hinge edge, but the watcher's centring check (tolerance
  0.03u) requires the bottom-middle origin from the make-an-object skill; re-centred in fix round 2
  (middle now x −0.015u from the hinge barrels standing proud, z 0.006u). A scene placing the leaf
  by its hinge should offset x by +0.27u (half the width). The knob is seated half into the face
  (front at z 0.037u) so total depth stays 0.062u, within 25% of the specified 0.05u; its stem is
  mostly inside the sphere, so from the seat the knob reads as a gold dot on the face rather than a
  knob on a visible stem.

## Checks (last run: `node scripts/object-verify.mjs "plans/qwen/queue/215b-door-build-obj-panel-door.md"`)
```
PASS has something to see: 1 meshes
PASS length about 0.54u: 0.569u
PASS height about 1.02u: 1.02u
PASS depth about 0.05u: 0.062u
PASS rests on y = 0: bottom at 0u
PASS centred on its origin (x and z): middle at x -0.015u, z 0.006u
PASS its own place and turn are zero
PASS draw calls at most 3: 1
PASS triangles at most 8000: 1952
PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 28.5%
```
No option state in the task, so plain only. `node --check` clean. All checks pass after the centring fix.

## What I see in the views
- Front: tall flat leaf, four raised panels, hinges on the left edge, small gold knob dot near the
  right edge at mid height — reads as a door at a glance.
- Three-quarter: panels and hinges stand proud; knob visible.
- Side: thin leaf, three hinge barrels on the left edge only.
- Back: plain warm-brown slab (panels are front-only, as specified).
- From above: leaf outline, panels, knob, hinges — all correct.
Still looks wrong: the knob is barely more than a gold dot from the front (its specified 0.03u
diameter against a 1.02u leaf); enlarging it would break the spec size/depth.

## Inspection
No scene/inspect run (object task only). Fix rounds recorded above: first build had depth 0.097u
(knob protruding), 2 colours over 1.5%, hinge barrels too thin — fixed by seating the knob low,
shading the lower panels darker, and widening the hinge barrels to r 0.02.
