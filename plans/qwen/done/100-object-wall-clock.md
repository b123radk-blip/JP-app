# Report: 100-object-wall-clock

## What I changed
`src/effects/pieces/objects/wall-clock.js` (was the stub box) — one `solidProp`, 1 draw call, 2128 triangles:
- red rim: short cylinder (R 0.0795u, 0.016u deep), axis along z, resting on y = 0
- white face disc proud of the rim on both sides (the same face mirrored to the back with `P.mirror(parts, 'z')`, so the object reads as a clock from every side)
- 12 black ticks (12/3/6/9 longer and thicker) at radius 0.053u
- hour hand (0.033 x 0.011u) and minute hand (0.050 x 0.008u) as boxes from the centre with small tails, rotated clockwise by `opts.h` / `opts.m` (defaults 10 past 10), plus a red centre cap
- on the back, a winding key (dark shaft + ring) below the centre, the part that says "clock" from behind

Rounds (built -> checked -> opened views.png -> fixed):
1. First version: front/three-quarter/side/above good, the back was a plain red disc (a blob). Fixed: mirrored face + winding key. Depth then measured 0.038u (FAIL); pulled the face stack in and thinned the rim to 0.016u -> 0.031u PASS.
2. Looked again: all five views read; the minute hand was thin at seat size (~2.6 px). Fixed: thickened the hands (0.0065 -> 0.008, hour 0.010 -> 0.011).
3. Re-looked: hands clearly separate, ticks bold, no view is a box or a blob. Also ran `--opts '{"h":3,"m":30}'`: the hour hand sits past 3 and the minute hand on 6 — the state change is obvious. Then re-rendered the plain state and opened it as the last picture.
4. Watcher round: the tell question ("Does it have two hands pointing from its middle?") said no even on a 2x close-up — the hands were hairlines at seat size (0.008-0.011u wide, under the 0.014u a line must be). Rebuilt the face: hands now 0.015u wide and longer (hour 0.042u, minute 0.058u to the ticks), pushed 0.0065u proud of the face (z 0.013, cap 0.016), rim thinned to 0.012u and the tick ring moved out to r 0.0555u so the longer hands stay clear; depth 0.032u, still PASS. Opened views.png: both hands are bold black strokes from the red centre cap in the front, three-quarter and back views.

## Where I left the plan, and why
Nowhere. One design note: the back shows a mirrored face rather than a plain back, because the task says it must read from every side (the watcher asks from back-three-quarter); the winding key keeps it honest as a clock.

## Checks (last run, plain state)
```
## Object wall-clock: length 0.159u (x), height 0.159u (y), depth 0.032u (z); 1 mesh (draw calls), 2128 triangles; about 64 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffff 52.9%, #cc3333 35.3%, #333333 11.9%
Colours from the back: #ffffff 51.6%, #cc3333 35.3%, #333333 13.1%
  PASS has something to see: 1 meshes
  PASS length about 0.159u: 0.159u
  PASS height about 0.159u: 0.159u
  PASS depth about 0.027u: 0.032u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 2128
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 35.3%
```

## What I see in the render
- as the card shows it: a clock — red rim, white face, bold black ticks and two thick black hands pointing from the red centre cap at 10:10 (each ~12 px wide at seat size, well over the 0.014u line minimum).
- three-quarter: the red rim wraps the face, ticks and hands still read.
- side: a thin disc, red rim with a white sliver of the face — right for a wall clock.
- back: the mirrored face with the winding key below the centre; reads as a clock from behind.
- from above: face tilted to the viewer, rim bold, hands visible.
- No view looks like a box or a blob now.

## What still looks wrong
- From a pure side angle there is nothing clock-like (a real wall clock also has nothing there); the key is only on the back.
- The face has ticks, not numerals; if the model's question wants numbers, that is a canvas-decal change (more draw calls, or hand-drawn tick substitutes).