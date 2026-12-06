# Report: 103-object-umbrella

## What I changed
`src/effects/pieces/objects/umbrella.js` only. The umbrella is three draw calls:
1. **Canopy**: 8 wedges of a squashed sphere (8 panels), alternating red `#d63a2f` and cream `#f2ede1`, deep dome
   (rim radius 0.264u, rim at y 0.278u, apex 0.45u).
2. **Dark parts** `#2b2f36`: thin shaft, tip cone, and 8 ribs that run over the canopy surface and end past the rim
   in drooping points (the rim points a child recognises).
3. **Gold accent** `#e0a52c`: the fat J-hook handle (a `G.tube` curve, resting on y = 0), its end ball, and a small
   ball on top of the tip.

`opts.closed` (0..1) lerps the dome parameters continuously: thetaMax 1.35 -> 2.55, radius 0.265 -> 0.09, so the
panels furl down around the shaft; the ribs, tip and hook follow. At `closed:1` it reads as a furl'd umbrella
(cloth wrapped down the shaft, hook and tip showing).

Rounds (look-and-fix):
1. First build had a bug: the rib and hook point coordinates were not multiplied by `u` (only the radii were), so the
   object measured 1.9u long. Fixed; sizes then passed. Pictures: rim points were thin spiky "spider legs".
2. Thicker ribs (r 0.0045 -> 0.0065), shorter droop, ribs standing further off the surface: the points now read as
   umbrella points, not legs.
3. Dome was flat / parasol-like: deepened it (H 0.18 -> 0.22, rim 0.30 -> 0.278). Panel seams now show as dark rib
   lines over the dome; all five views read as an umbrella.
Also checked `--opts '{"closed":1}'` and opened its picture.
4. (this round) The watcher's `--opts '{"closed":1}'` run FAILed length/depth (0.195u): a furl'd umbrella is
genuinely narrow, and every state must stay inside the size box (the door precedent). A rigid thin umbrella cannot
reach 0.4u on two horizontal axes while standing upright, so at `closed` the furl'd umbrella now **leans 55° across
the diagonal of the view and turns a quarter turn** (one quaternion tilt, resting on its hook, re-seated on y = 0 and
re-centred in x/z from its own box at every c). The wrap (radius 0.09u) plus the tilt now span the box in every state;
the plain state is untouched (the tilt scales with c, so c = 0 is exactly the old object). Opened the closed-state
picture: five views of a furl'd red/cream umbrella leaning at an angle, gold hook down-right, tip up-left — it reads
closed, not as a blob or a stick.

## Where I left the plan, and why
Nowhere — object done. The size gate is met in **both** states: plain 0.558 / 0.482 / 0.558, closed 0.437 / 0.439 /
0.410 (all within 25%). The state changes far more than 8% of the look.

## Checks (last plain run, `--card w1523940 --yaw 0 --budget 3 --size "0.53 0.477 0.53"`)
```
## Object umbrella: length 0.558u (x), height 0.482u (y), depth 0.558u (z); 3 meshes (draw calls), 6932 triangles; about 97 px wide at the learner's seat
Colours as the card shows it: #ffffcc 41%, #cc3333 39.6%, #333333 13%, #cc9933 6.4%
Colours from the back:        #ffffcc 41%, #cc3333 39.6%, #333333 13%, #cc9933 6.4%
  PASS has something to see: 3 meshes
  PASS length about 0.53u: 0.558u
  PASS height about 0.477u: 0.482u
  PASS depth about 0.53u: 0.558u
  PASS rests on y = 0: bottom at 0.001u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 6932
  PASS colours that show (3 or more, the second at least 4%): 4 colours over 1.5%, the second 39.6%
```
`--opts '{"closed":1}'` (last run, same flags):
```
## Object umbrella (opts {"closed":1}): length 0.437u (x), height 0.439u (y), depth 0.41u (z); 3 meshes (draw calls), 6932 triangles; about 58 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 33.8%, #ffffcc 31.1%, #333333 23.5%, #cc9933 11.6%
Colours from the back: #cc3333 38.5%, #ffffcc 36%, #333333 16%, #cc9933 9.4%
  PASS has something to see: 3 meshes
  PASS length about 0.53u: 0.437u
  PASS height about 0.477u: 0.439u
  PASS depth about 0.53u: 0.41u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 6932
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 31.1%
```
The picture shows a closed umbrella (see round 4 above).

## What I see in the render
- as the card shows it: an open red-and-white umbrella, dome up, points at the rim, gold J-hook below the shaft.
- three-quarter: same, dome depth and hook clear.
- side: hook curves towards +x as designed; dome reads.
- back: mirror of the front, colours and hook identical.
- from above: an 8-panel red/cream circle with the gold tip ball in the middle — like a beach umbrella from above.
No box- or blob-like views left.

## What still looks wrong
- The rib points past the rim are small; at seat size (about 97 px) the "points at the rim" tell is the weakest of
  the parts (the dome + hook carry the read).
- Closed state: the rib points poke out at the bottom of the furl slightly oddly, but it still reads as a closed
  umbrella. Leaning is a compromise the size box forces (a real furl'd umbrella standing on its hook stays upright
  and narrow); nothing floats — the lowest point of the hook rests on y = 0.