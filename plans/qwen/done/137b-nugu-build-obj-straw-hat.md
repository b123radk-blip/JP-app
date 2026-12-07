# Report: 137b-nugu-build-obj-straw-hat.md

## What I changed
`src/effects/pieces/objects/straw-hat.js` only (the stub -> the object). One `solidProp` mesh, 4040 triangles.

What it is made of, all sizes in u (u = the kanji's height, 0.3 here):
1. **the brim** — a lathe disc 0.37u across (r 0.185) and 0.02u thick, its outer edge rounded over 0.015u, lying flat in
   the x-z plane with its underside on y = 0. Colour `0xd9ae51` (straw, a shade deeper than the crown: it sits in the
   crown's shadow and it makes the two parts read apart).
2. **the crown** — a lathe wall 0.20u across standing straight up from inside the brim (y 0.018 to 0.130), its top edge
   rounded over to a flat top at y = 0.148, closed underneath so nothing shows through from below. `0xf2d98f` (pale straw).
3. **the band** — dark brown cloth `0x4b2f1b`, 0.030u tall round the crown's base (y 0.020-0.050), radius 0.1045 so it
   stands 0.0045u out of the crown wall.
4. **the weave** — four coils of deeper straw `0xb5822f` (torus, tube r 0.0032, radii 0.118/0.136/0.154/0.172) lying flat
   on the brim's top, each standing 0.003u out of it. `G.torus` turns about z, so each is `rotateX(PI/2)` first to lie in
   the x-z plane.

Silhouette at the card view (yaw 0, level): a wide flat pale disc (0.37u) with a narrow dark line at its middle and a
round pale cylinder 0.20u wide, 0.13u tall standing on it — the brim is 1.85x as wide as the crown, so the tell (wide flat
brim ringing a round crown) is in the outline, not only in the colour. Fixed support: the brim's flat underside, resting
on y = 0 (measured bottom 0u). No moving parts, no options, so there is one state.

## Where I left the plan, and why
Nowhere. One thing for Opus to know (not changed): the task's `Size: 0.38 0.15 0.38` and its must-have numbers ("the brim,
0.38u across", "a cylinder ... 0.2u across and 0.13u tall") are **about twice** what the object library's real-size rule
gives for `Real: 0.36 0.14 0.36` metres (0.36 x 0.53 = 0.19u, which is what `sun-hat` and `rice-bowl` in `library.json`
carry). I built to `Size`/the must-haves because object-check measures against `Size` (FAIL otherwise). If the card scene
places the hat beside a person at that size it will be about 0.7 m across; halve every number (or scale the returned mesh)
if the plan wants the real size instead.

## Checks
`node --check src/effects/pieces/objects/straw-hat.js` — printed nothing.

`node scripts/object-verify.mjs "plans/qwen/queue/137b-nugu-build-obj-straw-hat.md"` (last run, after the crown change):
```
## Object straw-hat: length 0.368u (x), height 0.148u (y), depth 0.37u (z); 1 mesh (draw calls), 4040 triangles; about 61 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcc99 51.7%, #cc9966 30.7%, #333333 12.9%, #cc9933 4.8%
Colours from the back: #ffcc99 51.7%, #cc9966 30.7%, #333333 12.9%, #cc9933 4.8%

  PASS has something to see: 1 meshes
  PASS length about 0.38u: 0.368u
  PASS height about 0.15u: 0.148u
  PASS depth about 0.38u: 0.37u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 4040
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 30.7%

Pictures: .cache/object/straw-hat/views.png
VERIFY COMPLETE: geometry passed
```
(There are no `Opts:` in the task, so only the plain state exists; no state pair to run.)

`npm test`: `tests 91 / pass 90 / fail 0`, `content check ok: 855 cards`, `0 pair(s) at or above 0.72`, `recipe check ok`.

## The one geometry change after the first check, measured
The first version's crown tapered inwards towards the top (profile `[0.0990, 0.100] -> [0.0940, 0.132] -> [0.0820, 0.143]
-> [0.0480, 0.148]`): in `.cache/object/straw-hat/views.png` it read as a bowler/derby crown, not the "cylinder ... 0.2u
across" the brief names. Changed to a straight wall at r 0.1000 up to y 0.130 with the rounding kept to the top edge
(`[0.1000, 0.130] -> [0.0985, 0.141] -> [0.0930, 0.146] -> [0.0800, 0.148]`).
Before -> after: size 0.368 x 0.148 x 0.37 unchanged, bottom 0u unchanged, 4040 triangles unchanged, 1 draw call;
colour shares (card view) pale crown 50.2 -> 51.7%, brim 31.6 -> 30.7%, band 13.3 -> 12.9%, weave 4.9 -> 4.8%. All checks
PASS before and after; the views now show a straight-sided crown at every angle. Committed as
`straw-hat: crown stands straight with a rounded top edge ...` (the first version is the commit before it).

## What I see in the render (`.cache/object/straw-hat/views.png`, last run)
- **as the card shows it**: a wide flat pale brim with a dark brown band at the crown's base and a straight round pale
  crown above — reads as a straw hat at a glance. Nothing cut off.
- **three-quarter**: the brim's ellipse around the crown, the band's curve, the coils faintly on the near brim.
- **side**: the same outline as the card view (the object is round); the brim's rounded edge shows.
- **back**: identical to the front (round hat, nothing one-sided) — colours from the back are the same shares.
- **from above**: the round crown inside a wide brim with four concentric straw coils clearly ringed round it; the weave
  detail reads best here.
- Faults left: none I would call one. Two honest notes: (a) the brim edge is rounded (0.015u), so from level it looks a
  little lens-shaped rather than a knife-edge disc — the brief says 0.02u thick and flat, and this is that thickness;
  (b) **the weave coils do not show in the card view** — the brim's top face is edge-on from a level camera, so the coils
  only read from the above/three-quarter views. The probe file has no detail question for them (only "reads as a hat" and
  "the brim shows", both at the card view), so I did not write an angles file; if the watcher does ask about the weave,
  `{"the straw weave lines on the brim": {"yaw": 20, "tilt": 50, "why": "the coils lie flat on the brim's top: seen from
  above and in front, edge-on from level"}}` is the fair angle.