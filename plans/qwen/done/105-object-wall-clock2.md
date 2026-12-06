# Report: 105-object-wall-clock2

## What I changed
Only `src/effects/pieces/objects/wall-clock2.js` (replaced the stub). The object is **one draw call** (`solidProp`):
- grey→**red** case disc (the back is a plain red disc, as the brief allows), r = 0.95R
- red torus rim, R = 0.9R, tube 0.008u (about 0.1 of the radius), standing slightly proud of the case
- white face disc (front only) inside the rim
- 12 black tick boxes around the edge, the ones at 12/3/6/9 twice as long (0.021u vs 0.010u), 0.0075u wide
- hour hand: one plain black box from the centre (slightly past it) to 0.5R, pointing at 10; minute hand: one
  thin black box to 0.85R, pointing at 2 — angles from `opts.h` (0-12, carries m/60) and `opts.m` (0-60), default 10:10
- small red cap (flattened sphere) over the centre where the bars meet
Three look-and-fix rounds: round 1 built it and the back view was a big grey disc → round 2 made the case red so the
whole clock reads red from every side and thickened the ticks to 0.0075u for seat size; round 3 lengthened the ticks
(0.021/0.010) and verified `opts.h/m` really turn the hands numerically.

## Where I left the plan, and why
Nowhere.

## Checks (the real last lines)
`node scripts/object-check.mjs wall-clock2 --card w1523940 --yaw 0 --budget 3 --size "0.159 0.159 0.027" --show 2.5`
```
## Object wall-clock2: length 0.159u (x), height 0.159u (y), depth 0.032u (z); 1 mesh (draw calls), 1556 triangles; about 64 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffff 65.7%, #cc3333 24.2%, #000033 10%
Colours from the back: #cc3333 100%

  PASS has something to see: 1 meshes
  PASS length about 0.159u: 0.159u
  PASS height about 0.159u: 0.159u
  PASS depth about 0.027u: 0.032u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.009u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1556
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 24.2%
```
opts test (throwaway node run, no file): the black (hand/tick) vertices differ between `{}` (10:10) and `{h:3, m:0}`,
and at 3:00 the rightmost black vertex sits at x 0.067 (≈ 0.85R) at centre height — the minute bar points at 3.

## What I see in the render (each of the five views, one line each)
- as the card shows it: a red-rimmed white clock face with tick marks, a thick bar to 10 and a thin bar to 2, red centre cap — a wall clock at a glance.
- three-quarter: same, the rim reads as a round ring, hands still clear.
- side: a thin disc edge with the red rim bulge and the red cap proud of the face — reads as a thin round thing, not a box.
- back: a plain red disc, nothing on it (allowed by the brief).
- from above: the face, ticks and both bars visible over the red rim.
Fault left: none I would fix — see below.

## What still looks wrong
Minor, both inside the brief's numbers: the minute tip at 0.85R reaches just past the long ticks' outer end (real
clocks usually stop at the ticks), and at the 64 px seat size the hour bar (0.5R by spec) still looks a little stubby.
I kept the brief's sizes rather than fight them.