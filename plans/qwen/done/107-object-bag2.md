# Report: 107-object-bag2

## Round 5 (the watcher's "open the picture" round): each line of "What it must have" checked view by view

I ran the check, opened `.cache/object/bag2/views.png`, and looked at every line of the brief against each of the five
views (also at 3x crops of the front, three-quarter, side and above views, and pixel-scanned the side view for stray
gold). Three things did not match the brief, and I fixed all three in `src/effects/pieces/objects/bag2.js` (only that
file, still 3 draw calls):

1. **"a front flap: ... covering the TOP HALF of the front"** — the panel was `0.44bh` tall centred at `0.62bh`
   (0.40 .. 0.84 of the body), which the fresh model read as *"an inset panel centred on the front face"*: a panel
   stuck in the middle, not a flap. Now `0.46bh` tall centred at `0.70bh` — **0.47 .. 0.93 of the body's height**, its
   bottom edge on the body's middle and its top edge just under the body's top edge. The front now reads flap-over-body.
2. **"one small gold buckle or button"** — the button was a flat-shaded `G.cyl` rim: at the three-quarter view it
   rendered as a faceted starburst, not a button. It is now one `G.sphere(0.011u, ..., 1, 1, 0.4)` — a smooth dome,
   standing 0.0009u out of the flap so no gold sliver shows at the side (pixel scan of the side view: **0 flat-gold
   pixels**; the only pale pixels there are 4 of the cream stitch on the flap edge, which the brief asks for).
3. **the strap** — two fixes. (a) The band was a 0.004u-thick flattened tube; the fresh model called it *"paper-thin
   like a flat blade from the side"*. It is now `r = 0.0045u` scaled `z 0.62`: 0.009u wide (0.042 of the bag width, the
   brief's 0.04) and 0.0056u thick. (b) The band stopped in mid-air at the top corners, which the model listed as
   *"no visible attachment points where the handle joins the body"*: each leg now runs down the leather from the top
   corner to `0.66bh` (just past the flap's top corners), so both ends are visibly **on** the leather. The arch was
   also raised to a `0.166u` apex, so the strap is long and thin rather than a handle-like stub.

Total object height is now 0.171u against the 0.159u target (+7.5%, inside the 25%): the arch cannot reach the brief's
"twice the bag height above it" (that would be ~0.25u, outside the size target) — noted below.

## Checks (last real run, after the last change; picture opened after it)
```
## Object bag2: length 0.212u (x), height 0.171u (y), depth 0.079u (z); 3 meshes (draw calls), 2596 triangles; about 69 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #996633 73.1%, #663333 22.3%, #ffffcc 4%, #ffcc33 0.7%
Colours from the back: #996633 100%

  PASS has something to see: 3 meshes
  PASS length about 0.212u: 0.212u
  PASS height about 0.159u: 0.171u
  PASS depth about 0.08u: 0.079u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.004u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2596
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 22.3%
```
`node --check` clean. The gold dot's flat-colour share is 0.7% (a curved dome shades, so few pixels are exactly
`#ffcc33`); the rule needs 3 colours over 1.5% and there are 3, and the dot is ~7 px across a 69 px object.

## What a child would call it in each view (after the fix)
- **as the card shows it**: a tan soft shoulder bag — rounded leather body, darker flap over the top half with a cream
  stitch line and one gold button, ONE thin strap leaving both top corners in a long arch above it.
- **three-quarter**: the same; the flap panel and the smooth gold dome stand proud of the leather, the strap legs are
  visibly on the leather at the top corners.
- **side**: rounded tan body, the dark flap edge proud at the front with a hairline of cream stitch on it, the strap a
  thin band rising from that corner and attached. No stud, no stray gold (pixel-scanned).
- **back**: plain tan rounded body with the strap arch rising behind it — right, a bag's back is plain.
- **from above**: rounded body, the flap band, stitch and gold dot on the front slope, the strap arcing corner to corner.

## What still looks wrong
- The strap arch rises 0.10u over a 0.17u span. The brief's literal "twice the bag height above it" would make the
  object ~0.25u tall and fail the 0.159u ±25% size check; the arch here is the tallest thin arch that fits. If Opus
  wants the literal twice-height arch, the `Size:` target must grow.
- The strap is a flattened tube, not a slab extruded along the arch; at seat size it reads as a flat band either way
  and the tube keeps the object at 3 draw calls.
- No angles file offered by the task, so none written: both tells (the long thin corner-leaving arch, the flap +
  stitch + button) show from the front and the three-quarter view, which is where a person really sees them.

## Earlier rounds (kept)
1. (rounds 1-2) strap read as a short thick handle; flap too big; stitch too thick. Fixed over three builds.
2. **Watcher failure 1 — "the strap rises from the back corners over the top."** Causes: the band's points were baked
   at `z = fz` and then scaled `scale.z = 0.5`, dragging the band inside the body; and the arch was too narrow to touch
   the corners. Fixed: build at local `z = 0`, flatten, then `position.z = fz`; arch spans corner to corner.
3. **Watcher failure 2 — "a side stub: a pale-gold protrusion on the right side near the top."** The stitch tube and
   the proud gold button seen edge-on. Fixed by crowning them under a pixel (re-verified this round by pixel scan).
4. **Watcher failure 3 (previous round) — "the flap panel is centred on the front face", "no visible attachment
   points", "paper-thin blade from the side"** — the three items fixed at the top of this report.