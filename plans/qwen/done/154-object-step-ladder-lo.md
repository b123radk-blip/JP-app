# Report: 154-object-step-ladder-lo

## What it is made of (`src/effects/pieces/objects/step-ladder-lo.js`, one mesh, 1 draw call, 168 triangles)
- Four grey #b8bcc2 rails, boxes 0.04 H thick, front pair leaning back 15°, back pair leaning forward 15°, each rail
  `H / cos 15°` long so it runs floor to top; the tops meet at z = 0, the feet spread 0.387u (target 0.371).
  Front rails 0.5 W apart in x (0.1325u).
- Four orange #e08a2a step slabs between the two front rails at 0.2 / 0.4 / 0.6 / 0.8 of the height, 0.18 D deep,
  0.045 H thick, sitting on the front rails' own leaning line (z falls as y rises) and 0.012u out so they read.
- Orange top cap 0.6 W wide across the top, a grey #9aa0a8 meeting plate just under it where the front and back rails
  meet, and four dark #2b2e33 rubber feet.

## Watcher round 2 fix
- The watcher's fresh model said it "has what a real one doesn't: a black-and-orange bar just below the top cap that reads
  as a handle or tray, which a folding step ladder does not have." That was the dark `#2b2e33` cylinder (the hinge bar)
  that sat right under the orange cap. A real folding step ladder has no bar under the cap, so I removed it and put a
  grey `#9aa0a8` meeting plate there instead: the top is now the orange platform cap over a plain grey joint, and there
  is nothing that reads as a handle or tray. 196 -> 168 triangles; the dark colour dropped from 16.3% to 4.7% (the feet
  only), the grey joint reads as #999999 4.6%. Views re-checked: the side still shows the clean upside-down V, and the
  top reads as a step platform, not a tray.

## Last check (`node scripts/object-verify.mjs "plans/qwen/queue/154-object-step-ladder-lo.md"`)
```
## Object step-ladder-lo: length 0.303u (x), height 0.643u (y), depth 0.387u (z); 1 mesh (draw calls), 168 triangles; about 51 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9933 56.2%, #cccccc 34.4%, #333333 4.7%, #999999 4.6%
Colours from the back: #cc9933 46.4%, #cccccc 43.9%, #333333 4.9%, #999999 4.8%
PASS length about 0.265u: 0.303u   PASS height about 0.636u: 0.643u   PASS depth about 0.371u: 0.387u
PASS rests on y = 0: bottom at -0.003u   PASS centred on its origin (x and z)
PASS draw calls at most 2: 1   PASS triangles at most 8000: 168
PASS colours that show: 4 colours over 1.5%, the second 34.4%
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