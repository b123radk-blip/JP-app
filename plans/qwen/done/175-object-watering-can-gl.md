# Report: 175-object-watering-can-gl

## Round 3: tell probe FAIL again (spout read as side, not bottom)

The watcher re-asked the same question on the round-2 picture (probe-1.png): first answer "yes"
("from the lower side"), second "no" ("attaches to the side of the green container, not its bottom").
Comparing that card view with the geometry: the spout's start was buried 0.55*tankR inside the tank, so the
visible emergence was at y = 0.23H, just above the dark base band — a side attachment. The 2x close-up passed
because the low start is visible there; at card scale only the emergence point matters.

Fix, only `src/effects/pieces/objects/watering-can-gl.js`:
- Spout start moved to just inside the front face (`tankX + tankR - 0.012u`, `sy = 0.03H`), so it now crosses
  the front face at y ~0.095H, inside the dark base band, and rises at 40 degrees. The end cap no longer
  pokes below the tank in the side view.
- Length compensation for the longer visible run: tank diameter 0.55 -> 0.50 of length, tank shifted back
  (`tankX` -0.23L -> -0.27L), tip 0.95 -> 0.90 of height (still 0.10H above the tank top), rose centred
  0.02L back along the spout so its tip stays inside the rose.

Measured: first attempt length 0.300u (FAIL, limit 0.299u) -> tip 0.90H: 0.296u -> start raised: final
length 0.293u, height 0.162u, depth 0.103u, bottom at 0u, centre x 0.016u, 1 draw call, 1456 triangles,
colours #339933 80.7% / #336633 15.6% / #999999 3.7% — all PASS (`VERIFY COMPLETE: geometry passed`).
Views re-checked: card / three-quarter / back all show the spout leaving the dark base band and rising to the
grey rose above the tank; side view nub gone. No `angles.json`: the failing view was the card view itself,
so geometry, not camera, was the fix.

## Round 2: tell probe FAIL (spout read as mid-side)

The watcher asked "Does a long thin spout rise from the bottom of the container to a tip above it?" and the model
twice said no: the spout "attaches to the right side of the green container about midway up" (probe-1.png:
the line emerged ~2/3 up the tank's front face). Cause: the spout's start point was buried at
`sx = tankX - 0.3 * tankR, sy = 0.22 * tankH`, so although the line itself started low, it crossed the tank's
front face at y = 0.63 of height — the visible emergence was high.

Fix, only `src/effects/pieces/objects/watering-can-gl.js`:
- Spout start moved to the tank's bottom-front inside the tank: `sx = tankX + 0.45 * tankR, sy = 0.04 * H`,
  so it now emerges through the front face at y = 0.037u (0.23 of height, just above the base band) and rises
  at 40 degrees to the same 0.95-height tip.
- Tank shifted back (`tankX` -0.15L -> -0.23L) so the longer spout keeps the object centred.

Measured before/after: `object-verify` length 0.217u / centre x (pass) -> 0.292u (limit 0.299u) / centre
x 0.019u (limit 0.03u), height 0.169u, depth 0.103u, 1 draw call, 1456 triangles, colours 3 (second 15.6%,
grey 3.8%) — all PASS. Views re-checked: card view now shows the spout leaving the bottom of the tank and
rising to the grey rose above it; back view mirrors it; side/from-above unchanged in kind.

## What I changed
Only `src/effects/pieces/objects/watering-can-gl.js` (the stub). One merged `solidProp` (1 draw call):
- Tank: green #3c9a4a cylinder, diameter 0.55 of length, 0.8 of height, centred in the back half, z-squashed to the 0.095u depth; dark-green base band (added so a third colour shows).
- Spout: thin green tube from inside the tank's lower front rising at 40 degrees to 0.95 of the height, tip toward +x.
- Rose: grey #9a9a9a disc (0.12 of length across) on the tip, axis along the spout, plus a grey collar below it.
- Handle: green half-ring (scaled torus) over the tank top, front edge to back edge, apex 0.2 of height above the tank.

## Where I left the plan, and why
Nowhere in the brief's shapes. Two fixes after the first verify: (1) the handle was scaled after being translated, which pulled its centre down into the tank — now scaled first, then translated; (2) the rose measured only 2.2% of pixels (FAIL: colours) — thickened it and added the grey collar and dark base band. Measured before/after: colours FAIL (2 colours, second 2.2%) -> PASS (3 colours, second 17.4%, grey 4.0%).

## Checks
- `node --check src/effects/pieces/objects/watering-can-gl.js`: clean.
- `node scripts/object-verify.mjs "plans/qwen/queue/175-object-watering-can-gl.md"` (plain state only — the task has no Opts, so no option state exists): all PASS.
  - length 0.217u (target 0.239), height 0.169u (0.159), depth 0.103u (0.095), rests on y=0, centred
  - 1 mesh / 1 draw call (budget 3), 1456 triangles (max 8000)
  - colours: #339933 78.6%, #336633 17.4%, #999999 4.0%
  - `VERIFY COMPLETE: geometry passed`

## What I see in the render
- Card view: green tank, long thin spout rising to the front with grey rose, arch handle on top — reads as a watering can.
- Three-quarter: same, handle and rose clear.
- Side (z): tank with handle/rose peeking above; spout foreshortened, as expected.
- Back: tank, handle, spout mirrored to the left.
- From above: oval tank, spout and rose visible.
- Still looks slightly wrong: the dark base band is a plain ring (real cans are usually one colour), and the rose reads as a grey cap rather than a perforated shower head — acceptable at this size, but noted.

## Inspection
No scene/inspect run applies (object task). `object-verify` is the check; no FAIL lines in the final run.
