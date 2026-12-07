# Report: 145-object-car-lo

## What the object is made of
`src/effects/pieces/objects/car-lo.js`, 3 draw calls, 3348 triangles (budget 3 dc / 8000):
1. **Body** — one red rounded side-profile slab (`G.slab(S.poly(...))`, 8 points, corners r 0.05u): low long lower
   body with a bonnet, cabin set back on top, boot at the back; plus two grey bumper strips standing proud at nose and rear.
2. **Glass & lights** — two pale-blue side windows per side mirrored to both sides (`P.mirror`) with a body-coloured
   pillar between; windscreen and rear glass on their slopes; yellow headlight spheres at the nose; a dark rear light
   panel with two big red lenses so the red light reads against the red body.
3. **Running gear** — four black tyres with grey hubs (`P.wheel`, r 0.167u = 0.42 of the height), centres at y 0.167 so
   the body hides over half of each; rests on y = 0.

Same brief and geometry as the verified `car.js` (task 122), which is what "same brief as task 122" asks for.

## Checks (last lines of `node scripts/object-verify.mjs "plans/qwen/queue/145-object-car-lo.md"`)
```
## Object car-lo: length 2.3u (x), height 0.794u (y), depth 0.957u (z); 3 meshes (draw calls), 3348 triangles; about 173 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 65.3%, #333333 14.7%, #ccffff 12.7%, #9999cc 4.7%, #999999 1.7%, #ffcc66 0.6%
  PASS has something to see: 3 meshes
  PASS length about 2.226u: 2.3u
  PASS height about 0.795u: 0.794u
  PASS depth about 0.954u: 0.957u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.005u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 3348
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 14.7%
VERIFY COMPLETE: geometry passed
```
There is one BRIEF WARN (not a failure): must-have 4 ("yellow headlight ... red light ... grey bumper") has no number,
so the checker cannot test its size; it is there in the geometry.

No geometry change was made: every check passed on the first build and no view showed a defect, so there is no
measured before/after to record.

## Views (.cache/object/car-lo/views.png, opened after the check)
- **as the card shows it**: low red body, cabin with two pale-blue windows and a pillar, two big black wheels with grey hubs; yellow headlight dot at the nose. Reads as a car.
- **three-quarter**: same silhouette with depth; wheels, windows and the grey bumpers show.
- **side** (rear view): red tail lenses on the dark panel, grey bumper strip, rear glass, both tyres below.
- **back** (front-three-quarter): nose, headlight, windscreen and the near-side windows.
- **from above**: red roof, windscreen and rear-glass slopes, side windows.

The card tell ("two round wheels below its windows") reads in the card view: the wheels are the biggest dark shapes
under the cabin line.

## What still looks wrong
- Nothing I could fix within the brief; the object is as specified. The checker's only complaint is the brief itself
  (unnumbered must-have 4), not the geometry.
- Commit: `car-lo: low-detail family car object (task 145)` on the current branch, not pushed.