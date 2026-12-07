# Read-back: 135-readback-calibration.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)). A fresh model read each brief (no code, no files) and said back what it would build.
**5 of 12 clear**


## plans/qwen/queue/100-object-wall-clock.md

```
(node:34324) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: CLEAR (wall-clock: "A small picture-book wall clock facing +z: a thick red ring around a white face with 12 black tick marks (four longer at 12/3/6/9), a short thick hour hand and long minute hand frozen at 10:10, and a black centre cap, exactly 0.159u x 0.159u x 0.027u.")
  part: rim: bold red (#d92b2b) ring, outer diameter 0.159u, ~0.027u deep, centred at origin, axis along z (draw call 1)
  part: face: flat white (#ffffff) disc radius ~0.065u just inside the rim, at z=0 facing +z (draw call 2)
  part: ticks: 12 black (#1a1a1a) boxes near the face edge; 8 small ~0.006x0.012u, 4 big at 12/3/6/9 ~0.009x0.018u, flat on the face at z~0.002u (draw call 3, merged)
  part: hour hand: short thick black pointer, centre to ~0.032u, ~0.008u wide, z~0.004u, rotated by opts.h (default 10)
  part: minute hand: longer thinner black pointer, centre to ~0.055u, ~0.005u wide, z~0.006u, rotated by opts.m (default 10)
  part: centre cap: small black cylinder r~0.006u at the centre, z~0.007u on top of both hands (draw call 3, merged)
```

## plans/qwen/queue/104-object-bag.md

```
(node:34220) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: BRIEF UNCLEAR (bag: "A picture-book tan leather shoulder bag facing the viewer: soft rounded-rectangle body, darker flap folded over the top front with a small gold buckle, dark brown strap arcing high above, cream stitching around the flap edge.")
  part: body: soft-edged box, leather tan #b5773a, 0.212 x 0.13 x 0.08 u, resting on the ground centred at x=0 z=0
  part: flap: thin slab darker leather #8a5426, 0.21 x 0.075 x 0.086 u, draping over the body's top edge and down its front face
  part: buckle: small gold #e0a832 rectangular frame 0.035 x 0.03 u with a short strap tongue, centred on the flap's front lower edge
  part: strap: dark brown #5f3a1c curved tube radius ~0.008 u, arching from the body's upper edges to a peak ~0.15 u above the body in the x-y plane (total height ~0.30 u)
  part: stitching: line of small cream #f0e2c0 dashes around the flap's free edge, the other shade
  part: budget: merged into at most 3 draw calls, e.g. body, flap+strap+buckle, stitching
  FAIL unclear: "a long strap rising in an arch above it": a long shoulder strap that rises high and attaches at the bag's sides/ends / or / a shorter top handle arch attached only at the top corners
  FAIL unclear: "At most 3 draw calls": the limit includes every part (buckle, strap, stitching must all merge into <=3 meshes) / or / the limit is a soft guideline for the main shapes and small details may add meshes
```

## plans/qwen/queue/106-object-teacup2.md

```
(node:34688) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: CLEAR (teacup2: "A small tall handle-less yunomi on a tiny foot ring, lower two-thirds deep blue-green, top third pale cream, flat pale-green tea visible below the rim, three white steam wisps rising above it")
  part: cup: single lathe with foot ring in profile, walls ~0.08 of width thick, open hollow top, 0.042u diameter at rim tapering slightly narrower downward, 0.048u tall, vertex-colour two-tone glaze (top third pale cream, rest deep blue-green), base on ground
  part: tea: flat pale-green disc, radius = inner cup radius (~0.017u), horizontal, 0.0072u (0.15 of height) below the rim
  part: steam: three wavy thin white wisps merged into one mesh, rising from just above the rim up to ~0.07u above it
```

## plans/qwen/queue/107-object-bag2.md

```
(node:28676) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: CLEAR (bag2: "A tan soft shoulder bag from the front: rounded slab body, darker brown flap over the top half with one small gold button and a light stitch edge, and one thin leather strap arching twice the bag height above it.")
  part: body: rounded-corner slab with soft edges, slight front bulge, tan leather, 0.212u x 0.159u x ~0.06u deep, centred at origin facing +z
  part: front flap: darker brown rounded panel, ~0.19u x 0.08u, covering the top half of the front face, on the +z surface
  part: buckle: one small gold disc ~0.015u across, middle of the flap, only metal part
  part: stitching: thin light-cream line along the flap's bottom and side edges
  part: strap: one flat tan band ~0.008u wide (0.04 of bag width), leaving both top corners and arcing to ~0.32u above the body's top, no other handle
```

## plans/qwen/queue/109-object-bag3.md

