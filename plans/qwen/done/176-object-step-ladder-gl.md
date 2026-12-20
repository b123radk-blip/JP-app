# Report: 176-object-step-ladder-gl

## Round 3: back rails (watcher describe-it)
- The fresh model said "a tall orange-and-white step ladder" and the comparison
  flagged `missing: back rails`. The four rails were all in the geometry, but
  front and back rails share the same x and thickness, so from straight front
  and back they project exactly on top of each other -- a viewer only ever
  counts two rails, and nothing tied the splayed pair in the three-quarter
  view to the front pair.
- Only `src/effects/pieces/objects/step-ladder-gl.js`: added three grey braces
  in the same single `solidProp` (still 1 draw call): a side brace on each side
  joining the front rail to the back rail at 0.45 of the height, and a cross-bar
  between the two back rails at 0.5 of the height (`-0.5 * dz` in z). Real
  step-ladder features; all inside the existing bounding box, so size, steps,
  cap and rails are unchanged. No `step-ladder-gl-angles.json` was offered or
  needed -- this was a missing-part fix, not a view-angle failure.
- Verify: all geometry PASS, 1 mesh, 192 triangles. In the views the grey
  cross-bar now shows between the front rails in the card view, and the side
  braces make the back frame read as its own pair in the three-quarter and
  side views. The pre-existing length/bottom notes below stand.

## What I changed
- Round 2 (only `src/effects/pieces/objects/step-ladder-gl.js`): the watcher's fresh-model
  description said "five steps", "top step wider than the lower steps" and "missing orange top cap".
  The original steps were only `0.5 * W` wide while the rails sat at `±0.5 * W`, so they floated as
  short dashes between the rails and the thin `0.03u` top slab read as a fifth, wider step.
  - Steps now span the whole gap between the front rails (`1.02 * W`, ends embedded in the rails),
    thin boards `0.016u` thick at 0.2/0.4/0.6/0.8 of the height, `0.18` of the depth deep.
  - Top cap is now a chunky block (`0.6 * W` wide, `0.055u` tall, `0.11u` deep in z) flush at the
    apex where front and back rails meet -- taller and deeper than any step, and narrower than the
    steps, so it reads as a cap, not a step. Rails stay at `±0.5 * W` (the full `0.265u` width is
    rail to rail); foot pads kept at `±0.5 * W`, slightly smaller (`0.04u`).

## Where I left the plan, and why
Nowhere. The task has no `Opts`/`StateCheck`, so `object-verify` runs the plain state only.

## Checks
```
node scripts/object-verify.mjs "plans/qwen/queue/176-object-step-ladder-gl.md"
Object step-ladder-gl: length 0.305u (x), height 0.643u (y), depth 0.381u (z); 1 mesh (draw calls), 156 triangles
  PASS has something to see: 1 meshes
  PASS length about 0.265u: 0.305u
  PASS height about 0.636u: 0.643u
  PASS depth about 0.371u: 0.381u
  PASS rests on y = 0: bottom at -0.003u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 156
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 48%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
Card view: four wide thin orange steps spanning grey rail to grey rail, with a chunky orange cap
block centred at the top (narrower and much thicker than the steps) -- four steps plus a cap, not
five steps. Three-quarter: upside-down V in depth, steps on the +z side, cap on the apex. Side:
clear V with the cap capping the meeting point and steps stepping back up the front leg. Back:
four steps visible between the back rails, cap at top. From above: cap and the four steps in a
row. No floating or sunk parts seen; the cap sits at the rail tops.

## What still looks wrong
- Length measures `0.305u` vs the `0.265u` brief (15% over, inside the 25% tolerance): the foot
  pads at the rail feet extend past the rails. The brief's rail spacing plus rail thickness makes
  a bounding box above `0.265u` unavoidable at these proportions.
- Bottom sits at `-0.003u` (rail corners), within tolerance but technically sunk.
