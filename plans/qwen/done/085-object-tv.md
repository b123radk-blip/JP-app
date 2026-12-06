# Report: 085-object-tv

## What I changed
`src/effects/pieces/objects/tv.js` only. Two draw calls:
1. **Body**: the wide thin frame (rounded-corner slab, near-black `0x101216`) standing on two feet (grey `0x33373e`)
   with short necks under the ends.
2. **Screen**: a rounded 16:9 slab sitting slightly proud of the frame's front face. Off (`opts.on` 0): dark grey
   `0x3a4149` with two faint diagonal shine strips. On (`opts.on` >= 0.5): bright sky (colour lerped by `opts.on`),
   a yellow sun disc top-left, two flat-bottomed green hill domes along the bottom, and the mesh's glow raised
   (0.32 -> 0.82) so the screen material is brighter. Power light: small box in the frame's bottom-right corner,
   red `0xe04535` off, green `0x4ad06a` on (lerped with `opts.on`).

## Rounds (look-and-fix)
1. First build: read as a TV from the front, but the bezel was weak (frame and screen almost the same tone). Committed early.
2. Fixed: darkened the frame, lightened the screen and the shine strips. Then checked the **on** state (temporarily
   defaulted `opts.on` to 1, rendered to `.cache/object/tv-on`, reverted): the hill spheres hung below the frame
   (green blobs at the feet, past the side and back views). Fixed: hills are now `THREE.Shape` elliptical domes with
   flat bottoms on the screen's bottom edge, sized inside the screen outline.
3. Final look at both states: off reads as a dark TV with a shine and a red light; on reads as a bright sky / sun /
   hills picture with a green light. Nothing pokes out of the frame in any view now.

## Checks (last lines of each)
Off state (`node scripts/object-check.mjs tv --card w1610400 --yaw 0 --budget 3 --size "0.42 0.32 0.12"`):
```
## Object tv: length 0.42u (x), height 0.3u (y), depth 0.1u (z); 2 meshes (draw calls), 2764 triangles, 6 colours
  PASS length about 0.42u: 0.42u
  PASS height about 0.32u: 0.3u
  PASS depth about 0.12u: 0.1u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS more than one colour: 6
```
On state: same command with the default flipped to 1, all numbers identical (the hills are inside the frame).
`npm test` ends `recipe check ok` (content check ok, 0 pairs at or above 0.72).

## What I see in the render
- as the card shows it: clearly a TV — dark bezel, grey screen, diagonal shine, red power dot, two feet.
- three-quarter: same, the thin panel edge shows; feet read.
- side: a thin panel on two T-feet; nothing sticks out (in the on render a tiny green speck is the power light
  seen edge-on — it is on the front face, fine).
- back: a plain dark slab on two feet — the back of a real TV is plain; acceptable.
- from above: the screen face and the feet; on state shows the sky through the top edge.

## What still looks wrong
- The back view is featureless (no vents or label); left plain on purpose, budget was better spent on the front.
- Height is 0.30u, a little under the middle of the 0.32u target but well within the 25% tolerance.
- The shine strips are only in the off state; a real screen has a shine on too, but on state reads by its picture.