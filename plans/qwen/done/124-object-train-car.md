# Report: 124-object-train-car

## What the object is made of
`src/effects/pieces/objects/train-car.js`, one function, 3 draw calls, 2968 triangles:
- **Body (mesh 1):** one white (`0xf2f5f7`) rounded-corner side-profile slab (`S.poly`, 4 points, r 0.2u, 1.42u deep,
  bevel 0.2 rounding the roof edges), y 0.42u..1.8u, x ±5.3u; plus a green (`0x2fa14b`) stripe box (10.5u x 0.16u)
  along the whole side at window-bottom height (y 0.82..0.98), on BOTH sides (`P.mirror`).
- **Side details (mesh 2), mirrored to both sides:** four dark-grey (`0x4d5761`) tall doors (0.62 x 1.26u, y 0.48..1.74)
  evenly spaced at x ±1.325, ±3.975, each with a small pale window; eleven pale-blue (`0x9ccfe8`) windows (0.42 x 0.48u,
  y 1.02..1.5) in `P.row`s between and beside the doors (3 + 3 + 3 in the bays, one at each end).
- **Running gear (mesh 3):** two bogies near each end — dark frames (1.5 x 0.18u) and 2 axles of black `P.wheel`s
  (r 0.21u, grey hubs) each, centres y 0.21u so the tyres rest the car on y = 0 — and a thin dark (`0x2f343a`) diamond
  pantograph on the roof at x 2u (four rotated arm boxes + a contact bar, top at 2.27u).

Silhouette at the card view (yaw 0, level): a long white box, a row of pale-blue windows, four dark doors, a green
stripe under the windows and small black wheels underneath — the brief's card-view feature. Fixed support: wheel bottoms
on y = 0, centred on x and z. One measurable feature: the long row of windows (the probe's `tell` at the card view).
Size 10.6 x 2.267 x 1.5u against the task's 10.6 x 1.908 x 1.537u (the height is +18.8% because of the pantograph,
within the 25%).

## Geometry changes after the first check (named defect, measured before/after)
1. **Details squashed to 1/3 size and the body 3.33x too big (first verify: length 35.33u FAIL, height 6u FAIL).**
   Two unit bugs: the `P.row` endpoints handed already-`L`-scaled coordinates to `win`/`door`/`dwin`, which scaled by
   `L` again (details squashed by u = 0.3 in the scene), and the body's `S.poly` profile points were raw numbers, not
   `L`-scaled (body 1/0.3x too big). Measured in the scene before: mesh boxes x ±0.578 (body raw) vs details x only
   ±0.15; after both fixes every mesh scales linearly with u (checked at u = 1 and u = 0.3 in node). Length
   35.333u -> 10.6u, height 6u -> 2.267u, depth 1.5u unchanged.
2. **Windows invisible against the body (first passing run: silver `0xdfe3e8` body with `0xcfeaf7` windows quantise to
   the same flat colour, #ccccff vs #ccffff).** Named defect: the card-view tell (row of windows) did not read.
   Body whitened to `0xf2f5f7`, windows deepened to `0x9ccfe8`; the flat card-view share of the window colour went
   0.9% (#ccffff) -> 17.2% (#99ccff) and the windows now read in every picture.

## Checks (last run, `node scripts/object-verify.mjs "plans/qwen/queue/124-object-train-car.md"`, plain state — the task has no Opts line)
```
## Object train-car: length 10.6u (x), height 2.267u (y), depth 1.5u (z); 3 meshes (draw calls), 2968 triangles; about 172 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffff 52.3%, #99ccff 17.2%, #666666 14%, #339933 9.8%, #333333 5.7%, #9999cc 1.1%
Colours from the back: #ffffff 52.3%, #99ccff 17.2%, #666666 13.9%, #339933 9.8%, #333333 5.7%, #9999cc 1.1%
  PASS has something to see: 3 meshes
  PASS length about 10.6u: 10.6u
  PASS height about 1.908u: 2.267u
  PASS depth about 1.537u: 1.5u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2968
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 17.2%
VERIFY COMPLETE: geometry passed
```

## What I see in the render (`.cache/object/train-car/views.png`, opened after the last check)
- **as the card shows it:** a long white carriage, a row of pale-blue windows, four dark doors with small windows, a
  green stripe under the windows, small black wheels at each end, a thin dark pantograph dot on the roof — reads as a
  train carriage, not a bus or container.
- **three-quarter:** the same side plus depth; windows and stripe wrap visibly, bogies read under both ends.
- **side (the train's end):** a plain rounded white end over the dark underframe and wheels — fine for a carriage end.
- **back:** the mirrored side, same windows/doors/stripe as the front side.
- **from above:** the long roof with the pantograph diamond clearly visible at x = 2u and the stripe along the side.
- Nothing floats or sinks; the wheels rest on the ground; no faults left that I can see.