# Report: 189b-soap-build-obj-soap.md

## What I changed
`src/effects/pieces/objects/soap.js` only (no `soap-angles.json`: the `grooves show` probe is
`kind: tell`, and the watcher only re-asks `detail` questions from an alternate angle, so an
angles file would be ignored — the grooves had to show from the card view itself). One merged
`solidProp` (1 draw call, 688 triangles):
- Body: top-view rounded rect (0.058 x 0.032 u, corner radius 0.0053 u = 0.01 m) in bright pink
  #f28aa8, bevel dropped 0.3 -> 0.12 so the sides are vertical and the bottom flat (at 0.3 the
  bevel tapered the bar into a pot/jar, which is what made it read as an eraser).
- Domed top: a barely inset slab (0.0556 x 0.0296 u) in lighter pink #f9c2d4, 0.0021 u
  (0.004 m) above the sides, top at exactly 0.019 u.
- Two white grooves (#ffffff) across the top along z at x = +/-0.019 u (near the ends, not the
  middle), 0.0075 u wide and run the full dome depth, sunk flush with the top but reaching the
  dome's front face — so each shows as a white tick on the top front edge from the card view and
  as a white band across the top from above (previously raised boxes stood proud as tabs and
  their tops foreshortened to blurry patches; flush inlay vanished from the front entirely).

## Where I left the plan, and why
Nowhere on size, colours, groove placement or budget. The grooves are white inlay strips flush
with the dome rather than incised channels (no CSG in the kit); from the front they read as
groove ends on the top edge, from above as two white lines across the top.

## Checks (paste the real last lines)
```
node --check src/effects/pieces/objects/soap.js   (no output)
node scripts/object-verify.mjs "plans/qwen/queue/189b-soap-build-obj-soap.md"
  PASS length about 0.058u: 0.058u
  PASS height about 0.019u: 0.019u
  PASS depth about 0.032u: 0.032u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 688
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 7%
  VERIFY COMPLETE: geometry passed
  Colours as the card shows it: #ff9999 90.4%, #ffcccc 7%, #ffffff 2.7%
```

## What I see in the render (.cache/object/soap/views.png)
- As the card shows it: wide low pink bar, vertical sides, rounded ends, lighter domed top with
  two small white ticks on the top edge where the grooves meet the front.
- Three-quarter: bar reads, both groove ticks visible on top.
- Side: clean rounded profile, no protrusions (an earlier 0.032 u groove length poked past the
  dome front/back and read as tabs here; trimmed to the dome's 0.0296 u).
- Back: same as front, two ticks.
- From above: two white bands across the top near the two ends, clearly two and not in the
  middle; domed top reads as a lighter panel.

## Still looks wrong
From the front the dome reads as a thin light strip rather than a curved dome (inherent at this
camera elevation and the brief's 0.004 m rise); the grooves read as inlay bands, not cut
channels. Both are the measurable compromise for a 1-draw-call merged prop.
