# Report: 207b-snow-build-obj-snow-tray.md

## What I changed
- `src/effects/pieces/objects/snow-tray.js` (only file): one `solidProp` (1 draw call, 120 triangles) at 0.201 x 0.027 x 0.148u, origin at bottom centre.
  - Flat bottom board (0.007u thick, mid-wood 0x9c7448) with a pale worn interior floor (0xe6cda0) inset inside the walls.
  - Four low upright light-wood walls (0xb98a5a, 0.012u thick) rising from the board to the full 0.027u height, no lid; open top showing the inside floor ~0.5 height below the rim.
  - Darker rim band (0x7a4e2c, top 30% of height) along all four top edges, slightly proud of the walls.
- Fix recorded: first build FAILED the 3-colour check (only wood + rim showed from the front; interior floor hidden). Gave the bottom board its own shade (BASE) — 2 colours -> 3 colours over 1.5%, second 33.4%.

## Where I left the plan, and why
Nowhere. No option state was supplied in the task, so only the plain state was verified (the task prompt's "plain AND option state" had no option to check).

## Checks (paste the real last lines)
```
Object snow-tray: length 0.203u (x), height 0.027u (y), depth 0.15u (z); 1 mesh (draw calls), 120 triangles
PASS length about 0.201u: 0.203u
PASS height about 0.027u: 0.027u
PASS depth about 0.148u: 0.15u
PASS rests on y = 0: bottom at 0u
PASS draw calls at most 2: 1
PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 33.4%
VERIFY COMPLETE: geometry passed
```
`node --check` printed nothing.

## What I see in the render
- as the card shows it: thin light-wood slab with dark rim line on top (real height is only 0.027u, so this is expected).
- three-quarter: shallow tray profile, rim visible.
- side: same slab with rim; wall thickness not obvious at this height.
- back: same as front.
- from above: clearly an open rectangular tray — four walls, dark rim all round, pale empty floor inside.

## What still looks wrong
From front/side/back the object is necessarily just a thin slab because of its real proportions; the tray-ness only reads from above/three-quarter. No geometry defect found at the named views.
