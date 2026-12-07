# Report: 130b-migaku-build-obj-polish-cloth

## What I changed
- `src/effects/pieces/objects/polish-cloth.js` (the whole build, rewritten twice this round).
- `plans/qwen/objects/out/polish-cloth-angles.json` (new): the crease question is asked from yaw 0 / tilt 45, because a
  crease lying flat on the pad's top surface cannot show from level with the pad.

What the object is now (1 draw call, ~7170 triangles, one `solidProp`, roughness 0.9 so it stays cloth-matte):
- **the pad** - two layers of the folded cloth, each a soft squarish round (16 points on a squircle, wobbled by two
  sines so its rim undulates like cloth, never a machined box nor a ball), lightly rounded edges so it reads as a folded
  pad and not a cushion: the top layer `#f0d878` at y 0.0112..0.0228 overhanging a smaller underside layer `#b08626`
  turned 15° against it, so its lower edge shows a shade darker all round (14% of the card-view pixels).
- **the four loose corners** - sheets of cloth that leave the pad under its top surface, curve over the rim, hang down
  *past the pad's underside* and flare out to a soft point; each has its own reach (0.0385..0.0425), tip height
  (0.0012..0.0028) and width (0.021..0.030), and its width is squeezed to 0.42 as it hangs, so face-on it is a soft
  downward triangle and no straight edge shows. They hang at the pad's four **corners** (45°, 135°, 225°, 315°), not its
  four mid-sides - see "what I learned" below.
- **the fold crease** `#8a6410`: one wide, flat, darker band (0.020u across, standing 0.003 out) lying across the whole
  top from edge to edge, with two soft wrinkles `#dfbc55` either side of it (the up-close detail).

## Rounds (each ended with `object-verify` and opening `.cache/object/polish-cloth/views.png`, and the picture questions
run the same way the watcher runs them, on the same recipe and camera)
1. **flat slab pad + four tongues over the mid-sides** (first rewrite): geometry passed, but the pictures read as a
   wrapped parcel - the tongues were narrow flat straps stuck on the pad's side.
2. **raised pad, corners hanging below it, one width taper by depth**: the corners read as straps/tabs, and the identity
   question said *a rubber glove* / *a cloth*.
3. **taper by height instead of depth** (a corner face-on is a downward triangle) + the four corners off the exact
   mid-sides: better, identity *a small pillow* / *a cloth*.
4. **flatter, thinner pad**: the model then called it *a dish sponge* ("a flat yellow block with a darker scrubbing
   layer along its bottom edge") - a flat two-tone pad with a dark bottom layer IS a sponge. Backed the pad up.
5. **the corners moved to the pad's four corners on a squarish pad** (the fix for the glove read: four evenly spread
   tapered flaps round a round body are a hand). Identity *a cloth* both times, corners *yes* both times.

## What I learned (for the next object task)
- Four evenly spread tapered flaps round a rounded body read as a **hand/glove**; putting them at the corners of a
  squarish body, with unequal lengths and widths, reads as a cloth. One flap pointing at the camera reads as a thumb.
- A flat two-tone pad (light top, darker bottom layer) reads as a **sponge**; the pad has to stay soft-ruled and the
  loose corners have to dominate the silhouette.

## Where I left the plan
The four corners hang over the pad's four **corners** rather than the middle of its four sides - same tell (loose cloth
corners hanging over a folded pad), and it is what stopped the glove read. Everything else is as the task asks.
The object rests on its hanging tips (bottom y 0.0015u); place it on the ground like any other prop.

## Checks (the real last lines)
`node scripts/object-verify.mjs "plans/qwen/queue/130b-migaku-build-obj-polish-cloth.md"`:

```
## Object polish-cloth: length 0.07u (x), height 0.025u (y), depth 0.07u (z); 1 mesh (draw calls), 7170 triangles; about 70 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffcc66 83.5%, #999933 14.3%, #cccc66 1.5%, #996600 0.7%
Colours from the back: #ffcc66 83.8%, #999933 13.7%, #cccc66 2.2%, #996600 0.3%
  PASS has something to see: 1 meshes
  PASS length about 0.069u: 0.07u
  PASS height about 0.026u: 0.025u
  PASS depth about 0.069u: 0.07u
  PASS rests on y = 0: bottom at 0.002u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 7170
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 14.3%
VERIFY COMPLETE: geometry passed
```

Picture questions I ran myself on the card's recipe with the object view (`center`, `show 6`, spinning, yaw 0), the
anonymous copy, basalt, both choice orders:

```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)
  PASS reads as a cloth: answered "a cloth" all 2 times, choices shuffled
  PASS the drooping corners show: answered "yes" all 2 times, choices shuffled
## Picture questions: 1 of 1 PASS (the word hidden; a model that sees only the picture)   [the crease, from the sidecar angle yaw 0 / tilt 45]
  PASS the crease shows: answered "yes" all 2 times, choices shuffled
```

## What still looks wrong
- **The crease only reads looking down.** Level with the pad (the card view) its top surface is a narrow strip, and the
  last three rounds of the watcher said *no* / *unclear* from there whatever the ridge did (raised, darker, wider); at
  yaw 0 / tilt 45 it reads as a fold every time I asked. So it is declared in `polish-cloth-angles.json` instead of
  being pushed further at a view that cannot show it. If the watcher still calls it a fail from the level view, the only
  way left is to move the fold onto a surface the level camera can see (for example let the crease curl over the pad's
  front rim), which is a different object than the brief describes.
- At some yaws one corner points almost at the camera and reads as a small nub under the pad (it did not cost the
  identity question this round).
- The side view's hanging corners are still a little blunt at their tips up close; at the seat (70 px) they read fine.