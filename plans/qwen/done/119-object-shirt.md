# Report: 119-object-shirt

## This round (verification only, no geometry change)
The watcher's note was process, not a defect: I had not opened `.cache/object/shirt/views.png` after the last edit to
`src/effects/pieces/objects/shirt.js`. So: re-ran `node scripts/object-verify.mjs "plans/qwen/queue/119-object-shirt.md"`
(all geometry lines PASS, numbers below unchanged), ran `object-check.mjs shirt --show 4` for a bigger look, and opened
both pictures. Every line of **What it must have** shows in the card view, checked view by view:
- body a flat T (wide top, sleeves at the top corners angled down, narrow bottom) — reads at seat size;
- round neck opening — the cut-out in the top middle, dark against the card sky, in the silhouette in all views;
- one bold colour (blue) with the white stripe across the chest — white 8.1% of the pixels at Show 4;
- darker cuffs at the sleeve ends (navy tips) and at the bottom hem (navy band) — navy 10.8%, second colour.
I changed nothing in the file: the numbers and the views already meet the brief, and the report's own rule is to stop
editing once they do. `node --check` clean; no angles file (both picture questions pass at the probe cameras).

## What I changed (last geometry round: the identity picture question)
`src/effects/pieces/objects/shirt.js` only. No scene, no angles file (both picture questions pass at the
camera the probe file names, so `plans/qwen/objects/out/shirt-angles.json` is not needed).

The watcher's FAIL was identity: the first build's sleeves were thin nubs (0.0475u out, 0.055u tall at the cuff)
and the neck was a small dark patch, so the silhouette read as "a body about twice as long as it is wide, hanging
like a dress". Three changes to the outline, no change of size:
1. **Sleeves splayed, not hanging.** The sleeve now runs out and down at about 40 degrees from the shoulder bend
   (0.09, 0.345) to its cuff edge at x +-0.1325, y 0.30..0.196, with the armpit back in at (0.085, 0.242). The top
   of the silhouette is now clearly wider than the bottom: a T, not a tube.
2. **A real round neck opening.** The dip is cut into the outline itself (seven points of an ellipse, 0.09 wide,
   0.058 deep) instead of a dark patch laid on the top edge, so the neckline is in the silhouette.
3. **Cuff bands thinner** (0.013u across the last of each sleeve, hugging its top edge, cuff edge and underside) so
   the sleeve still reads blue; the previous 0.0145u band plus the sleeve's small size made the sleeves read as dark
   sticks. Navy share 10.6% (second colour, limit 4%).
Also moved: the white chest stripe down to y 0.173 (it sat at armpit height), hem band unchanged at y 0.019.

I first tried the same outline at a wider box (0.30u, +13%, inside the task's 25% bound) because a laid-flat tee
whose sleeves hang straight down measures about as wide as it is long. It probed PASS too, but the exact-size build
below also passes both questions, so the object stays at its real size: no deviation from the brief.

## Checks (last run, final geometry)
```
## Object shirt: length 0.265u (x), height 0.369u (y), depth 0.027u (z); 1 mesh (draw calls), 4156 triangles; about 42 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #3366cc 81.3%, #003366 10.6%, #ffffff 8%
Colours from the back: #3366cc 81.3%, #003366 10.6%, #ffffff 8%
  PASS has something to see: 1 meshes
  PASS length about 0.265u: 0.265u
  PASS height about 0.371u: 0.369u
  PASS depth about 0.027u: 0.027u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 4156
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 10.6%
VERIFY COMPLETE: geometry passed
```
`node scripts/object-verify.mjs "plans/qwen/queue/119-object-shirt.md"`; `node --check` clean. Opened
`.cache/object/shirt/views.png` (and `--show 4` copies in `.cache/object/shirt-big/`) after every build.

Picture questions, run myself with the same recipe and model the watcher uses (`basalt`,
`vignette: { type: "object-view", name: "shirt", center: true, show: 1 }`, the probe file's cameras):
- identity, spin view, `.cache/object/shirt/probe-exact-id/`: **PASS "a shirt" both times, choices shuffled**.
- tell ("two short sleeves at the top?"), card view, `.cache/object/shirt/probe-test2/`: **PASS "yes" both times**.
- describe it, `.cache/object/shirt-describe2/`: **PASS** — "a flat blue T-shirt cutout with a white stripe across
  the middle"; it lists body, neck notch, sleeves with navy cuffs, white band, hem, thin side view.

## Views after the final check
- **Card view:** a wide top with two short sleeves splayed down, a round neck opening cut into the top middle, a
  white chest stripe, navy cuff tips and a navy hem — the T reads at seat size (about 42 px wide).
- **Three-quarter:** the same silhouette in perspective, neck opening and stripe clearly on the front face.
- **Side:** a thin flat slab with the stripe edge showing — right for a laid-flat shirt.
- **Back:** blue with the white stripe, cuff tips and hem mirrored (P.mirror), and the same neck notch — it is a cut
  in the one outline, so a laid-flat cutout shows it on both faces. A real sewn shirt's back neckline sits higher; the
  brief asks for the flat T shape, so both faces share the silhouette.
- **From above:** the shirt leaning back, the neck opening over the front edge.

## What still looks wrong (from the describe-it run, all inherent to a laid-flat shirt)
- It has no volume: a flat cutout, which is what the brief asks for ("a T-shirt laid flat and standing upright").
- The white stripe is a proud slab, not print; it stands 0.005u out so it shows at seat size (the alternative is a
  decal, which the object library uses for painted faces, not for a band that wraps the body).
- The dark cuff tips read as separate strips at seat scale (0.013u ~ 2 px): any thicker and the sleeves read dark
  again, as the first round found. The describe model calls them "detached"; a real cuff is a band, so I kept them.