# Report: 096-object-rice-bowl

## What I changed
Only `src/effects/pieces/objects/rice-bowl.js` (the stub). Three draw calls, built at real size, resting on y = 0, bowl
centred on the origin, chopsticks along x:

1. **The bowl** (`solidProp`, indigo glaze `#2e4b7d` + dark foot `#1b2a48`): a `G.lathe` profile turned 30 ways — a small
   foot ring, a curved belly flaring out to a wide, shallow rim (outer radius 0.034u, rim top y 0.0195u), the lip folded
   back down the inside so the rim shows its thickness; plus a short dark cylinder for the foot ring.
2. **The rice** (`solidProp`, white `#fbf7ec` mound + `#e4d9bd` grain bumps): a second lathe whose profile rises inside the
   bowl and heaps a broad rounded top 0.013u above the rim (peak y 0.0325u), plus 40 small squashed spheres in five rings
   standing out of the surface (three across the top, two down the flank) so the white reads as rice and not as a ball.
3. **The chopsticks** (`solidProp`, wood `#d8974a` + lacquer `#3f2d1b`): two tapered `G.cyl` sticks (radius 0.0019u at the
   square end to 0.0010u at the tip) along x, 0.115u long so they overhang the rim by ~0.024u each side, tips toward +x,
   each with a short dark lacquered band at its square end. They are laid a little above one another (y 0.0316u and
   0.0344u, tilted ~0.6° down toward +x): at yaw 0 the camera looks along z, so two sticks at the same height would
   project on top of each other and read as one thick bar.

## Where I left the plan, and why
Nowhere — the object is built, at size, within budget.

## Checks (paste the real last lines of each)
`node scripts/object-check.mjs rice-bowl --card w1523940 --yaw 0 --budget 3 --size "0.117 0.037 0.069" --show 3.5`

```
## Object rice-bowl: length 0.115u (x), height 0.037u (y), depth 0.068u (z); 3 meshes (draw calls), 4596 triangles; about 80 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333366 43.5%, #ffffff 20.9%, #cc9933 15.5%, #333333 10.3%, #cccccc 9.8%
Colours from the back: #333366 42.2%, #ffffff 20.4%, #cc9933 15.9%, #333333 11.3%, #cccccc 10.3%

  PASS has something to see: 3 meshes
  PASS length about 0.117u: 0.115u
  PASS height about 0.037u: 0.037u
  PASS depth about 0.069u: 0.068u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 4596
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 20.9%
```

`npm test` after the change: `tests 88 / pass 87 / fail 0`, `content check ok: 855 cards`, `recipe check ok`.

## The loop I ran (look, then fix)
- **Round 1** (first build): bowl good, but the rice mound was only a thin white lens squeezed between the rim and the
  chopsticks (7% white), and the lacquered ends were so thick and long (16% of pixels) that the pair read as one rolling
  pin with black handles. -> heaped the rice higher with a broader top, thinned the sticks, shortened the bands.
- **Round 2**: rice visible, sticks read as two, but the white heap was still small against a deep bowl. -> lowered the
  rim (0.0245 -> 0.0205) and raised the mound, so the white takes more of the silhouette.
- **Round 3**: I widened the mound too much and its flank poked **through** the bowl wall (white 39%, a white band round
  the outside of the bowl). -> pulled the below-rim part of the mound back inside the wall (0.0295u at rim height) and let
  it bulge only above the rim.
- **Round 4**: at yaw 0 the two chopsticks superimposed and read as ONE bar. -> offset them in y by 0.0028u (and z by
  0.020u), which shows both from the front, and lowered the pair onto the heap so the lower stick sinks into it.
- **Round 5** (last picture): opened `.cache/object/rice-bowl/views.png` after the final change (this is the picture above).

## What I see in the render (each of the six views, one line each, and any fault left)
- **as the card shows it (yaw 0)**: a blue bowl with a foot, a white mound of rice heaped over the rim, two thin orange
  sticks with dark ends laid across it — reads as a bowl of rice with chopsticks.
- **three-quarter**: same, the mound's grain bumps show; the far stick reads clearly over the near one.
- **side**: the clearest view: bowl, heap, and the two sticks fanning slightly; good.
- **back**: same as the front (the object is symmetric in z except for the sticks' heights); fine.
- **from above**: a white disc of rice with grain bumps and two chopsticks across it — good.
- Faults left: see below.

## What still looks wrong
- The upper chopstick floats a little (about 0.003u) over the lower one and over the heap at its overhanging end: it is
  meant (that offset is what makes two sticks show from the front), but on a real bowl both would touch the rice.
- The bowl is shallow and wide (0.068u across, 0.0195u to the rim) because the whole thing must stay inside 0.037u of
  height with the rice heaped above it; it reads more like a shallow dish than a deep rice bowl.
- The grain bumps are all one size and stand in even rings; from above they look slightly like polka dots rather than
  loose grains.
- No `plans/qwen/objects/rice-bowl-angles.json` was written: the tell (white heap in a round bowl) reads from every view
  in the picture, and no detail needed a fair angle.