# Report: 125-object-bus3

## Round 3 — the watcher's fault and the fix
The watcher's describe check failed again: a fresh model, seeing only the five views, said "a red toy-style city bus"
and listed as missing **"big front window wrapping round the +x end (the front is described as a blank red face)"**.

Cause: the windscreen was there all along, but **none of the five views ever shows the +x end**. At yaw 0 the views
are: card = the +z side, three-quarter = the side turned toward the REAR (rotation +35 deg sends +x away from the
camera), "side" (yaw+90) = the **rear end**, back = the -z side, above = the roof. So the only end view the model
saw was the plain red back, and it called that the front. Round 2 had fixed the front but never made the wrap read
from the views that exist.

Fix (same file only), so the front window reads in the views the watcher actually takes, and no view is a blank face:
- the **wrap corner windows are big now**: the pale-blue glass with dark trim runs from the front corner back along
  BOTH sides to x 2.12 (0.66 u wide, y 0.76-1.40, 0.02 u proud of the side), like a real city bus's corner glass —
  from the card and three-quarter views the window band plainly runs on and wraps round the front end (the corner
  window is visibly the largest of the row);
- the **door moved back** to centre x 1.72 (still in the front third) and the **front wheel** to x 1.10 to make room
  for the longer wrap without the door crossing the tyre;
- the side window row shifted to centres x 1.00 → -2.50;
- the **rear end is no longer a blank red face**: a big pale-blue rear window in a dark trim (1.00 x 0.46 u at
  y 0.65-1.11, the flat part of the rear profile) plus two red tail lights (0.24 x 0.13 u) below it — what a real
  city bus's back looks like. The end view now reads "bus back", not "blank front".

Result: card view shows the wrap corner window at the nose; three-quarter shows it too; the end view shows the rear
window and tail lights; a front check (`object-check --yaw 90`, whose "back" tile faces +x) shows one large pale-
blue windscreen in its dark frame under the yellow sign, over two headlights.

## Round 2 — the watcher's fault and the fix
The watcher's "describe it" check failed: a fresh model saw the five views, said "cartoon red bus, five views", and
listed as missing **"big front window wrapping round the +x end (the front is blank red)"** (`plans/qwen/objects/out/
bus3-r1-describe/report.txt`). It also called the yellow sign a "tiny nub with no clear purpose".

Cause: round 1 wrapped the windscreen on a small cylinder band (R 1.5 u, ±0.38 rad) whose glass only reached x 2.915
in a 0.35 u-wide strip at the very centre of a flat red face; from every angle in the five views that strip hid
behind the body, so the front read as a blank red wall (and the model's own extra check at yaw 270 confirmed it:
a blank face with two wheel stubs).

Fix (same file, no other files changed): the front is now built the way a picture book draws a bus front —
- a **dark trim frame** nearly as wide as the bus (y 0.76–1.48, z ±0.58) on the front face at x 2.855;
- a **big pale-blue windscreen** (1.04 u wide, 0.60 tall, y 0.82–1.42) standing proud of the frame at x 2.885 —
  one large window, not a strip;
- the **wrap**: the same pale-blue glass with dark trim carries round BOTH front corners onto the sides
  (x 2.58–2.82, 0.02 u proud of the side, `P.mirror`), so the window band runs side → corner → front → corner → side;
