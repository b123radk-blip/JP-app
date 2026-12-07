# Report: 122-object-car

## What the object is made of
`src/effects/pieces/objects/car.js`, one function, 3 draw calls, 3324 triangles:
- **Body (mesh 1):** one red (`0xd0362c`) rounded side-profile slab (`S.poly`, 8 points, r 0.05u, 0.84u deep): a low
  long lower body from y 0.15u, bonnet at 0.46u, a cabin set back on top with the roof at 0.795u between x 0.12u and
  -0.55u, rear screen down to the boot; plus a grey (`0x9aa0a8`) bumper strip standing proud at each end.
- **Glass & lights (mesh 2):** two pale-blue (`0xcfeaf7`) side windows with body-coloured pillars between them, on BOTH
  sides (`P.mirror`); a windscreen box on the bonnet-to-roof slope and a rear-glass box on the boot-to-roof slope;
  yellow (`0xffd95c`) headlight spheres at the nose, bright-red (`0xff5a48`) tail-light boxes at the rear.
- **Running gear (mesh 3):** four `P.wheel` tyres, r 0.167u (0.42 of the height across, as the task asks), grey hubs,
  centres at y 0.167u so the body hides over half of each and the wheels rest the car on y = 0.

Silhouette at the card view (yaw 0, level): a low red body, a window cabin on top, two big black wheels, a yellow
headlight dot at the nose and grey bumpers at each end — the brief's card-view feature. Fixed support: rests on y = 0
(wheel bottoms at 0u). One measurable feature: two round wheels below the windows (the probe's `tell` at the card view).
Size 2.27 x 0.794 x 0.957u against the task's 2.226 x 0.795 x 0.954u.

## Geometry changes after the first check (named defect, measured before/after)
- First verify passed everything, but the rear view (the check's "side" tile, yaw+90) was a plain red wall — a real
  family car has a rear glass there. Added a pale rear-glass box on the boot-to-roof slope (0.42 x 0.60u).
- That first rear glass read too large (about two thirds of the car's width in the rear view); shrank it to
  0.34 x 0.50u. Colour share `#ccffff` 13.7% -> 13.1%, all other numbers unchanged. No other file touched.

## Checks (last run, `node scripts/object-verify.mjs "plans/qwen/queue/122-object-car.md"`, plain state — the task has no Opts line)
```
## Object car: length 2.27u (x), height 0.794u (y), depth 0.957u (z); 3 meshes (draw calls), 3324 triangles; about 171 px wide at the learner's seat
Colours as the card shows it: #cc3333 66.1%, #333333 13.1%, #ccffff 13.1%, #9999cc 4.7%, #999999 1.9%, #ffcc66 0.7%
  PASS length about 2.226u: 2.27u
  PASS height about 0.795u: 0.794u
  PASS depth about 0.954u: 0.957u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0.01u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 3324
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 13.1%
VERIFY COMPLETE: geometry passed
```

## Views (opened after the final check)
- **as the card shows it:** low red body, two pale windows with a pillar, two big wheels with grey hubs, yellow headlight at the nose, grey bumpers at both ends — reads as a car.
- **three-quarter:** windscreen on its slope, cabin and wheels clear.
- **side (shows the rear, front faces away at yaw+90):** pale rear glass, red tail lights, grey bumper, wheels at the corners.
- **back (the other side):** side profile mirrored, windows and wheels on both sides.
- **from above:** roof, windscreen strip and both side windows.

## What still looks wrong
- The tail lights are bright red on a red body: they show as slight bumps at the rear end but under 1.5% of the card-view pixels, so the colour report does not list them separately.
- The headlight spheres are small at the seat (0.7% of pixels); they read as a yellow dot at the nose, not a lamp.
- The nose front is a plain red face (no grille); the brief did not ask for one.