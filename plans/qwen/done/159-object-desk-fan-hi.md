# Report: 159-object-desk-fan-hi

## What I changed
`src/effects/pieces/objects/desk-fan-hi.js` only (stub replaced). One `solidProp`, 1 draw call, 1920 triangles:
- base: white #f2f2f2 flat disc, r = 0.35W (0.7 of the length across), 0.06H thick, resting on y = 0;
- stand: white rod, radius 0.03W, from the base up to 0.55H;
- cage: grey #8c8c8c torus, outer diameter = 1.0 of the length (R = 0.0855u, tube 0.007u), facing +z, centred at 0.7H (y = 0.167u); six thin grey spoke rods (r 0.0045u) across its front at z = +0.005u, ends embedded in the hub and the ring;
- blades: three light blue #7fb8e0 slab ellipses (G.slab, 0.006u thick, bevel 0.3) from the hub toward the ring, 120° apart; white disc hub (r 0.02u, axis z) at the cage's middle; white box motor (0.25W × 0.25W × 0.032u) behind the hub at z = −0.018u, its front face touching the hub's back.

Silhouette from the card view: a round grey cage on a thin white stand over a flat white disc, three blue blades around a white hub inside. Fixed support: the base disc on y = 0. Measurable feature at the card view: the tell — blades inside a round cage — reads (spokes are thin, blades show between them).

## Where I left the plan, and why
Nowhere. No geometry edits were needed after the first build; the check passed on the first run.

## Checks
`node --check` printed nothing. `node scripts/object-verify.mjs "plans/qwen/queue/159-object-desk-fan-hi.md"` (no Opts in the task, so only the plain state ran — there is no option state for this object):

```
## Object desk-fan-hi: length 0.185u (x), height 0.26u (y), depth 0.129u (z); 1 mesh (draw calls), 1920 triangles; about 45 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #999999 50.5%, #ffffff 25%, #66cccc 24.4%
Colours from the back: #999999 42.1%, #66cccc 29.9%, #ffffff 28%
  PASS has something to see: 1 meshes
  PASS length about 0.185u: 0.185u
  PASS height about 0.239u: 0.26u
  PASS depth about 0.133u: 0.129u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 4: 1
  PASS triangles at most 8000: 1920
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 25%
VERIFY COMPLETE: geometry passed
```

The task has no `Opts:` line, so `object-verify` ran the plain state only; there is no option state to check.

`npm test` ends `recipe check ok`, no FAILED.

## What I see in the render (`.cache/object/desk-fan-hi/views.png`, opened)
- as the card shows it: grey ring with six spokes, three blue blades and the white hub inside, thin white stand, white base disc — reads as an electric desk fan.
- three-quarter: same, cage depth and motor edge visible behind.
- side: flat fan head on the stand, white motor box behind it, base disc below — as a real fan looks from the side.
- back: ring and blades with the white square motor in the middle.
- from above: the round base disc, the cage edge-on above it.

## What still looks wrong
- The bounding height is 0.26u against the brief's 0.239u (+9%, within the 25% bound): the brief's own numbers force it — a ring 1.0 of the length across (0.185u diameter) centred at 0.7H tops out at 0.167 + 0.0925 = 0.26u. I kept the brief's numbers rather than shrink the ring.
- The blades span about a third of the cage diameter; a real fan's blades nearly reach the ring. I kept them clear of the spokes and rim as built; the tell (blades inside a round cage) still reads at card scale.