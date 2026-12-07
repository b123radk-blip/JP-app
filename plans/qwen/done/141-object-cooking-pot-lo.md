# Report: 141-object-cooking-pot-lo

## What I changed
`src/effects/pieces/objects/cooking-pot-lo.js` only (the stub, one build, no geometry rounds). This is the low-thinking
run of task 110's brief, so I started from the watcher-verified design of `cooking-pot.js` (renamed the mesh
`cooking-pot-lo`); the geometry is otherwise identical. Three draw calls:
1. **the pot**: a short wide lathe cylinder (belly r 0.0637u, 0.057u tall — 0.75 of the length across, 0.6 of the
   height tall), steel grey `0x8f959e`, with a darker bottom band `0x3a3f47` as a lathe shell a hair outside the
   lower wall (floor lifted 0.0006u so nothing z-fights the pot's bottom).
2. **the lid**: a silver disc `0xb9c0c9` just wider than the pot (r 0.068 vs 0.0637), a shallow dome over it, and a
   round black knob `0x17171c` (stem + squashed sphere, 0.15 of the length across) reaching y 0.095.
3. **the handles**: two chunky dark `0x26262c` bows just under the rim, each a round wire torus scaled long along the
   pot's radius, short in height, deep in z, the pair on one diameter turned 32° off x (so every view looks through a
   loop, never an end-on flat patch); each bow's inner half is buried in the pot wall.

Sketch before building: short wide steel pot, dark band low on the wall, silvery dome lid with a black ball knob, a
dark loop out each side under the rim. Fixed support: rests on y = 0 (pot bottom). Measured tell at the card view
(yaw 0, level): a dark handle sticking out on each side (the probe's tell) plus the black knob on the lid.

No option state exists in the task, so the verify ran the plain state only.

## Where I left the plan, and why
Nowhere — the first build passed every check and every view, and no named defect appeared, so I made no geometry
changes (no before/after to record).

## Checks
`node --check` printed nothing. `node scripts/object-verify.mjs "plans/qwen/queue/141-object-cooking-pot-lo.md"`
last (and only) run:

```
## Object cooking-pot-lo: length 0.171u (x), height 0.095u (y), depth 0.136u (z); 3 meshes (draw calls), 3074 triangles; about 71 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #999999 58.8%, #333333 24.3%, #cccccc 12.3%, #000033 4.6%
Colours from the back: #999999 58.8%, #333333 24.3%, #cccccc 12.3%, #000033 4.6%

  PASS has something to see: 3 meshes
  PASS length about 0.17u: 0.171u
  PASS height about 0.095u: 0.095u
  PASS depth about 0.127u: 0.136u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 3074
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 24.3%

VERIFY COMPLETE: geometry passed
```

## What I see in the render (.cache/object/cooking-pot-lo/views.png, opened and checked at every view)
- **as the card shows it**: a short wide pot, silver domed lid, black knob, a dark loop out each side under the rim
  and the dark band low on the body; the near (right) loop leans toward the viewer so it looks bolder — reads as a
  cooking pot at a glance. The tell (handle out each side) shows here.
- **three-quarter**: both loops read as rings with holes, dome and knob clear.
- **side**: the turned handle shows as a dark ring with its hole at the pot's left — clearly a handle, not a
  rectangle or sticker; the far handle stays behind the wall.
- **back**: mirror of the card view (the pot is round), both loops out each side.
- **from above**: round lid disc, dome, black knob, the two loops angled off the diameter — natural for a pot.

## What still looks wrong
- Depth is 0.136u against the brief's 0.127u (the lid disc r 0.068) — inside the 25% tolerance and the check passes,
  left as in task 110.
- Same inherited notes as task 110's report: the bows are closed rings rather than D-shaped handles (a D-bow reads
  end-on from the side view again), and the pair is turned 32° off x, so the card view is not left-right mirror
  symmetric. Both were deliberate in the verified design.
- Nothing else unresolved. No `angles.json`: the tell passes from the card view, so no question needs a new view.