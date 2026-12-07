# Report: 125-object-bus3

## What the object is made of
`src/effects/pieces/objects/bus3.js` — a city bus, front toward +x, resting on y = 0, built at 5.83 x 1.56 x 1.388 u
(target 5.83 x 1.59 x 1.325, within 25%), 3 draw calls / 6096 triangles (budget 3 / 8000):
- **body** (mesh 1, red 0xd23a2e): one `G.slab` side profile — flat vertical nose at x 2.75, roof at 1.56 with a sloped
  front roof corner and a rounded rear at x -2.915, corners rounded 0.12 u, slab bevel 0.14.
- **glass & door** (mesh 2, glow 0.45): the wrap-around front window is a curved glass band (open `CylinderGeometry`
  segment, R 1.5 u, ±0.38 rad about a vertical axis at x 1.415) bulging to the full length x 2.915 at the centre and
  rounding back toward the sides, over a dark panel at x 2.765; six large pale-blue windows per side (`P.row` +
  `P.mirror`, centres x 1.15 → -2.45, 0.54 x 0.58 u, standing 0.018 u proud); a tall dark double door near the front on
  +z only (x 1.89–2.41, y 0.22–1.42) with two vertical pale-blue windows; a lit yellow sign box over the front window.
- **running gear** (mesh 3): four `P.wheel` tyres (r 0.28 u, grey hubs) at x 1.60 (front third) and x -1.90 (back
  third), both sides.

Silhouette at the card view: a long rounded red box on two big black wheels with a row of six large pale-blue windows
along the side, a dark double door near the front and a lit sign at the nose. Fixed support: four tyres resting on y = 0.
The one measurable tell: the row of six side windows (26.8% of the card-view pixels in pale blue).

## Where I left the plan, and why
Nowhere. No geometry was changed after the first build: every check passed first time and no view showed a named
defect, so per the task's rule ("change geometry only for a named defect") I made no before/after edits.

## Checks (real last lines)
```
node scripts/object-verify.mjs "plans/qwen/queue/125-object-bus3.md"
## Object bus3: length 5.83u (x), height 1.56u (y), depth 1.388u (z); 3 meshes (draw calls), 6096 triangles; about 143 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 60.7%, #ccffff 26.8%, #333333 10.4%, #9999cc 1.8%, #ffcc66 0.3%
  PASS length about 5.83u: 5.83u
  PASS height about 1.59u: 1.56u
  PASS depth about 1.325u: 1.388u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 6096
  PASS colours that show: 4 colours over 1.5%, the second 26.8%
VERIFY COMPLETE: geometry passed
```
(No `Opts:` in the task, so plain state only.) `npm test` ends `recipe check ok`, no FAILED.

## What I see in the views
- **as the card shows it:** a long red box on two black wheels, six large pale-blue windows along the side, dark double
  door with two vertical windows near the front, lit sign at the nose — reads as a bus at a glance.
- **three-quarter:** same, with depth; the nose and near-side windows both show.
- **side** (yaw+90, which is the bus's *rear*): a tall rounded red wall with wheel slivers and window edges at the
  sides — fine for a bus back.
- **back** (yaw+180, the far side): mirrored side with the window row and the sign at the far end.
- **from above:** red roof, window row along both flanks, door near the front.
- Extra check of the front (not one of the five tiles): re-ran object-check with `--yaw 270`; the front shows a big
  wrap-around pale-blue windscreen over a dark trim band with the yellow sign box above — the wrap reads (sign 5%,
  glass 28.3% of that view's pixels).

## What still looks wrong
- The wheels read slightly small against the very rounded body at the tiny card scale (0.56 u diameter over a 1.56 u
  body is realistic, but the soft bevels make the body look puffier than a real bus). Left as is: no check names it.
- The rear is a plain red wall (correct for a bus, but the five views contain no front tile, so the wrap-around
  windscreen only ever shows in the spin views).