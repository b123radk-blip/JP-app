# Report: 195b-soap-build-obj-soap-bar

## What I changed (round 2)
Only `src/effects/pieces/objects/soap-bar.js`. The watcher flagged a thin darker-pink flat plate underneath,
slightly wider than the body (the old `base` slab, `#d96695`, 0.055 x 0.034 u). Removed it entirely:
- Body now rests directly on y = 0 (translate 0.0087 u, half its 0.0174 u depth) — one rounded body, nothing
  sticking out underneath from any side.
- The third flat colour now comes from the top instead: a pale-pink `#f4a9c3` top face (0.052 x 0.031 u),
  slightly inset from the body's widest outline, as a real bar's top is with rounded edges. It reads as the
  top face, not a plate.
- Ridges kept as three raised bars along z at x = -0.018, 0, +0.018 u, softened from near-white to
  `#f8cfe0` so they read as pale pink, not white tabs.

## Where I left the plan, and why (or "Nowhere")
Nowhere. Ridges, dimensions, rounded corners and the plain front face are unchanged.

## Checks (paste the real last lines of each)
```
$ node scripts/object-verify.mjs "plans/qwen/queue/195b-soap-build-obj-soap-bar.md"
  Object soap-bar: length 0.058u (x), height 0.021u (y), depth 0.037u (z); 1 mesh (draw calls), 700 triangles
  Colours as the card shows it: #ff9999 90.9%, #ffcccc 5.4%, #ff99cc 3.7%
  PASS length about 0.058u: 0.058u
  PASS height about 0.019u: 0.021u
  PASS depth about 0.037u: 0.037u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 700
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 5.4%
  VERIFY COMPLETE: geometry passed
```

## What I see in the render (`.cache/object/soap-bar/views.png`)
- Card view: pink rounded bar, three pale-pink ridges peeking over the top, pale inset top face, clean
  rounded bottom — no plate underneath.
- Three-quarter: ridges read as raised bars across the top.
- Side: plain pink slab face, one pale ridge on top.
- Back: same as card view, plain.
- From above: rounded-rectangle top with three parallel ridges running front-to-back, wider than deep.

## What still looks wrong
The three colours are all pinks, so the distinction is subtle at seat size; the ridges' raised relief
carries the tell more than colour. No geometry change beyond the plate fix was needed.
