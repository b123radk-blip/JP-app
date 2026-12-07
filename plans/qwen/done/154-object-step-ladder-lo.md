# Report: 154-object-step-ladder-lo

## What it is made of (`src/effects/pieces/objects/step-ladder-lo.js`, one mesh, 1 draw call, 196 triangles)
- Four grey #b8bcc2 rails, boxes 0.04 H thick, front pair leaning back 15°, back pair leaning forward 15°, each rail
  `H / cos 15°` long so it runs floor to top; the tops meet at z = 0, the feet spread 0.387u (target 0.371).
  Front rails 0.5 W apart in x (0.1325u).
- Four orange #e08a2a step slabs between the two front rails at 0.2 / 0.4 / 0.6 / 0.8 of the height, 0.18 D deep,
  0.045 H thick, sitting on the front rails' own leaning line (z falls as y rises) and 0.012u out so they read.
- Orange top cap 0.6 W wide across the top, dark #2b2e33 hinge bar under it and four dark rubber feet.

## Last check (`node scripts/object-verify.mjs "plans/qwen/queue/154-object-step-ladder-lo.md"`)
```
## Object step-ladder-lo: length 0.303u (x), height 0.643u (y), depth 0.387u (z); 1 mesh (draw calls), 196 triangles; about 51 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9933 51.3%, #cccccc 32.4%, #333333 16.3%
Colours from the back: #cc9933 41.9%, #cccccc 41.3%, #333333 16.8%
PASS length about 0.265u: 0.303u   PASS height about 0.636u: 0.643u   PASS depth about 0.371u: 0.387u
PASS rests on y = 0: bottom at -0.003u   PASS centred on its origin (x and z)
PASS draw calls at most 2: 1   PASS triangles at most 8000: 196
PASS colours that show: 3 colours over 1.5%, the second 32.4%
VERIFY COMPLETE: geometry passed
```
(The task has no `Opts` line, so there is only the plain state; no second state was rendered.)

## Views opened (`.cache/object/step-ladder-lo/views.png`)
- card: four orange steps stacked between two grey rails with the orange top cap — the tell ("several flat steps one
  above another") reads head-on.
- three-quarter / back / from above: the A-frame shape and the steps read; nothing floats or crosses wrongly.
- side: the upside-down V of grey legs with the orange steps between the front legs, as the brief asks.

## Measured before / after of the two geometry fixes
1. first build: `height 0.523u, depth 0.195u, bottom at 0.113u` (FAIL) — the rails were built `H / 2 / cos 15°` long,
   so each leg only reached half way. Changed to `L = H / cos 15°` (rail floor to top). After: `height 0.643u,
   depth 0.387u, bottom -0.003u`, all PASS.
2. first build: `colours that show FAIL: 2 colours over 1.5%` — grey and orange only. Added the dark hinge bar and four
   dark rubber feet (a real ladder's, in #2b2e33): 3 colours, second at 32.4%. PASS.

## What still looks wrong
- The brief also asks that the upside-down V read **from the card view**; at yaw 0 (level) the leg spread is in depth,
  so the card view shows the ladder head-on (rails + steps) and the V only shows in the side view. I built the spread
  where the brief puts it (0.5 W apart in x, 15° in z) rather than splaying the legs in x, which the brief does not ask
  for. If the tell must read head-on as a V, the rails would need a real x-splay (Opus to decide).
- The steps are edge-on from the level card view; they read as four orange bars because they are 0.045 H thick, not
  because their top faces show.