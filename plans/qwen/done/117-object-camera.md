# Report: 117-object-camera

## What I changed
`src/effects/pieces/objects/camera.js` only. Built the camera at its real size, 0.069 x 0.048 x 0.042 u (0.13 x 0.09 x 0.08 m),
origin bottom-middle, centred on x and z, resting on y = 0:
- body: a black rounded slab (`S.roundRect` 0.069 wide x 0.040 tall, 0.030 deep, bevel 0.25), wider than tall;
- lens: a grey barrel cylinder r = 0.0132 (0.55 of the body height across) sticking out of the front middle to z = 0.021,
  with a dark blue glass disc centre and a small white glint in a second solidProp (roughness 0.2, so the glass shines);
- silver band: a thin light strip across the upper front, 0.0096 u (0.2 of the height) tall, sitting 0.002 u proud of the body;
- viewfinder bump on top at the left (dark box, 0.016 x 0.007), red shutter button on top at the right (r = 0.0038).
2 draw calls, 1312 triangles. `npm test` ends without FAILED (0 pairs >= 0.72).

## Where I left the plan, and why
Nowhere. Geometry needed no fix rounds: the first build passed every check and every view reads.

## Checks (last lines of the final `node scripts/object-verify.mjs` run)
```
## Object camera: length 0.069u (x), height 0.047u (y), depth 0.043u (z); 2 meshes (draw calls), 1312 triangles; about 69 px wide at the learner's seat
Colours as the card shows it: #000033 61%, #cccccc 19.4%, #999999 7.9%, #333366 6.4%, #333333 3.9%, #cc3333 0.9%
  PASS has something to see: 2 meshes
  PASS length about 0.069u: 0.069u
  PASS height about 0.048u: 0.047u
  PASS depth about 0.042u: 0.043u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.007u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1312
  PASS colours that show (3 or more, the second at least 4%): 5 colours over 1.5%, the second 19.4%
VERIFY COMPLETE: geometry passed
```
(The task supplies no options, so there is only the plain state; `object-verify` ran states `['plain']`.)

## What I see in the render (.cache/object/camera/views.png, opened once after the single build; no edits since)
- as the card shows it: a black box with a big round lens — grey ring, dark blue glass, white glint — front and centre;
  the silver band across the top, the viewfinder tab top-left and the red button top-right all read.
- three-quarter: the lens sticks out clearly from the front; the band and the top parts hold up.
- side: the dark body with the lens barrel protruding toward the viewer; the viewfinder bump reads as a top tab.
- back: a plain black box with the red button and viewfinder tab rising above the top edge — fine; a real camera's back is plain.
- from above: the band and the lens look right; the viewfinder bump is a small dark box.

## What still looks wrong
Nothing I would fix: the colour report shows #000033 at 61%, which is the quantiser merging the near-black body with the
dark blue glass; the parts still separate clearly in the picture (grey 19.4% + 7.9%, blue 6.4%, red 0.9%). The red button
is under 1.5% of pixels — the task asked only for a small red button on top, and the second colour is at 19.4%, so the
colour goal passes, but it would be the first thing I enlarge if the questions come back short.