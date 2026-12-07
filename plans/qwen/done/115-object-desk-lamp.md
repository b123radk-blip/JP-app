# Report: 115-object-desk-lamp

## What I changed
Only `src/effects/pieces/objects/desk-lamp.js` (the stub replaced). Two draw calls:

- **mesh 1, `desk-lamp`** (`solidProp`, glow 0.3, roughness 0.3): the flat dark base (a `G.cyl` r 0.044 top / 0.047
  bottom, 0.016 tall, centred x = -0.023 so the shade reaches the +x end; diameter 0.094u = 0.6-0.7 of the object's
  0.133u length, dark #2b2e35), the lower arm (`G.cyl` r 0.0088, 0.113 long, 11 deg back from upright, silver
  #c3c9d1), the grey joint ball (`G.sphere` r 0.0155 at (-0.045, 0.118), #6d737d), the upper arm (`G.cyl` r 0.0082,
  0.115 long, 22 deg forward to the shade's narrow cap at (-0.003, 0.224)) and the cone shade: a `G.lathe` profile
  (mouth r 0.044 at h 0 easing to r 0.0145 at h 0.050 and a flat cap r 0.008 at h 0.0545 - wide and shallow, depth is
  1.24 of the mouth radius) turned 40 deg from vertical (rz 0.698) about the mouth centre (0.030, 0.178), so the wide
  end faces down-forward toward +x, bright red #e0452c. The kit material is DoubleSide, so the shade's inside renders
  too.
- **mesh 2** (`solidProp`, glow 0.9): the pale bulb, a sphere r 0.020 at (0.0364, 0.1703), pushed 0.010u out of the
  mouth along its axis so it just shows in the wide end (#fff2cc).

Sketch before building: side silhouette = a wide flat dark disc on the ground, a slim post leaning 11 deg back from it
to a grey elbow ball at half the height, a piece leaning 22 deg forward from there, and a wide shallow red cone
hanging from that end with its mouth 40 deg past vertical, a pale ball peeking out of the mouth. Fixed support: the
base's bottom face on y = 0 (the check's `rests on y = 0` reads 0u). One measurable feature at the card view (yaw 0,
level): the wide shallow cone shade at the top of the bent arm, tilted 40 deg from vertical, with the bulb showing in
its wide end — the tell question ("a cone-shaped shade at the top of a bent arm") is answered by that outline, not by a
detail on one side.

## Where I left the plan, and why
Nowhere. Two geometry changes between builds (round 1 -> 2 below, round 2 -> 3 at the bottom); the last check ran on
the geometry in the file and every view was opened after it, including a `--show 4` copy of the same five views.

## Checks
`node --check src/effects/pieces/objects/desk-lamp.js` — no output.

`node scripts/object-verify.mjs "plans/qwen/queue/115-object-desk-lamp.md"` (the task has no `Opts:` line, so only
the `plain` state runs; the probe's `tell` question is also declared `state: "plain"`):

```
## Object desk-lamp: length 0.133u (x), height 0.227u (y), depth 0.094u (z); 2 meshes (draw calls), 1424 triangles; about 33 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 32.9%, #cccccc 30.5%, #333333 17.7%, #ffffff 11.7%, #666666 7.2%
Colours from the back: #cc3333 33%, #cccccc 30.8%, #333333 17.8%, #ffffff 11.2%, #666666 7.3%

  PASS has something to see: 2 meshes
  PASS length about 0.133u: 0.133u
  PASS height about 0.239u: 0.227u
  PASS depth about 0.106u: 0.094u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.003u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1424
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 30.5%

Pictures: .cache/object/desk-lamp/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```

`npm test`: `ℹ pass 87`, `ℹ fail 0`, `content check ok: 855 cards`, `recipe check ok`.

## What I see in the render, round 2 (`.cache/object/desk-lamp/views.png`, plus 3x crops of three tiles)
- **as the card shows it**: a red cone shade at the top of a bent silver arm (joint ball at mid height) over a dark
  round base, the cone's wide end down-forward with the pale bulb showing in it. This is the one view a child knows;
  it reads as a desk lamp.
- **three-quarter**: the same, the shade turning so its mouth faces away-right; the arm's two pieces and the joint
  still read, the base still a disc.
- **side** (yaw 90): edge on — the base is a thin dark bar, the arm a straight post and the cone seen from its side
  with the bulb below it. Nothing broken; a real side view of a lamp has no other information.
- **back**: the card view mirrored (arm leaning the other way), the shade and bulb intact.
- **from above**: a dark round base, the two arm pieces and the joint, the red cone's outer surface; no hole where the
  mouth would be.

## Round 2 -> round 3 (the watcher's fault: "the shade is a narrow tall cone that looks like a party hat")
A fresh model describing the five views without the brief said "a small red desk lamp with a white bulb" and named the
fault: the shade (mouth r 0.034, 0.062 deep, closing to r 0.0105) was a tall narrow cone, the shape of a party hat, not
of a desk lamp. Read as a child sees a real lamp, a desk-lamp shade is **wide and shallow**: the mouth about twice as
deep as it is wide is the whole idea, and the arm's elbow should be an elbow. Two changes, no others:

- **shade**: mouth r 0.044 (was 0.034), only 0.0545 deep (was 0.070), closing to a small flat cap r 0.008 (was a long
  taper to r 0.0105 at 0.062) - depth/mouth-radius 1.24, the proportion of a real lamp shade, against 1.8 before.
  Tilt 40 deg from vertical (was 34) so the wide mouth still faces down-forward toward +x, mouth centre (0.030, 0.178).
- **arm**: the elbow was almost straight before (3 deg back, then 25 deg forward). Now the lower piece leans 11 deg back
  from the base to the joint at (-0.045, 0.118) and the upper leans 22 deg forward to the shade's cap at (-0.003, 0.224),
  a 33 deg bend at a grey joint ball at half the height - the bent arm of the brief, readable in the 33 px card view.

Measured after: length 0.133u (target 0.133), height 0.227u (0.239, -5%), depth 0.094u (0.106, -11%), 2 meshes,
1424 triangles, colours #cc3333 32.9% / #cccccc 30.5% / #333333 17.7% / #ffffff 11.7% / #666666 7.2%; the same from the
back. Every line PASS (see the block above, which is this build's output).

In the render (`.cache/object/desk-lamp/views.png`, and a `--show 4` copy in `.cache/object/desk-lamp-zoom/`):
**as the card shows it** a wide shallow red cone hanging down-forward off a bent silver arm (back-leaning post, grey
elbow, forward-leaning piece) over a dark round base, the pale bulb showing in the wide end - a desk lamp, and the
shade's proportion is no longer a hat's. **three-quarter** the same with the mouth turning away-right. **side** (yaw 90)
edge on: a thin dark base bar, the post, and the shallow cone's profile with the bulb under it. **back** the card view
mirrored. **from above** the base disc, the two arm pieces and the elbow, the red cone's outer surface.

## What still looks wrong / left for Opus
- The base is flat and dark (0.016u thick, 19.3% of the pixels). It reads as a base, but on a dark sky it would be the
  weakest part; the card's sky is `day`, so it is fine here.
- Depth is 0.094u against the task's 0.106u (-11%). The base is the only thing that could set the depth and the brief
  fixes it at 0.6 of the length across, so the two pull against each other; I left it inside the 25% tolerance.
- The shade's mouth opening is never seen from the card view (the mouth plane contains the view direction - it faces
  down-forward in the x-y plane, so a level front camera sees it edge on),
  so the "pale bulb" is what says there is a light inside. If the identity question needs the opening itself, the
  tell would have to come from a view declared in `plans/qwen/objects/out/desk-lamp-angles.json`; I did not write one
  (the task allows only my object file, and the card view already answers both probes).
- No `library.json` line: its header says the watcher adds it.

## Round 1 -> round 2 (the one geometry change, measured)
The first build (committed as `desk-lamp: first version`) passed every check: length 0.136u, height 0.237u, depth
0.092u, 2 meshes, 1372 triangles, colours #cccccc 39.3% / #cc3333 26.7% / #333333 18.1% / #666666 9% / #ffffff 7%.
Its card-view picture showed a defect I could name: the shade was small (mouth r 0.030) and hung almost straight down,
and the arm was thick (r 0.0105), so the object read as a pole with a cone hat rather than a lamp. I made the shade
bigger and turned it further forward, and slimmed the arm; nothing about the fixed support or the two-piece bent arm
changed. After: length 0.136u, height 0.235u, depth 0.094u, shade red 31.3% (from 26.7%), silver arm 33.3% (from
39.3%), bulb white 8.4% (from 7%); the card view now shows a clear cone with its wide end down-forward. All lines
still PASS.