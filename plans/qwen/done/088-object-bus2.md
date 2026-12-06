# Report: 088-object-bus2

## What I changed
`src/effects/pieces/objects/bus2.js` only. A city bus from the side (front +x), two draw calls:
- **body**: one `G.slab` of a 6-point side profile (`S.poly`, corners rounded 0.03, front-top and back-top chamfered
  so the roof curves into the windscreen face), 0.22u deep in z, red.
- **details** (one mesh): five pale side windows (`P.row` + `P.mirror`), a big pale windscreen (slab turned to face
  +x), a door near the front (pale glass above, dark panel below, plus a 0.014u dark mullion splitting the glass into
  two leaves), a dark destination strip with a yellow route line above the windscreen, two yellow headlight spheres,
  dark bumpers front and back, a small pale back window, a grey roof A/C pod, and four `P.wheel` wheels (dark tyre +
  grey hub) whose centres sit on the body's bottom edge (y 0.075, r 0.075) so half of each is below the body.

## Where I left the plan, and why
Nowhere — the object is done within every number of the brief.

## Checks (last run, `node scripts/object-check.mjs bus2 --card w1410590 --yaw 0 --budget 4 --size "0.75 0.34 0.26"`)
```
## Object bus2: length 0.772u (x), height 0.34u (y), depth 0.265u (z); 2 meshes (draw calls), 4436 triangles; about 127 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 53.8%, #ccffff 24.3%, #333333 16.3%, #9999cc 5%, #999999 0.5%, #ffcc33 0.1%
  PASS length about 0.75u: 0.772u
  PASS height about 0.34u: 0.34u
  PASS depth about 0.26u: 0.265u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0.002u, z 0u
  PASS draw calls at most 4: 2
  PASS triangles at most 8000: 4436
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 24.3%
```
`node --check` prints nothing. Commits: `bus2: first version...` then `bus2: door mullion, back window, roof pod...`. Not pushed.

## Rounds (look-and-fix)
1. **First build**: all checks PASS but the picture showed no windows, windscreen, door or strip — the pale share was
   only the hubs. Raycast found why: `G.slab`'s bevel keeps the OUTERMOST faces (z ±depth/2) full-size, so the body
   side surface is at z 0.110, not 0.088; my details at 0.084..0.100 were buried inside. Moved windows/door to
   z 0.112, windscreen/strip/headlights out to the front face, wheels out to ±0.105.
2. **Second build**: side, three-quarter and from-above read as a bus; windows, door and wheels all show. The front
   looked bare in the sheet's "side" tile (that tile is actually the back view), so I re-ran the check at `--yaw -90`
   to see the real front: windscreen, destination strip with yellow line, headlights and bumper all read well.
3. **Third build**: the door's glass alone could read as a sixth window, so I added a wide dark mullion; the back was
   a plain red slab, so I added a small pale back window; the top view was one red plane, so I added a grey roof pod.
   Verified the back with a close `look.mjs` zoom (the object-check back tile is too small to judge): the pale back
   window and roof pod show clearly. Opened the final `views.png` after this last change.

## What I see in the render (final, yaw 0, each view one line)
- **as the card shows it** (side): a red bus — five pale windows, door with dark mullion and panel, two dark wheels
  with grey hubs, headlight peeking at the front edge. Reads as a bus at a glance.
- **three-quarter**: same, with depth; the row of windows wraps the near side, door visible, wheels proud of the body.
- **side** (this tile is the back view): plain red rear with the bumper; the small pale back window is too small to
  judge in this tile but shows in the zoom render.
- **back** (the far side, -z): mirrored windows, red body, wheels — nothing missing.
- **from above**: red roof with the grey A/C pod, window rows down both sides, door at the front corner.
- The real front (checked at yaw ±90): big pale windscreen, dark destination strip with a yellow route line above it,
  two yellow headlights, dark bumper — reads as a bus front.

## What still looks wrong / could be better
- The destination strip is thin at seat size (the yellow line is only 0.1% of pixels); it reads as a dark band with a
  glint rather than text. Fine for a child's "bus" guess, but a real route number would need a decal.
- The wheels stick out ~0.02u past the body sides; stylised, but a wheel arch cut-out would be tidier.
- The front wheels sit a little far from the nose (x 0.20); moving them forward would crowd the door.
- The back is deliberately plain apart from the small window; if the model in the picture question picks "van" from
  the back view alone, the side view carries it.