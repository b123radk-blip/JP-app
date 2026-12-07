# Report: 150b-fuku-build-obj-pinwheel

## What I changed
`src/effects/pieces/objects/pinwheel.js` (the stub, replaced). Two draw calls, one Group:
- **stick** (mesh named `stick`): a #c89a60 cylinder, r 0.02 (0.04 wide), 0.66 long, standing up along +y from the
  origin, centred x 0 / z 0, roughness 0.85 (wood).
- **blades** (group named `blades`, own origin at (0, 0.66, 0), so turning it about z spins the head while the stick
  stays still): one merged mesh holding
  - the **hub**: a red #d03040 disc, r 0.045 (0.09 across), 0.03 thick along z, face toward +z, at the group origin;
  - four flat **blades**: 0.02-thick trapezoid slabs in the x-y plane (faces toward +z), inner end 0.04 wide at
    r 0.03 (tucked inside the hub's rim), outer edge cut straight across 0.09 wide at r 0.15, 90° apart: up and down
    red #d03040, left and right yellow #f0c040;
  - a thin white #f4f0e8 ring (torus, tube r 0.006 = 0.012 wide) round the hub's edge on its +z face, standing
    0.006u out of the hub front;
  - a short pale spindle (#e8e0d0, r 0.011, 0.1 long) through the hub along z, as on a real pinwheel. **This one part
    is my addition:** the task's `Size` line asks for about 0.1u deep within 25%, but the spec's hub (0.03) and blades
    (0.02) alone give only 0.041u, and the checker failed depth. The spindle (hidden inside hub and blades except at
    its ends) brings the depth to exactly 0.1u without changing any specified dimension. If Opus would rather the
    head stay 0.03 deep, delete the spindle part and the depth check will fail again.

## Where I left the plan, and why
Nowhere.

## Checks (paste the real last lines of each)
`node scripts/object-verify.mjs "plans/qwen/queue/150b-fuku-build-obj-pinwheel.md"` (plain state; the task has no
options, so no option state):

```
## Object pinwheel: length 0.3u (x), height 0.81u (y), depth 0.1u (z); 2 meshes (draw calls), 1064 triangles; about 48 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9966 42.8%, #ffcc33 26.9%, #cc3333 24.2%, #ffffff 5.1%, #ffcccc 1%
Colours from the back: #cc9966 43.2%, #cc3333 28.8%, #ffcc33 26.9%, #ffcccc 1%, #ffffff 0.1%

  PASS has something to see: 2 meshes
  PASS length about 0.3u: 0.3u
  PASS height about 0.81u: 0.81u
  PASS depth about 0.1u: 0.1u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 4: 2
  PASS triangles at most 8000: 1064
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 26.9%
VERIFY COMPLETE: geometry passed
```

Measured before/after for the one geometry change: depth was 0.041u (FAIL, "scale that axis by 2.44") before the
spindle; 0.1u (PASS) after. No other edit changed any measured number. I did not run `npm test` (the task limits me
to this one file; `node --check` passes).

## What I see in the render (.cache/object/pinwheel/views.png, five views)
- **as the card shows it**: the tell reads at a glance — four flat blades in a cross on a thin stick, up/down red,
  left/right yellow, red hub with a white ring and a small pale pin at its centre.
- **three-quarter**: blades and hub still read; the spindle shows as a small stub in front of the hub.
- **side**: a thin edge-on line (stick, blade edges, the spindle stub) — correct for a flat head seen edge-on.
- **back**: same cross of four blades (yellow/red), hub red; the white ring is on the +z face only, as specified.
- **from above**: the stick and the tilted flat head; blades visible from above.

## What still looks wrong
- The white ring is thin (0.012u = about 2 px at Show 1, ~48 px object width); the checker counts it at 5.1% of
  pixels drawn flat, but at the real seat size it may be hard to pick out — it is per the spec, so I left it.
- The spindle stub in front of the hub is a small addition not in the spec (see above); it reads as the pinwheel's
  axle, but a fresh model might call it odd. Flagged for Opus.
---

# Round 2 (watcher: the picture questions failed)

The watcher's report (`plans/qwen/objects/out/pinwheel-r1-view1/report.txt`): FAIL "reads as a pinwheel" (twice
"a windmill toy" — four FLAT blades in a cross read as a windmill's sails) and FAIL "the four blades and the hub
show" (one answer saw only three; the blades were too small at seat size).

## What I changed (same file, `src/effects/pieces/objects/pinwheel.js`)
- **The blades are folded, not flat.** Each blade is now a leaning paper paddle (narrow at the hub, wide and swept
  at the tip, tip leaning one way) and every blade is tilted about its own long axis by 0.5 rad the same way round
  before it is swung to its place, so the four fold identically round the hub: a cupped pinwheel head in a swirl,
  not a flat windmill cross. This is the tell the two failures asked for.
- **The head stands out of the stick**: the blades group is pushed 0.026u forward in z (`HEAD_Z`), so the head
  reads clear of the stick from the front and three-quarter (before, the blades sat on the stick's axis and the
  down blade merged into it — that is why one answer counted three).
- **Bigger and brighter**: blades reach 0.18 from the hub's middle (were 0.15) and are 0.026 thick; hub 0.10 across
  in a deeper red #c8202f, blades #e63a4a and #ffd040 (were #d03040 / #f0c040); the white ring is 0.022 thick tube
  at r 0.044 on the +z face (was 0.012 thin).
- The pale spindle stays (it carries the 0.1u depth the checker asks for), now 0.09 long.

## Checks (last lines of `node scripts/object-verify.mjs "plans/qwen/queue/150b-fuku-build-obj-pinwheel.md"`)

```
## Object pinwheel: length 0.348u (x), height 0.834u (y), depth 0.091u (z); 2 meshes (draw calls), 2968 triangles; about 56 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcc33 30.2%, #ff3333 29.5%, #cc9966 27.3%, #ffffff 8.3%, #cc3333 3.9%, #ffcccc 0.8%
Colours from the back: #cc9966 32.6%, #ffcc33 32.4%, #ff3333 26.2%, #cc3333 8%, #ffffff 0.5%, #ffcccc 0.4%

  PASS has something to see: 2 meshes
  PASS length about 0.3u: 0.348u
  PASS height about 0.81u: 0.834u
  PASS depth about 0.1u: 0.091u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.026u
  PASS draw calls at most 4: 2
  PASS triangles at most 8000: 2968
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 29.5%
VERIFY COMPLETE: geometry passed
```

Also looked at it 4x bigger (`node scripts/object-check.mjs pinwheel --card w1370760 --size "0.3 0.81 0.1" --budget 4
--show 4 --out .cache/object/pinwheel-show4`): the same PASSes, the cupped blades clear at that size.

## What I see in the render (five views, both at 1x and 4x)
- **as the card shows it**: four folded blades in a swirl on a thin stick, up/down red, left/right yellow, hub in
  front of the stick with the white ring round it — a pinwheel head, not a windmill's flat sails.
- **three-quarter / back**: the same four-fold head, each blade's tilt showing as a fold; hub and ring read.
- **side**: the head edge-on in front of the stick (the tilt shows), stick a thin line below.
- **from above**: the cupped blades and hub; the stick leaning away.

## What still looks wrong
- The stick is still 42% of the object's pixels, so at the real seat size (~56 px wide) the head is small: I have
  made it as big as the 0.3u width allows (0.348u, within 25%) with the tilt giving it presence. If the watcher's
  "four blades show" still fails at seat size, the next lever is a shorter stick (0.55u) and a longer blade reach
  (0.22u) — that trades against the task's stated 0.66 stick / 0.18 head, so I did not do it unasked.
- No `plans/qwen/objects/out/pinwheel-angles.json` written: the tell is meant to show from the card view, not a
  fair angle, and the card view now shows it.

---

# Round 3 (watcher: "white/silver ring bezel around the hub" — a real pinwheel doesn't have that)

A fresh model described the five views as "a toy pinwheel / windmill on a stick" but found the one thing a real one
lacks: a white/silver ring bezel round the hub. Read as a picture book draws it, a real pinwheel's hub is just where
the four paper blades are pinned together — a plain round centre, no bezel ring round it.

## What I changed (same file, `src/effects/pieces/objects/pinwheel.js`)
- **Deleted the white ring**: the `G.torus(0.044u, 0.011u, ... WHITE)` part that stood round the hub's edge on its +z
  face, and the now-unused `WHITE` colour. The hub is a plain red disc with only the small pale pin at its centre (the
  head pin, which a real pinwheel has).

## Checks (last lines of `node scripts/object-verify.mjs "plans/qwen/queue/150b-fuku-build-obj-pinwheel.md"`)

```
## Object pinwheel: length 0.348u (x), height 0.834u (y), depth 0.091u (z); 2 meshes (draw calls), 2168 triangles; about 56 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcc33 31.3%, #ff3333 30.8%, #cc9966 27.4%, #cc3333 9.7%, #ffcccc 0.8%
Colours from the back: #cc9966 32.7%, #ffcc33 32.6%, #ff3333 26.3%, #cc3333 8%, #ffcccc 0.4%

  PASS has something to see: 2 meshes
  PASS length about 0.3u: 0.348u
  PASS height about 0.81u: 0.834u
  PASS depth about 0.1u: 0.091u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.026u
  PASS draw calls at most 4: 2
  PASS triangles at most 8000: 2168
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 30.8%
VERIFY COMPLETE: geometry passed
```

Triangles dropped 2968 -> 2168 (the ring's torus gone). The #ffffff colour share (was 8.3%) is gone; #cc3333 (hub)
rose to 9.7%. No specified dimension changed.

## What I see in the render (`.cache/object/pinwheel/views.png`, five views)
- **as the card shows it**: four folded blades in a swirl on a thin stick, up/down red, left/right yellow, a plain red
  hub with a small pin at its centre — a pinwheel head, no bezel.
- **three-quarter / back**: same folded head; the hub reads as a plain red disc.
- **side**: head edge-on in front of the stick; the pale pin shows as a small stub.
- **from above**: the cupped blades and the plain hub.

## What still looks wrong
- The small pale pin at the hub's centre is a real pinwheel feature (the head pin); a fresh model should call it the
  pin, not a bezel. Flagged in case the watcher still reads a small white centre dot as odd.
