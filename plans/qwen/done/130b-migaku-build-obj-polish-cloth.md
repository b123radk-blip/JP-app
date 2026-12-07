# Report: 130b-migaku-build-obj-polish-cloth

## What I changed
`src/effects/pieces/objects/polish-cloth.js` only (the stub replaced). Nothing else in the repo.

What the object is made of (1 draw call, 5244 triangles, one `solidProp`, roughness 0.9 so it stays cloth-matte):
- **pad** (`#f0d878` light yellow): a squashed-sphere cushion 0.063u across, bottom y 0.007, top y 0.027 — wider than tall.
- **underside** (`#c9a13f`, a shade darker): a slightly smaller ellipsoid whose bottom stands 0.003u below the pad's, so a
  darker band shows all round the bottom edge (23% of the card-view pixels).
- **four drooping corners** (`#f0d878`): flat cloth tongues over the pad's four sides — two drawn in x-y (the droop over
  the edge, tip at x 0.0345, y 0.0025) and two as front/back flaps at z ±0.027 with a wavy tip on y 0.0015. Each tongue is
  vertex-tapered (`taper` helper, squeezing the cross-axis width to 0.4–0.55 at the tip) so no straight box edges show and
  the tips read as soft points of cloth, never a block.
- **fold crease** (`#d9b44e`): one raised, slightly wavy tube (r 0.0028u) running left-right across the top at z 0,
  standing 0.0025u out — visible in the card, three-quarter and side views as a ridge along the top.
- **two soft wrinkles** (`#e5c660`): thin tubes (r 0.0016u) on the top either side of the crease (the up-close detail).

Rounds (each ended with `object-verify` and opening `.cache/object/polish-cloth/views.png`):
1. first build — **FAIL length 0.226u / height 0.071u**: the two tongue outlines were written without `L()`, so they
   ignored the stage `u` (0.3u on this word card) while everything else scaled. Measured before/after: length 0.226 →
   0.068u, height 0.071 → 0.028u (target 0.069 / 0.026).
2. same round: **FAIL colours** (2 colours, second 3.4%) — fixed by the same `L()` repair: the tongues had been giant
   relative to the pad, so the darker underside band was hidden; after: 3 colours, second 23.3%.
3. side view then showed the tongues as chunky rounded blocks: added the vertex taper (width 1 → 0.4 on the side tongues,
   1 → 0.55 on the front/back flaps), narrowed the front flap outline and pointed the side tips. Views after: the flaps
   read as soft drooping cloth points from every angle; the crease ridge shows on top in card/three-quarter/side.

## Where I left the plan, and why
Nowhere — every line of the check passes. One thing to know for the scene build: the object rests on its drooping tips
(bottom at y 0.002u); place it on the ground like any other prop.

## Checks (the real last lines)
`node --check src/effects/pieces/objects/polish-cloth.js` — printed nothing.

`node scripts/object-verify.mjs "plans/qwen/queue/130b-migaku-build-obj-polish-cloth.md"`:

```
## Object polish-cloth: length 0.068u (x), height 0.028u (y), depth 0.064u (z); 1 mesh (draw calls), 5244 triangles; about 68 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcc66 65.3%, #cc9933 23.3%, #cccc66 11.4%
Colours from the back: #ffcc66 65.4%, #cc9933 23.3%, #cccc66 11.3%
  PASS has something to see: 1 meshes
  PASS length about 0.069u: 0.068u
  PASS height about 0.026u: 0.028u
  PASS depth about 0.069u: 0.064u
  PASS rests on y = 0: bottom at 0.002u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 5244
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 23.3%
VERIFY COMPLETE: geometry passed
```

## What I see in the final views (opened after the last clean check)
- **as the card shows it**: a soft pale-yellow pad, wider than tall, the front corner drooping to a soft point over the
  front edge and the two side corners hanging at the edges; the crease ridge runs along the top. Reads as cloth, not a
  box, ball or sponge.
- **three-quarter**: same, with the near corner's droop and the darker underside band showing.
- **side**: the two side corners taper to soft points hanging past the pad; no square edges.
- **back**: mirrors the card view (the back corner droops like the front).
- **from above**: the round pad with the crease line across it and the two wrinkles; the four corners around the rim.

## What still looks wrong
- The side view's drooping tongues are still a little blunt near their tips at close range (the bevel rounds them); at
  the seat (68 px) they read fine. Not worth another geometry round.
- The crease is a raised ridge rather than a valley fold; it reads as a fold line from every view I checked.