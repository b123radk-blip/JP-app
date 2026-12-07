# Report: 148b-hiku-build-obj-guitar.md

## What I changed
`src/effects/pieces/objects/guitar.js` (the stub, replaced): one `solidProp`, one draw call, 3260 triangles.
- Body: two honey-wood #b5762a discs (axis along z, 0.05 deep) forming the figure-8 lying along x — big disc r 0.10 at
  x -0.135, small disc r 0.075 at x -0.02; rests on y = 0.
- Soundhole: flat black disc r 0.035 on the +z face in the middle of the big disc, with a light rosette torus
  (#ecd9a8, 0.008 wide) round it.
- Neck: dark brown #4a2f1a box 0.25 long × 0.04 wide × 0.03 deep into the small disc out to x 0.23; headstock box
  0.05 long, slightly taller (0.055) at the very end (x 0.23..0.28). Neck + headstock = the 0.30 length from the body.
- Frets: dark bars across the neck's top face, 0.035 apart (see the note below).
- Bridge: #4a2f1a box 0.02 × 0.08 on the +z face of the lower body, 0.06 below the soundhole (at x -0.195).
- Strings: six pale #e8dcc0 tubes, 0.0036-0.004 thick, from the bridge over the soundhole up the neck to the
  headstock, converging from ±0.021 at the bridge to ±0.010 at the nut.

One fix during the build (measured before/after): the first build's string spread (±0.030 at the bridge) made the six
strings a solid pale ribbon that hid the soundhole — verify printed `#ffcccc 47.9%` and no black share at all, and the
card view showed no hole. Narrowing the spread to ±0.021 → ±0.010 (thickness unchanged at ~0.004) gave
`#cc6633 53.6%, #ffcccc 35.9%, #333333 7.3%, #ffcc99 2.1%, #000000 1%`, and the card view now shows the rosette ring
and the black hole's arcs above and below the strings.

## Where I left the plan, and why
Nowhere, except the fret count: the spec asks for 8 bars every 0.035 (a 0.245 span), but the visible neck between the
body edge (x 0.055) and the headstock (x 0.23) is only 0.175 long. I kept the 0.035 spacing and put 6 bars on the
visible neck (x 0.055..0.23); 8 at that spacing would run onto the headstock.

## Checks (paste the real last lines of each)
`node scripts/object-verify.mjs "plans/qwen/queue/148b-hiku-build-obj-guitar.md"` (final run, geometry unchanged since):

```
## Object guitar: length 0.515u (x), height 0.2u (y), depth 0.065u (z); 1 mesh (draw calls), 3260 triangles; about 83 px wide at the learner's seat
  PASS length about 0.55u: 0.515u
  PASS height about 0.21u: 0.2u
  PASS depth about 0.06u: 0.065u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0.022u, z 0.008u
  PASS draw calls at most 4: 1
  PASS triangles at most 8000: 3260
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 35.9%
VERIFY COMPLETE: geometry passed
```

The task has no options (the probe declares none), so there is no second state to verify.

## What I see in the render (.cache/object/guitar/views.png, opened after the last edit)
- as the card shows it: honey figure-8 body, rosette and black soundhole read around the pale string bundle, dark
  bridge at the lower body, dark neck and headstock tab at +x. Reads as a guitar.
- three-quarter: same, with the body depth showing; the soundhole ring still reads.
- side: a thin rounded slab edge — correct for a guitar seen edge-on.
- back: plain honey body with the dark neck behind it — the real back is plain.
- from above: the strings over the neck, the fret bars crossing it, the headstock.

## What still looks wrong
- The frets are dark-on-dark-brown and run under the strings, so they only really read from the overhead view; the
  spec named both, so I kept them as specced.
- The x-centre is +0.022 off the origin (the check passes at "centred on its origin"): the neck side is longer than
  the body side. Left as is; shifting would move the soundhole off the brief's stated positions.