```
(node:24088) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: BRIEF UNCLEAR (bag3: "A tan soft shoulder bag seen from the front: rounded slab body with a slightly bulged front, darker flap over its top half with a single gold button and a pale stitch line, and one long thin strap arching from the two top corners to a peak 0.07u above the body, leaving open space under the arch.")
  part: body: rounded slab (S.roundRect r=0.02u), tan leather, 0.21u x 0.085u x 0.08u, on y=0, front bulging 0.006u
  part: front flap: darker rounded panel, thin, covering front from y 0.045 to 0.085 at the front face
  part: button: one gold disc/cylinder 0.008u across at the flap's centre
  part: strap: one flat band 0.0085u wide x 0.003u thick, G.tube arch from (x -0.1, y 0.085) to (x +0.1, y 0.085) peaking at y 0.155
  part: stitching: thin light-cream tube along the flap edge
  FAIL unclear: "ONE flat band 0.0085u wide and 0.003u thick": the 0.0085u width lies in the arch plane (band seen edge-on-ish from the front, thin 0.003u facing forward in z) / or / the flat face of the band turns toward the viewer (0.0085u wide along z, thin 0.003u in the arch plane)
```

## plans/qwen/queue/119-object-shirt.md

```
(node:26004) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: BRIEF UNCLEAR (shirt: "A blue T-shirt standing upright facing the viewer: a flat T silhouette with short sleeves angled down at the shoulders, a dark round neck notch at the top centre, one white stripe across the chest, darker cuffs and bottom hem.")
  part: body: flat extruded T-shape (S.poly), blue #2563c4, 0.265u x 0.371u x 0.027u, centred at origin facing +z, sleeves ~0.05u long at top corners angled down ~30 degrees
  part: neck notch: dark curved notch at the top middle of the body, ~0.06u wide, ~0.03u tall
  part: chest stripe: white horizontal band across the chest, ~0.16u wide, ~0.035u tall, centred on body height
  part: cuffs: darker-blue bands at both sleeve ends, ~0.02u wide
  part: bottom hem: darker-blue band along the bottom edge, torso width, ~0.025u tall
  FAIL unclear: "a round neck opening: a dark curved notch": a notch cut through the T outline (a real hole, background visible) / or / a dark curved shape applied on the front surface (no hole)
  FAIL unclear: "one bold colour (blue or green)": either colour is acceptable, builder picks (both satisfy the brief, so not a contradiction, but a picker must choose)
  FAIL unclear: "at most 3 draw calls": stripe, notch, cuffs and hem must be merged/textured into the body mesh / or / details as separate meshes within the 3-call budget
  FAIL unclear: "angled down": sleeve axis slopes downward from shoulder to cuff (~30 degrees) / or / sleeves hang vertically with only the shoulder seam angled
  FAIL unclear: "dark curved notch / darker cuffs and hem": darker shade of the chosen body colour / or / near-black / neutral dark shade
  FAIL unclear: "0.5 x 0.7 x 0.05 m ... 0.265u long (x)": 0.265u is the torso width excluding sleeves / or / 0.265u is the overall width including the sleeve tips
  FAIL unclear: "front (+z)": the visible front of the shirt faces +z, back is plain / or / the shirt's front graphic faces +z but both faces may show the stripe
  FAIL unclear: "darker cuffs at the sleeve ends and at the bottom hem": bands on the front face only / or / bands wrapping the full 0.027u depth
  FAIL unclear: "Q2 yes": both sleeves count as 'at the top' even though angled down / or / only horizontal sleeves count as 'at the top'
  FAIL unclear: "identity question also turns it": the back must also read as a shirt (plain back is fine) / or / the back needs distinct detail
  FAIL unclear: "flat T shape": a single flat slab 0.027u deep throughout / or / slightly shaped body (waist taper) within the flat reading
  FAIL unclear: "a white stripe across the chest": one horizontal band only / or / multiple stripes (the word 'stripe' is singular, so one)
  FAIL unclear: "card view (yaw 0, level)": orthographic-style flat view where the 0.027u depth is invisible / or / perspective view showing slight depth
  FAIL unclear: "S.poly outline": one polygon path for the T silhouette / or / poly with a hole for the neck
```

## plans/qwen/queue/108-object-teacup3.md

```
(node:9760) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: BRIEF UNCLEAR (teacup3: "A small tall handleless yunomi on a table, straight sides widening slightly to the rim, cream band around the top third over a deep blue body, narrow foot ring, flat pale-green tea surface visible below the open rim, three thin wavy pale steam strands rising above the opening.")
  part: cup body: lathe, straight sides flaring slightly to rim, hollow open top, walls 0.08 of width thick, ~0.042u wide x 0.048u tall, deep blue lower two thirds with pale cream band on top third, centred sitting on y=0
  part: tea: flat pale-green disc just inside the inner wall radius, ~0.016u radius, sitting 0.0072u (0.15 of cup height) below the rim, horizontal
  part: foot ring: small narrow ring at the bottom, ~0.016u radius, few mm tall, same dark glaze, cup resting on it
  part: steam (steam:1 only): 2-3 thin pale wavy strands rising 0.01-0.02u above the rim, gently curved, vessel unchanged
  FAIL question "Do thin pale strands rise above the opening?": the brief leads to "yes", the probe file expects "no"
```

## plans/qwen/queue/111-object-fridge.md

