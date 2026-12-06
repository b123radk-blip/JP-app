# Report: 084-object-bus

## What I changed
Only `src/effects/pieces/objects/bus.js` (the stub → the bus). Three draw calls:

1. **body** — one `G.slab` of the side profile (near-vertical front, rounded roof and rear corners, skirt line at
   y 0.04), 0.23 u deep, bevel 0.2, city-bus red `0xcf4030`.
2. **glass & trim** — four pale-blue rounded windows along the upper half, a taller glass door with a dark divider
   near the front, a windscreen at the front, a rear window, a yellow destination-sign strip above the windscreen,
   dark front/rear bumpers, two warm headlight spheres, two red tail-light boxes.
3. **running gear** — two dark tyres (r 0.05 u) with grey hubs, half under the body, sticking slightly past its sides.

Four look-and-fix rounds (`object-check` + opening `views.png` each time):

- Round 1: all numbers passed, but a cream "roof band" read as a white slab **floating above the roof** in the
  three-quarter and side views.
- Round 2: lowered the band below the roof line — the floating slab remained. Test: recoloured it body-red in a
  throwaway run (`.cache/object/bus-test`, deleted after); the slab silhouette stayed, so the slab *was* the band —
  the body slab's bevelled sides curve in near the roof edge, so any thin box stood off the side reads as floating
  above the roofline.
- Round 3: deleted the band (it was decoration only) and lowered the destination sign so it cannot do the same.
  Floating slabs gone; every view reads as a bus.
- Round 4 (polish): windscreen a little wider/taller, lights slightly bigger. No new faults.

## Where I left the plan, and why
Nowhere — the object is built to the task's size, budget and part list.

## Checks (real last lines)

```
node --check src/effects/pieces/objects/bus.js   (no output)
node scripts/object-check.mjs bus --card w1410590 --yaw 0 --budget 4 --size "0.75 0.34 0.26"
## Object bus: length 0.769u (x), height 0.33u (y), depth 0.295u (z); 3 meshes (draw calls), 9466 triangles, 9 colours
  PASS length about 0.75u: 0.769u
  PASS height about 0.34u: 0.33u
  PASS depth about 0.26u: 0.295u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0.008u, z 0u
  PASS draw calls at most 4: 3
  PASS more than one colour: 9 (a sole, laces, a collar, windows: parts read by their colour)
```

## What I see in the render (last run, `.cache/object/bus/views.png`)
- **as the card shows it** (the learner's view): at once a bus — long red body, row of four pale windows, tall glass
  door, yellow destination sign at the roof front, two dark wheels with grey hubs.
- **three-quarter**: still a bus; windscreen and sign visible, door glass reads.
- **side**: reads as the rear three-quarter — big pale rear window, dark bumper, wheels.
- **back**: mostly a red flank with the window row and windshield at the far edge; the rear window is turned away at
  this angle, so this view is the plainest.
- **from above**: plain red roof with the window row and the yellow sign showing; no faults.

## What still looks wrong
- The roof is empty red from above; a roof vent or hatch would help but the 4-draw-call budget was spent on the parts
  the task lists.
- The "back" labelled view is the plainest angle (no rear window in frame); it still does not read as a box.
- Tyres overlap the body flank slightly by design (wheels sit half under the body); from the side the join is
  invisible, which is what the task asked for.
- Unrelated: a stray untracked `nul` file is in the repo root (the known `> nul` slip); I left it alone.