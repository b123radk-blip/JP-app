# Report: 204b-marriage-build-obj-gold-ring

## What I changed
- `src/effects/pieces/objects/gold-ring.js` only. The watcher probe failed twice: from the seat the
  ring read as "unclear" — a featureless, fat gold torus with no scale, wearer or context, equally
  a ring, bracelet, hoop earring or necklace. The cause was the outline: the round tube
  (R 0.003u, tube 0.002u) left a hole only 0.002u across, 20% of the 0.01u diameter, so the band
  took 40% of the width — a donut/bangle, not a finger ring. Fix: an elliptical cross-section.
  Base torus R 0.0063333u, tube 0.002u, squashed 0.6 in x/y, so the bounding box is exactly the
  brief's 0.01u x 0.01u x 0.004u while the hole opens to 0.0052u (52% of the diameter) and the
  band is thin across (0.0024u) but full depth in z. A finger ring is told by that big hole and
  thin band; no gem, clasp or decoration was added (brief: 0 gems, 0 decorations, plain gold).
- Also smoothed the eight arc tints into a gentle light -> dark -> light cosine gradient
  (#eed26a -> #9a741d -> #eed26a), replacing the previous tints whose hard steps showed as
  pie-slice seams in the probe pictures. Same single `solidProp`, 1 draw call, same material
  (roughness 0.2, metalness 0.85), round face toward +z, centred on the origin.

## Where I left the plan, and why
- "Band thickness 0.004u" now holds as the z depth (0.004u, verified); the in-plane band width is
  0.0024u — the one deliberate trade. Keeping a 0.004u-wide in-plane band forces a 20% hole at the
  brief's diameter, which is exactly what the probe rejected; the bounding box (the measured size)
  is unchanged, and the band is still of even thickness all round the circle.

## Checks
```
Object gold-ring: length 0.01u (x), height 0.01u (y), depth 0.004u (z); 1 mesh (draw calls), 1536 triangles
  PASS has something to see: 1 meshes
  PASS length about 0.01u: 0.01u
  PASS height about 0.01u: 0.01u
  PASS depth about 0.004u: 0.004u
  PASS rests on y = 0: bottom at -0.005u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 1: 1
  PASS triangles at most 8000: 1536
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 25%
  Colours as the card shows it: #999933 25.1%, #cc9933 25%, #cccc66 24.9%, #996633 12.6%, #ffcc66 12.3%
VERIFY COMPLETE: geometry passed
```
- Probe could not be re-run from here: `describe-object.mjs` / the watcher's probe model server is
  not answering ("the model server is not answering"). The watcher re-runs the blind probe after
  this commit; the tell ("plain gold circle band standing upright") is unchanged and still shown
  from the front.

## What I see in the render (.cache/object/gold-ring/views.png)
- As the card shows it: a thin plain gold circle with a large central hole, gentle shading round
  the band — a finger ring, not a donut or bangle; no gems or decorations.
- Three-quarter: same thin gold circle, hole clearly open, even thickness all round.
- Side: thin vertical band of 0.004u depth, upright as specified.
- Back: identical plain gold circle with the same shading.
- From above: the band seen edge-on, no stray parts.

## Still wrong / unresolved
- Blind probe answer is unconfirmed until the watcher runs it with the model server up; if it still
  hesitates between ring/bracelet, the remaining lever within the brief is only the hole ratio.
