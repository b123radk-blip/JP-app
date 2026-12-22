# Report: 203b-early-build-obj-school-bag.md

## What I changed
- `src/effects/pieces/objects/school-bag.js` only (stub replaced): one `solidProp` (1 draw call) with three
  coloured parts — blue body `G.box` 0.18 x 0.22 x 0.07 centred at y = 0.11; darker blue flap
  (`S.roundRect` slab 0.18 x 0.06, y 0.16..0.22, top third) standing proud of the front face at +z;
  lighter blue front pocket (`S.roundRect` slab 0.10 x 0.08, centred x = 0, y 0.015..0.095) on the lower
  front. No wheels, no top handles.

## Where I left the plan, and why
Nowhere.

## Checks (last run)
```
node --check src/effects/pieces/objects/school-bag.js   (no output)
node scripts/object-verify.mjs "plans/qwen/queue/203b-early-build-obj-school-bag.md"
  Object school-bag: length 0.18u (x), height 0.22u (y), depth 0.074u (z); 1 mesh (draw calls), 676 triangles
  Colours as the card shows it: #3366cc 52.9%, #003366 27.3%, #99ccff 19.8%; back: #3366cc 100%
  PASS length about 0.18u / height about 0.22u / depth about 0.07u / rests on y = 0 /
        centred on its origin / draw calls at most 3: 1 / triangles at most 8000: 676 /
        colours that show: 3 colours, second 27.3%
  VERIFY COMPLETE: geometry passed
```
No option state in the task, so only the plain state was verified.

## What I see in the views (`.cache/object/school-bag/views.png`)
- As the card shows it: tall blue rectangle, dark flap across the top, light pocket centred low — reads as a school bag.
- Three-quarter: flap and pocket stay on the front face only; flat side.
- Side: thin 0.07-deep slab, flap/pocket edges barely proud. Back: plain blue.
- From above: blue top, dark flap strip at the front edge, pocket visible below — consistent.

## What still looks wrong
Nothing named. The body is a plain box (per the brief: "tall rectangular ... box body", flat sides, no
handles/wheels); flap and pocket are flat slabs, as specified. Depth measures 0.074u (flap/pocket proud of
the 0.07 face), well within 25%.