- the **sign** is now a wide lit yellow destination-sign box over the windscreen at the roof line (0.92 u wide),
  not a tiny nub; two pale round **headlights** below the glass, two red **tail lights** on the back (boxes,
  protruding 0.025 u — round 1's slab tail lights were extruded the wrong way).

Result from the card view: the nose now shows a pale glass band with the yellow sign above it (the wrap reads in
the card and three-quarter tiles); a fresh front check (`object-check --yaw 270`) shows one large pale-blue
windscreen in its dark frame over two headlights — the brief's "big front window that wraps round the +x end".

## What the object is made of
`src/effects/pieces/objects/bus3.js` — a city bus, front toward +x, resting on y = 0, 5.85 x 1.56 x 1.411 u
(target 5.83 x 1.59 x 1.325, within 25%), 3 draw calls / 6262 triangles (budget 3 / 8000):
- **body** (mesh 1, red 0xd23a2e): one `G.slab` side profile — flat vertical nose face at x 2.855, roof at 1.56 with
  a sloped front roof corner, rounded rear at x -2.915.
- **glass & face** (mesh 2, glow 0.45): windscreen frame + windscreen + corner wrap (above); six large pale-blue
  windows per side (`P.row` + `P.mirror`, centres x 1.15 → -2.45, 0.54 x 0.58 u); a tall dark double door near the
  front on +z only with two vertical pale-blue windows; the lit sign box, headlights and tail lights.
- **running gear** (mesh 3): four `P.wheel` tyres (r 0.28 u, grey hubs) at x 1.60 (front third) and x -1.90 (back
  third), both sides.
Fixed support: four tyres resting on y = 0. The measurable tell: the row of six side windows (26.2% of the card-view
pixels in pale blue), and now the front window band (29.4% in the front view).

## Checks (real last lines, round 3)
```
node scripts/object-verify.mjs "plans/qwen/queue/125-object-bus3.md"
## Object bus3: length 5.858u (x), height 1.56u (y), depth 1.411u (z); 3 meshes (draw calls), 6286 triangles; about 143 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 57%, #ccffff 28.9%, #333333 11.9%, #9999cc 1.8%, #ffcc66 0.2%, #ffffcc 0.1%
  PASS has something to see: 3 meshes
  PASS length about 5.83u: 5.858u
  PASS height about 1.59u: 1.56u
  PASS depth about 1.325u: 1.411u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.019u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 6286
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 28.9%
VERIFY COMPLETE: geometry passed
```
Front check (`object-check bus3 --yaw 90`, whose "back" tile faces +x): PASS, 4 colours over 1.5%, the second 24.9% —
the windscreen dominates the front.

## What I see in the five views (round 3)
- **as the card shows it:** long red box, six pale windows, dark double door near the front, and at the nose the big
  pale corner window — the band that wraps the front end reads from the side.
- **three-quarter:** same, with the wrap corner window clearly the largest window; yellow sign over the nose.
- **side** (yaw+90 = the rear): the pale rear window in its dark trim and the two red tail lights — a bus back, not
  a blank wall.
- **back** (far side): mirrored window row and wrap corner window, no door.
- **from above:** red roof, window rows along both flanks, wrap glass at the nose corners.

## What still looks wrong (round 3)
- Depth is 1.411 u against the 1.325 target (the proud glass), still well inside the 25% allowance.
- The tail lights are small in the end view; they read as a pair of red squares at seat size.
- No bumper or wipers: the brief did not name them.

## Checks (real last lines, round 2)
```
node scripts/object-verify.mjs "plans/qwen/queue/125-object-bus3.md"
## Object bus3: length 5.85u (x), height 1.56u (y), depth 1.411u (z); 3 meshes (draw calls), 6262 triangles; about 143 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 60.9%, #ccffff 26.2%, #333333 10.8%, #9999cc 1.9%, #ffffcc 0.1%, #ff6633 0.1%
  PASS has something to see: 3 meshes
  PASS length about 5.83u: 5.85u
  PASS height about 1.59u: 1.56u
  PASS depth about 1.325u: 1.411u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.015u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 6262
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 26.2%
VERIFY COMPLETE: geometry passed
```
Front check (`object-check bus3 --yaw 270`, not part of the five views): 5 colours, the second 29.4% — the
windscreen dominates the front.

## What I see in the five views (round 2)
- **as the card shows it:** long red box, six pale windows, dark double door, and at the nose the pale wrap-around
  glass band with the yellow sign above it — the front window now reads from the side view too.
- **three-quarter:** same, with depth; the windscreen shows across the nose.
- **side** (yaw+90 = the rear): plain red wall, tail lights, wheel slivers — a bus back.
- **back** (far side): mirrored window row, door at the far end.
- **from above:** red roof, window row along both flanks, wrap glass at the nose corners.

## What still looks wrong
- The rear is a plain red wall apart from two small tail lights (correct for a city bus).
- Depth is 1.411 u against the 1.325 target (the proud wrap glass), still well inside the 25% allowance.
- A real bus also has a bumper and wipers; the brief did not name them and the model's "no bumper" remark was
  about round 1's blank front, so none were added.