# Report: 143-object-desk-lamp-lo

## What I changed
Only `src/effects/pieces/objects/desk-lamp-lo.js` (the stub replaced). Two draw calls:

- **mesh 1, `desk-lamp-lo`** (`solidProp`, glow 0.3, roughness 0.3): the flat dark base (a `G.cyl` r 0.038 top /
  0.040 bottom, 0.014 tall, centred x = -0.025 so the shade reaches the +x end; diameter 0.080u = 0.6 of the object's
  0.133u length, dark #2b2e35), the lower arm (`G.cyl` r 0.0080, 0.107 long, leaning 5 deg back from the base to the
  joint), the grey joint ball (`G.sphere` r 0.0150 at (-0.040, 0.120), #6d737d), the upper arm (`G.cyl` r 0.0075,
  0.114 long, 18 deg forward to the shade's narrow cap at (-0.005, 0.228)) and the cone shade: a `G.lathe` profile
  (mouth r 0.0430 at the bottom easing to a cap r 0.012 at h 0.0495 and r 0 at h 0.052) turned 40 deg from vertical
  (rz 0.698) about the mouth centre (0.0285, 0.188), so the wide end faces down-forward toward +x, bright red
  #e0452c. The kit material is DoubleSide, so the shade's inside renders too.
- **mesh 2** (`solidProp`, glow 0.9): the pale bulb, a sphere r 0.017 at (0.0365, 0.1795), pushed 0.012u out of the
  mouth along its axis so it just shows in the wide end (#fff2cc).

Sketch before building: side silhouette = a wide flat dark disc on the ground, a slim post leaning 5 deg back from it
to a grey elbow ball at half the height, a piece leaning 18 deg forward from there, and a red cone hanging from that
end with its mouth 40 deg past vertical, a pale ball peeking out of the mouth. Fixed support: the base's bottom face on
y = 0 (the check's `rests on y = 0` reads 0u). One measurable feature at the card view (yaw 0, level): the cone shade at
the top of the bent arm, tilted 40 deg from vertical, with the bulb showing in its wide end — the tell question ("is
there a cone-shaped shade at the top of a bent arm?") is answered by that outline, not by a detail on one side.

## Where I left the plan, and why
Nowhere. No geometry changes between builds — the first check passed every line and the views read; the final check
ran on the committed geometry and its views were opened after it.

## Checks
`node --check src/effects/pieces/objects/desk-lamp-lo.js` — no output.

`node scripts/object-verify.mjs "plans/qwen/queue/143-object-desk-lamp-lo.md"` (the task has no `Opts:` line, so only
the `plain` state runs; the probe's `tell` question is also declared `state: "plain"`):

```
## Object desk-lamp-lo: length 0.126u (x), height 0.234u (y), depth 0.086u (z); 2 meshes (draw calls), 1372 triangles; about 31 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 33.9%, #cccccc 32.2%, #333333 15.6%, #ffffff 10.5%, #666666 7.8%
Colours from the back: #cc3333 33.6%, #cccccc 32.6%, #333333 15.7%, #ffffff 10.2%, #666666 7.9%

  PASS has something to see: 2 meshes
  PASS length about 0.133u: 0.126u
  PASS height about 0.239u: 0.234u
  PASS depth about 0.106u: 0.086u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.002u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1372
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 32.2%

Pictures: .cache/object/desk-lamp-lo/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```

The verifier also printed two BRIEF WARN lines (must-haves 3 and 4 name no number); they are warnings about the task's
own wording, not the geometry, and the task file is not mine to change.

## What I see in the render (`.cache/object/desk-lamp-lo/views.png`, five views)
- **as the card shows it**: a red cone shade at the top of a bent silver arm (joint ball at mid height) over a dark
  round base, the cone's wide end down-forward with the pale bulb showing in it. Reads as a desk lamp.
- **three-quarter**: same silhouette from the right front; the shade, bulb and bent arm all still read.
- **side**: the shade seen end-on (a red fan shape) with the arm behind it; the bend of the arm shows.
- **back**: the mirror of the card view; shade, bulb, arm and base all read (the lamp is symmetric in z).
- **from above**: the round base, the two arm pieces and the shade's cone; nothing strange.

## What still looks wrong
- Depth is 0.086u against the target 0.106u (within the 25% tolerance, but the lowest of the three measurements);
  the base and shade are each 0.08-0.086u across, which is what the real lamp's proportions give. Left as is.
- At the seat (Show 1.5) the lamp is only about 31 px wide; the bulb and the joint ball are the finest parts.
  They still show in the check's colour shares (10.5% and 7.8%), so I left them.