```
(node:2828) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: BRIEF UNCLEAR (fridge: "A tall white fridge on a dark grey kick strip, front to camera: a thin dark gap line across the front at 65% of the height giving a short top door and tall bottom door, each with a long dark grey bar handle stood off the front near the right edge.")
  part: body: rounded-edge box, white/pale mint, 0.318 x 0.865 x 0.345u, sitting on the plinth (y 0.036-0.901)
  part: plinth: dark grey box 0.30 x 0.036 x 0.33u flush at the bottom, y 0-0.036, slightly inset
  part: door gap: near-black slab on the front face ~0.30 x 0.012 x 0.008u proud at z +0.1725, centred y 0.586
  part: top handle: dark grey bar 0.0095 x 0.24 x 0.012u standing ~0.015u off the front, ~0.045u in from the right edge, spanning most of the short top door
  part: bottom handle: dark grey bar 0.0095 x 0.42 x 0.012u, same offsets, spanning most of the tall bottom door below the gap
  part: draw calls: body 1 + merged dark mesh (plinth, gap, both handles) 1 = 2 of 3
  FAIL unclear: "handles ... near the right edge": the right edge as seen by the viewer in the card view (front faces +z, so world -x) / or / the object's own right side (world +x), which appears on the viewer's left in the card view and flips when the identity question turns it
```

## plans/qwen/queue/122-object-car.md

```
(node:13192) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: CLEAR (car: "A side-view small red family car: long low rounded body, shorter red cabin set rearward with two pale-blue side windows split by a red pillar, two big black wheels with grey hubs half hidden under the body, yellow headlight and grey bumper at the front, red light and grey bumper at the back.")
  part: lower body: rounded slab (S.roundRect), bright red, ~2.226u long x 0.32u tall x 0.954u deep, base above ground with wheels showing
  part: cabin: shorter rounded slab, red, ~1.0u long x 0.28u tall x ~0.81u deep, on top of the lower body, set a little toward the back
  part: side windows: two pale-blue panels per side (~0.45u long, ~0.14u tall) on the cabin faces with a red body-coloured pillar between, mirrored to both sides via P.mirror
  part: wheels: two P.wheel wheels, black tyre with grey hub, 0.334u diameter (0.42 of height), one under the front (x ~ +0.75u) and one under the back (x ~ -0.75u), upper half overlapped by the body
  part: headlight: small yellow rounded shape at the front end (x ~ +1.11u), ~0.12u wide, at mid body height
  part: taillight: small red shape at the back end (x ~ -1.11u), ~0.12u wide, similar height
  part: bumpers: two grey strips, front and back ends, ~0.06u tall, full 0.954u depth, at the body's lower edge
```

## plans/qwen/queue/124-object-train-car.md

```
(node:7172) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: BRIEF UNCLEAR (train-car: "Side-on silver commuter EMU carriage: long rounded-roof box, green stripe under a row of 10 pale-blue windows, 4 darker doors with small windows, black wheel bogies near each end, thin diamond pantograph on the roof.")
  part: body: long box 10.6 x 1.55 x 1.5u with rounded top edges, silver, floor ~0.2u above ground
  part: stripe: thin box 10.6u x 0.12u, green, both sides at window-bottom height
  part: windows: 10 pale-blue quads per side (~0.6 x 0.5u each), evenly spaced along the side
  part: doors: 4 tall darker rectangles per side (~0.55 x 1.3u), each with a small pale-blue window, evenly spaced
  part: wheels: small black cylinders (r ~0.18u) in bogies near each end, one pair visible per axle on each side, bottoms at y=0
  part: pantograph: thin dark diamond frame ~0.9 x 0.6u on the roof near x=+2.5u, top under 1.908u
  FAIL unclear: "2 pairs of small black wheels (bogies) near each end": two pairs total: one bogie near each end / or / two pairs at each end: a bogie near each end plus one more, i.e. four pairs
```

## plans/qwen/queue/126-object-house.md

```
(node:10824) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
## Read back: CLEAR (house: "A small cream cottage seen straight from the front: brown door with a gold knob centred in the front wall, one pale-blue square window with a white cross frame on each side of it, a dark-red triangular-prism roof with gable ends facing front and back and a small chimney on the slope.")
  part: walls: one box, cream/pale yellow, ~3.9 x 1.90 x 3.9 u, on the ground, centred
  part: roof: triangular prism, dark red, ~4.24 x 1.5 x 4.24 u, on top of the walls, gable triangles facing front (+z) and back, slight overhang past the walls
  part: front door: flat brown rectangle ~0.9 wide x 1.21 tall, centred on the front wall face from the ground up
  part: door knob: small gold sphere ~0.08 u at the middle of the door on the front face
  part: two windows: pale-blue squares ~0.8 x 0.8 flush with the front wall, one either side of the door (x ~ +/-1.3) at mid wall height, each with a white cross frame
  part: chimney: small dark-red box ~0.5 x 0.8 x 0.5 standing on one side of the roof slope
```

## plans/qwen/queue/128-object-tree.md

```
(node:31444) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
ERROR: the read-back gave no valid JSON (exit 0)

```

