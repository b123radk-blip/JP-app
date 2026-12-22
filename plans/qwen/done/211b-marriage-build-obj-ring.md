# Report: 211b-marriage-build-obj-ring

## What I changed
`src/effects/pieces/objects/ring.js` only. One torus facing +z, built as eight
45-degree arcs in a light -> dark -> light gold gradient merged into a single
`solidProp` mesh (1 draw call), `roughness 0.2, metalness 0.85`. Centre at
y = 0.0055u (origin at bottom middle). Torus R = 0.00445u, tube r = 0.00105u:
outer diameter 0.011u, band (tube) diameter 0.0021u, hole 0.0089u = 0.81 of the
outer diameter, circular cross-section. No gem, engraving, or second band.
The task defines no option state, so only the plain state exists.

## Where I left the plan, and why
Nowhere.

## Checks (paste the real last lines)
```
node --check src/effects/pieces/objects/ring.js   (no output)
Object ring: length 0.011u (x), height 0.011u (y), depth 0.002u (z); 1 mesh (draw calls), 7680 triangles; about 65 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #999933 25.1%, #cc9933 25%, #cccc66 24.9%, #996633 12.5%, #ffcc66 12.5%
  PASS length about 0.011u: 0.011u
  PASS height about 0.011u: 0.011u
  PASS depth about 0.002u: 0.002u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 1: 1
  PASS triangles at most 8000: 7680
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 25%
VERIFY COMPLETE: geometry passed
```

## What I see in the render (.cache/object/ring/views.png)
- As the card shows it: clean gold circle, hollow centre, thin even band — reads as a ring at a glance.
- Three-quarter: same ring, ellipse foreshortening, hollow centre still clear.
- Side: thin vertical gold bar (band thickness only) — correct for a +z-facing torus.
- Back: identical gold circle, hollow centre.
- From above: gold ellipse ring, hollow centre.
Arc joins show as faint tone steps around the band (same technique as gold-ring.js);
the outline stays unbroken. Nothing else looks wrong.

## Still looks wrong
Nothing blocking. The faint 45-degree tone steps are the only visible artefact;
they read as polished-metal shading rather than separate parts.
