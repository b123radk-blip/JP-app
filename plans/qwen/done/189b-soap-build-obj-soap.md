# Report: 189b-soap-build-obj-soap.md

## What I changed
`src/effects/pieces/objects/soap.js` only (no `soap-angles.json`: `grooves show` is
`kind: tell`, and the watcher only re-asks `detail` questions from an alternate angle, so an
angles file would be ignored — the grooves had to show in the spin view itself). One merged
`solidProp` (1 draw call, 1068 triangles):

- Lower body: plan-view rounded rect (0.058 x 0.032 u, corner radius 0.0053 u = 0.01 m) in
  bright pink #f28aa8, as before.
- Domed cap: an arch profile (flat bottom, vertical sides, shallow arch to the top) extruded
  along x, in a deeper rose #e45f90, slightly inset in x and proud in z. The arch rises
  0.0038 u above the sides (exaggerated from the brief's 0.004 m so the dome reads in profile).
  The previous flat pale-pink top slab read as an eraser's paper top; the rose arch reads as a
  domed soap top and gives the white grooves a dark surface to contrast with.
- Two white grooves across the top (along z) at x = ±0.019 u (near the ends, not the middle):
  arch-following bands, 0.0105 u wide, just 0.0003 u proud of the dome and 0.0009 u proud of
  the front/back faces. Diagnosis of the round-2 failure was occlusion, not sampling: the old
  grooves were flush with the top and sat 0.0012 u *behind* the body front face, so from the
  seat only a sliver showed, in white on pale pink. Raised 0.0013 u they wrapped over the dome
  like a lid, so they were brought back nearly flush and shortened (bottom at 0.0142 u) so only
  a thin tick shows on the front edge.

## Where I left the plan, and why
Dome rise is doubled (0.0038 u vs 0.004 m) and the grooves are raised white inlay bands rather
than cut channels (no CSG in the kit) — the picture-book exaggeration for a tell that must show
from a near-horizontal spin view. Size, colours, groove placement and budget are as briefed.

## Checks (paste the real last lines)
```
node scripts/object-verify.mjs "plans/qwen/queue/189b-soap-build-obj-soap.md"
  PASS length about 0.058u: 0.058u
  PASS height about 0.019u: 0.019u
  PASS depth about 0.032u: 0.035u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 1068
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 22.2%
  VERIFY COMPLETE: geometry passed
  Colours as the card shows it: #ff9999 72%, #cc6699 22.2%, #ffffff 5.9%
```

## What I see in the render (.cache/object/soap/views.png)
- As the card shows it: wide low pink bar, rose domed top band, two white ticks on the top edge.
- Three-quarter: two white bands across the rose dome near the ends, clearly two and not in the middle.
- Side: clean rounded profile with a rose arch on top; small white tips at the top corners.
- Back: same as front.
- From above: two bold white bands across the domed top, ends rounded.

## Still looks wrong
From dead front the white groove ends merge into a near-continuous white line along the top
edge (the groove tops are seen first); the two-groove read needs the three-quarter/above views,
which the spin probe's later moments provide.
