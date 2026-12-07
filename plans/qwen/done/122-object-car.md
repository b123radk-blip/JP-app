# Report: 122-object-car

## What the object is made of
`src/effects/pieces/objects/car.js`, one function, 3 draw calls, 3348 triangles:
- **Body (mesh 1):** one red (`0xd0362c`) rounded side-profile slab (`S.poly`, 8 points, r 0.05u, 0.84u deep): a low
  long lower body from y 0.15u, bonnet at 0.46u, a cabin set back on top with the roof at 0.795u between x 0.12u and
  -0.55u, rear screen down to the boot; plus a grey (`0x9aa0a8`) bumper strip standing proud at each end.
- **Glass & lights (mesh 2):** two pale-blue (`0xcfeaf7`) side windows with body-coloured pillars between them, on BOTH
  sides (`P.mirror`); a windscreen box on the bonnet-to-roof slope and a rear-glass box on the boot-to-roof slope;
  yellow (`0xffd95c`) headlight spheres at the nose over a dark (`0x3a3a40`) grille strip between them; at the rear a
  dark light panel standing proud of the boot with two big red (`0xff2a1a`) lenses on it.
- **Running gear (mesh 3):** four `P.wheel` tyres, r 0.167u (0.42 of the height across, as the task asks), grey hubs,
  centres at y 0.167u so the body hides over half of each and the wheels rest the car on y = 0.

Silhouette at the card view (yaw 0, level): a low red body, a window cabin on top, two big black wheels, a yellow
headlight dot at the nose and grey bumpers at each end — the brief's card-view feature. Fixed support: rests on y = 0
(wheel bottoms at 0u). One measurable feature: two round wheels below the windows (the probe's `tell` at the card view).
Size 2.30 x 0.794 x 0.957u against the task's 2.226 x 0.795 x 0.954u.

## Geometry changes after the first check (named defect, measured before/after)
- First verify passed everything, but the rear view (the check's "side" tile, yaw+90) was a plain red wall — a real
  family car has a rear glass there. Added a pale rear-glass box on the boot-to-roof slope (0.42 x 0.60u).
- That first rear glass read too large (about two thirds of the car's width in the rear view); shrank it to
  0.34 x 0.50u. Colour share `#ccffff` 13.7% -> 13.1%, all other numbers unchanged. No other file touched.

## Round 2: the named fault "missing: a red light at the back end of the car" (`car-r1-describe`)
A fresh model describing the five views without the brief listed the tail lights nowhere: the old tail lights were
0.04 x 0.08 x 0.14u boxes of bright red (`0xff5a48`) on a red body, sunk in the sloping rear face and only 0.6% of the
card-view pixels, so the rear end read as a plain red wall with a grey bumper. Read the brief as a picture book draws
it: a car's back end shows two tail lights a child can point at, on a panel that is not the body colour. Fixed:
- a dark (`0x3a3a40`) light panel 0.09 x 0.14 x 0.80u standing proud of the rear face at x -1.075, y 0.33 (the body's
  rear surface is at -1.057..-1.102 there, so it stands 0.02-0.06u out);
- two red (`0xff2a1a`) lenses 0.04 x 0.10 x 0.20u on it at z +-0.26, standing 0.04u out of the panel;
- the headlights kept as spheres but a little bigger (r 0.055) and a dark grille strip 0.06 x 0.07 x 0.44u between them
  (the describe round also called the nose a plain red face).
Measured after: length 2.27u -> 2.30u (the task's 2.226u, within 25%), height 0.794u, depth 0.957u unchanged, 3 draw
calls, 3324 -> 3348 triangles. In the rear view (the check's "side" tile, yaw+90) the two red tail lights now read as
red blocks on a dark panel; at the card view they show edge-on as a dark-and-red block at the rear end. `#333333` (the
dark parts) 13.1% -> 14.7%; the red lens colour quantises with the body (`#cc3333` 65.3%), so it is below the 1.5% line
of the colour list even though it shows in the picture. No other file touched; `plans/qwen/objects/out/car-angles.json`
was not needed (the tail lights show in the check's own rear view).

## Checks (last run, `node scripts/object-verify.mjs "plans/qwen/queue/122-object-car.md"`, plain state — the task has no Opts line)
```
## Object car: length 2.3u (x), height 0.794u (y), depth 0.957u (z); 3 meshes (draw calls), 3348 triangles; about 173 px wide at the learner's seat
Colours as the card shows it: #cc3333 65.3%, #333333 14.7%, #ccffff 12.7%, #9999cc 4.7%, #999999 1.7%, #ffcc66 0.6%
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

## Views (opened after the final check)
- **as the card shows it:** low red body, two pale windows with a pillar, two big wheels with grey hubs, yellow headlight at the nose, grey bumpers at both ends, a dark-and-red block at the rear end — reads as a car.
- **three-quarter:** windscreen on its slope, cabin and wheels clear, the tail lights visible round the rear corner.
- **side (shows the rear, front faces away at yaw+90):** pale rear glass, two red tail lights on the dark panel, grey bumper, wheels at the corners.
- **back (the other side):** side profile mirrored, windows and wheels on both sides, tail lights round the rear end.
- **from above:** roof, windscreen strip and both side windows.
- Extra look at the nose (`object-check car --yaw -90`): yellow headlight spheres, a dark grille strip between them, grey bumper below.

## What still looks wrong
- The red lens colour quantises to the body red in the flat colour report, so the tail lights are only counted inside
  `#cc3333`; they read clearly in the rear view picture, but a colour-share check cannot name them.
- The describe round also called the nose drooping and the sides smooth (no door lines or handles). The brief asks only
  for the body, windows, wheels, lights and bumpers, so those were left alone.
- The rear view is still fairly slab-sided: a real family car flares over its rear wheels. Not a named fault.