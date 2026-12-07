# Report: 110-object-cooking-pot

## What I changed
`src/effects/pieces/objects/cooking-pot.js` only (the stub). Three draw calls:
1. **the pot**: a lathe cylinder (belly r 0.0637u, 0.057u tall — 0.75 of the length across, 0.6 of the height tall),
   steel grey `0x8f959e`, with a darker bottom band `0x3a3f47` as a lathe shell a hair outside the lower wall
   (its floor lifted 0.0006u so it does not z-fight the pot's bottom disc).
2. **the lid**: a silver disc `0xb9c0c9` just wider than the pot (r 0.068 vs 0.0637) sitting on the rim, a shallow
   dome (0.0105u) over it, and a round black knob `0x17171c` (stem + squashed sphere, 0.0256u across — 0.15 of the
   length) reaching y 0.095.
3. **the handles** (round 2, see below): two dark `0x26262c` **ear-loops** on ±x just under the rim (y 0.0305-0.053):
   a stubby rounded outline (S.poly, corners r 0.0035u) with a small round hole, pushed out along z 0.014u deep
   (G.slab, bevel 0.2), mirrored with `P.mirror(..., 'x')`, reaching x ±0.085 (0.021u past the pot wall ≈ 0.12 of
   the length, as the brief asks).

Silhouette (sketch before building): a short wide steel pot, dark band low on the wall, a silver dome lid with a
black ball knob, a dark loop out each side under the rim. Fixed support: rests on y = 0 (pot bottom). Measured
feature at the card view (yaw 0, level): two dark loops out each side plus the black knob — the probe's tell
("handle sticking out on each side") reads there.

## Round 2: the watcher's fault and the fix
The fresh description called the first version "a squat grey cooking pot with a lid and black knob" but found one
thing a real pot does not have: **a thin vertical dark slit on the pot body, visible only from the side**. That was
the first handle design: a flat wire loop in the x-y plane (G.tube, r 0.0035u). Seen from the front it is a proper
loop, but seen edge-on from the side it projects to a ~0.007u wide, 0.019u tall bar — a slit, not a handle.

Fix, read as a picture book draws a pot: the handle is now a **chunky ear-loop with real depth** — a thick rounded
outline with a small hole through it, extruded 0.014u along z. From the front and three-quarter views it still reads
as a loop handle sticking out each side (the tell); from the side it reads as a compact rounded dark handle end at
the pot's middle, exactly what a foreshortened side handle looks like — no slit from any of the five views.
Everything else (pot, band, lid, dome, knob, sizes, 3 draw calls) is unchanged.

## Checks
`node scripts/object-verify.mjs "plans/qwen/queue/110-object-cooking-pot.md"` (no options in the task, so only the
plain state). First run of the round 2 edit failed only because I forgot `L()` on the outline points (length 0.565u);
fixed, then:

```
## Object cooking-pot: length 0.168u (x), height 0.095u (y), depth 0.136u (z); 3 meshes (draw calls), 2938 triangles; about 70 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #999999 60.6%, #333333 22.5%, #cccccc 12.4%, #000033 4.5%
Colours from the back: #999999 60.6%, #333333 22.5%, #cccccc 12.4%, #000033 4.5%

  PASS has something to see: 3 meshes
  PASS length about 0.17u: 0.168u
  PASS height about 0.095u: 0.095u
  PASS depth about 0.127u: 0.136u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2938
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 22.5%

VERIFY COMPLETE: geometry passed
```

`npm test` ends `recipe check ok` (0 pairs at or above 0.72). `node --check` clean.

## What I see in the render (.cache/object/cooking-pot/views.png, all five views)
- **as the card shows it**: a short wide pot, silver domed lid, black knob, dark handle out each side under the rim,
  dark band low on the body — reads as a cooking pot at a glance.
- **three-quarter**: same reading, both loops visible, dome and knob clear.
- **side**: the pot wall and band fill the view; the near handle seen end-on is a compact rounded dark shape at the
  pot's middle — a chunky handle end, not the thin slit of round 1.
- **back**: identical to the card view (the object is round), both handles show.
- **from above**: round lid disc, dome, black knob off-centre toward the viewer, handle tips at both sides.

## What still looks wrong
- Depth is 0.136u against the brief's 0.127u (the lid disc r 0.068) — inside the 25% tolerance and the check passes,
  so I left it; the lid could shrink to r 0.0635 if the exact depth ever matters.
- The side view shows the ear-end as a small dark patch on the body; a person would read it as the handle pointing
  at them (which it is). No `angles.json` written: the tell already passes from the card view, so no question needs
  a new view.
- Nothing else unresolved.