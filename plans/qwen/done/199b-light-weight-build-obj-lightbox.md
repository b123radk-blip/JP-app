# Report: 199b-light-weight-build-obj-lightbox.md

## What I changed
`src/effects/pieces/objects/lightbox.js` (the stub, nothing else): one `solidProp`, 1 draw call, 312 triangles.

What the object is made of (all sizes in u, origin at the bottom middle, resting on y = 0):
- 0.127 x 0.127 footprint, walls upright to the full height 0.106, wall thickness 0.009, light brown cardboard `#c89a63`.
- a base slab 0.011 thick closing the bottom (0.10 of the height) with the darker inside floor `#8f6c3e` on top of it,
  so the darker floor shows 0.014u above the outside ground line — the open top has no lid.
- inside faces of the walls a shade darker `#a8814e` (seen from view 5, from above).
- a folded-over rim: a lighter band `#dcb980` round the top edge of every wall (0.014 tall), and a dark fold seam
  `#7f5f33`, 0.007 wide, standing 0.0015 out of each vertical corner.

Sketch before building: silhouette = a plain upright rectangle (four walls, no lid) from the four level sides, with the
open mouth only readable from above; fixed support = the flat bottom on y = 0; one measurable feature at the card view =
the lighter folded rim along the top edge, which is what says "carton, open" at a level camera.

## Where I left the plan, and why
Nowhere. The brief's "walls about 0.7 of the whole height tall" cannot hold with `Size: ... 0.106 ...` (the height check
is +/-25%, and walls at 0.7 x 0.106 = 0.074 would fail), so the walls run the full 0.106u; the 0.1-of-height figure is
used for the darker floor above the base. The task has no `Opts` line, so only the plain state was checked.

## Checks (paste the real last lines of each)
`node --check src/effects/pieces/objects/lightbox.js` — printed nothing.

`node scripts/object-verify.mjs "plans/qwen/queue/199b-light-weight-build-obj-lightbox.md"` (last run, unchanged geometry
since):

```
## Object lightbox: length 0.13u (x), height 0.106u (y), depth 0.133u (z); 1 mesh (draw calls), 312 triangles; about 65 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9966 65.2%, #cccc66 14.2%, #cccc99 11%, #666633 9.6%
Colours from the back: #cc9966 65.1%, #cccc66 14.3%, #cccc99 11%, #666633 9.6%

  PASS has something to see: 1 meshes
  PASS length about 0.127u: 0.13u
  PASS height about 0.106u: 0.106u
  PASS depth about 0.127u: 0.133u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 312
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 14.2%

Pictures: .cache/object/lightbox/views.png
VERIFY COMPLETE: geometry passed
```

One repair round, measured: the first build failed `colours that show` — only 2 colours (outer wall 87%, rim 13%) because
the darker inside never shows at a level camera. Added the four dark corner fold seams (0.012 wide): 3 colours, but the
second was 16.5%, so they read as dark posts rather than fold lines; thinned them to 0.007 and the second colour came
down 16.5% -> 9.6% with the outline unchanged (all other lines the same before and after).

## What I see in the render (`.cache/object/lightbox/views.png`, five views, opened after the last edit)
1. **as the card shows it:** a plain upright light-brown carton, darker fold line at each visible corner, lighter folded
   rim along the top edge, a darker foot line at the bottom. Reads as a box, not a book/shoe/bread/hat.
2. **three-quarter:** the two near faces and the near corner seam, the rim band on both, no lid.
3. **side:** a plain rectangle with the rim band and one corner seam; as plain as a real carton's side (the brief allows
   plain from a side).
4. **back:** same as the card view (the box is symmetric, as a carton is).
5. **from above:** clearly an open empty box — four walls, no lid, the dark inside walls and the darker floor inside,
   nothing in it. This is the only view that shows the mouth.

## What still looks wrong
- From the four level views the open top cannot be seen: with a level camera you cannot look into a box whose walls are
  all the same height, so the tell "open and empty" is carried by view 5 (from above) plus the rim. If the blind tell
  question is asked at the card view only, it may not read as *open* (only as a box). Fixing that needs a design change
  (e.g. a lower front panel, or the whole box tipped toward the viewer), which I did not do here.
- The dark corner seams are geometric stripes, not creases; at the seat (about 65 px wide) they read as thin dark
  vertical lines, which is what I wanted, but they are painted-on rather than folded cardboard.

## Repair round 2 (watcher feedback: a dark band under the box, and no visible flat bottom)
The watcher turned the five views and a fresh model, with no brief, read it as "a plain brown cardboard box, open at the
 top", then compared it with the brief and found two things. Both are about the base, and both are fixed by colour alone
 in `src/effects/pieces/objects/lightbox.js`; no geometry moved (height stays the brief's 0.106, wall thickness, inner
 walls `#a8814e`, corner seams `#7f5f33`, rim `#dcb980` and base height 0.011 are all as before).

1. **"a dark band under the box that makes it look like it floats or rests on a black base."** Measured it: the band is
   the base slab's downward-facing underside. It gets almost no light (nothing shines up from below), so at the level
   three-quarter / side / back views it drew as a thick near-black wedge `rgb(41,34,14)` under the lit walls — a real
   carton on the ground hides that face, but here there is no ground, so it read as a black plinth. Confirmed by
   recolouring the base red: the bright red was the base's lit front face and the dark below it was that underside.
   The underside cannot be lit from the object side, so the fix is to put lit cardboard at the very bottom edge: the
   base slab is now `#dcb877`, a shade lighter than the walls (and matching the lighter folded rim on top). The bottom
   edge now reads as lit cardboard and the dark underside is reduced to a thin contact shadow, so the box reads as
   *resting flat*, not floating on a black base.
2. **"missing a flat bottom closing the base (the interior shows no visible bottom, only a dark band at the base edge)."**
   The inside floor was `#8f6c3e` — nearly black, and set at the bottom of a 0.095u-deep box, so from above the mouth
   showed a dark pit with no readable bottom. The floor now faces up into the `sky:day` light and is `#ba9155`: still a
   little darker than the outside walls `#c89a63` (the brief) but light enough to read. From above you now see a flat
   bottom inside the open box. I also tried shortening the box (height 0.10) to lift the floor out of shadow, but the
   floor's readability came from the lighter colour, not the depth, so the height is left at the brief's 0.106.

Render after the change (`.cache/object/lightbox/views.png`, opened after the last edit): the card / three-quarter /
side / back views show a light-brown carton with a lit bottom edge and only a thin shadow line beneath it; the from-above
view shows the open mouth with a flat, slightly darker bottom inside. `object-verify` still passes every line (4 colours
now show, the second 14.2%).