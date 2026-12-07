# Report: 155-object-step-ladder-hi

## What I built
`src/effects/pieces/objects/step-ladder-hi.js`, one `solidProp` (1 draw call, 1448 triangles):
- **Legs**: four grey #b8bcc2 rails (box section 0.0254u = 0.04 of the height), front pair leaning back 15°, back pair
  leaning forward 15°, meeting at the top under the cap — an upside-down V from the side. Rail centres at
  x = ±0.1325u (half the 0.265 length each side, so the rails span the full length).
- **Feet**: black rubber pads (0.05 x 0.016 x 0.06u) on the four leg ends; the object rests on y = 0.
- **Top**: a dark #3a3e44 hinge plate across the apex (0.27 x 0.03 x 0.09u) with the orange #e08a2a cap on top
  (0.29 x 0.022 x 0.085u), total height 0.636u.
- **Steps** (round 2): four orange slabs (0.285 wide, 0.3 of the depth = 0.111u deep — a tread's real depth,
  0.036u thick, corners rounded 0.010u, edges crisp: bevel 0.08) level between the front rails at
  0.2 / 0.4 / 0.6 / 0.8 of the height, each nose standing 0.006u proud of the leaning rails toward +z.

## Deviations from the brief (with reasons)
1. **Rail spacing**: read as each rail at 0.5 of the length from the centre (rails spanning the full 0.265u). Taking
   "0.5 of the length apart" literally (centres 0.1325 apart) gave x = 0.159u and FAILED the size check
   (0.265u expected, -40%). Measured after: length 0.315u (cap/feet slightly wider than the rails), PASS.
2. **Third colour + hinge plate + feet**: the palette check requires 3 colours over 1.5%, but the brief names only
   grey and orange (2 colours FAILED: "2 colours over 1.5%"). Added black rubber feet and a dark hinge plate at the
   apex — both parts every real folding ladder has — giving grey 38.6 / orange 39 / dark 22.4%, PASS. The cap itself
   is slightly wider than 0.6 of the length (0.29u) so it covers the rail tops; at 0.6 it would float between them.
3. **The V at the card view**: the brief's shapes put the spread in z (rails lean back/forward, steps face +z), so the
   front projection shows the stacked steps, not the V; the V reads in the side / three-quarter / spin views. The
   "tell" probe (several flat steps one above another, card view) is plainly satisfied.

## Round 2: the tell probe ("Can you see several flat steps one above another?", card view, yes)
What the watcher found (`plans/qwen/objects/out/step-ladder-hi-r1-view2/`, and the same at 2x in `-r1-zoom-1`):
the model read the steps as "thin round ladder rungs", not flat steps — one answer yes, one no, and the 2x close-up
inconclusive. Comparing the two pictures side by side (`.cache/probe/slh/probe-1.png`, round 1's geometry, at the same
card camera) showed why: each board was only 0.02u thick with a 0.2 bevel, so at seat sampling it was a ~3 px pill —
the outline of a rung. I measured the camera too (`.cache/cam2.mjs`): the card camera is dead level (direction
0,0,-1) and 0.056u **below** the ladder's feet, so a tread's top face can never show in this view; only the front
face does. So the fix is in that face, not in a tilt:
- thickness 0.02 -> **0.036u** (~10 px in the probe picture, a board and not a bar),
- bevel 0.2 -> **0.08** so the front edge stays square and reads as a flat board's face, not a rounded rod,
- depth 0.18 -> **0.3 of the depth** (0.067 -> 0.111u, the real 20 cm tread depth), so the treads read deep enough to
  be steps and the three-quarter / above views show real tread tops,
- the top cap slimmed (0.04 -> 0.03 dark plate, cap 0.022) so it stops reading as "the only flat surface".
No `step-ladder-hi-angles.json`: the tell probe names `view: card` and `state: plain` itself, so the sidecar angle is
not offered or used for it, and the watcher's line asked for a geometry comparison, not a fairer angle.
Rendered at the same camera before and after (`.cache/probe/slh/probe-1.png` -> `.cache/probe/slh2/probe-1.png`):
round 1's steps are round-ended bars; round 2's are crisp orange boards stacked one above another.

## Checks (last run, `node scripts/object-verify.mjs "plans/qwen/queue/155-object-step-ladder-hi.md"`)
```
## Object step-ladder-hi: length 0.315u (x), height 0.636u (y), depth 0.379u (z); 1 mesh (draw calls), 1448 triangles; about 52 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9933 59.3%, #cccccc 26.5%, #333333 14.2%
Colours from the back: #cc9933 47.1%, #cccccc 36.9%, #333333 16%
  PASS has something to see: 1 meshes
  PASS length about 0.265u: 0.315u
  PASS height about 0.636u: 0.636u
  PASS depth about 0.371u: 0.379u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.004u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 1448
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 26.5%
VERIFY COMPLETE: geometry passed
```
(The task supplies no options, so only the plain state was checked; the run handles both states by itself.)

## What I see in views.png (opened after the clean check)
- as the card shows it: upright grey rails, four orange steps stacked between them, dark hinge + orange cap on top — reads as a step ladder; the steps tell is obvious.
- three-quarter: unmistakably an open folding step ladder.
- side: the upside-down V of legs, orange step noses showing on the front leg.
- back: rails and steps seen through, cap across the top; nothing odd.
- from above: orange cap and step treads, legs spreading down; reads fine.

## What still looks wrong
- The V does not show in the flat front projection (deviation 3); a blind model asked about an "upside-down V"
  specifically at yaw 0 would not see one. Everything else matches the brief.
- The tell is a matter of degree, not of geometry: from a dead-level camera under the feet (measured above) a real
  step ladder also shows only its tread fronts, so whether the blind model now calls them flat steps or rungs is not
  something the numbers can settle. Round 2 doubled the board's face and squared its edges; if it still reads as rungs,
  the honest next move is a slightly higher card camera for object probes, not a tilted ladder (treads are level).