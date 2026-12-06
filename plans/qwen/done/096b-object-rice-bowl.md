# Report: 096b-object-rice-bowl

## What I changed
Only `src/effects/pieces/objects/rice-bowl.js` (the stub was already in the tree; I rebuilt its three parts).

What the object is made of, three draw calls, one `solidProp` each:
1. **the bowl** — `G.lathe` of one profile: a small dark foot ring (`G.cyl`, `foot` #1b2a48) under a curved indigo
   belly (`glaze` #2e4b7d) that bulges out low and flares less near the rim, up to a wide lip folded back down the
   inside wall. Rim r 0.0332 at y 0.0232, foot r 0.013 — wider than tall, as a chawan is.
2. **the rice** — `G.lathe` of the heap plus 40 grain bumps (`THREE.SphereGeometry`, squashed 0.75 in y, colour
   `grain` #e4d9bd on `rice` #fbf7ec). The heap's widest point (r 0.0336) sits just past the lip so it overhangs the
   rim, then rounds off to a peak at y 0.0344: 0.011u of white above the rim. Below the rim the heap follows just
   inside the bowl's inner wall (I measured the two profiles against each other; see round 2).
3. **the chopsticks** — two tapered `G.cyl` shafts (`wood` #d8974a) along x over the dome, each with a thicker dark
   lacquered end (`lacquer` #3f2d1b) overhanging at -x and a thin tip toward +x, the two staggered 0.007u in x and
   0.0012u in y so both read from the front, 0.025u apart in z.

Rounds (build -> check -> open the picture -> fix):
1. Deeper bowl, small foot ring, heaped rice, staggered chopstick tips. **Picture:** the rice read as a white blob
   covering the whole outside of the bowl — the heap's lower profile was *outside* the bowl's inner wall, so the rice
   poked through the glaze (blue fell to 8.5% of the pixels). Fixed by pulling the heap inside the inner wall at every
   height and letting only a thin flange cross the lip.
2. Bowl too shallow, so the glaze read as a thin band on a dark pedestal. Deeper belly, rounder curve. **Picture:**
   the outer wall was a near-straight line from foot to rim — a cone / funnel, not a bowl. Fixed the profile so the
   slope falls off going up (2.3 near the foot, 0.4 at the rim): a round belly.
3. **Picture:** the heap looked like a flat white layer in the bowl, not a mound. Shortened the bowl (rim 0.0232) and
   narrowed/raised the cap so the white rises clearly above the lip.
4. **Picture:** from dead front the pair read as one bar. Staggered the two sticks in x (-0.004 / +0.003 centres) so
   the dark ends and the tips no longer line up.
5. Trimmed the cap and stick heights: 0.041u -> 0.039u tall (the first version of round 5 measured 0.041u, 11% over
   the target; the last check is 0.039u, 5% over, inside the 25%).

## Where I left the plan, and why
Nowhere — the object is finished as far as I can check it. Two things I did *not* do, on purpose:
- No `plans/qwen/objects/out/rice-bowl-angles.json`: the tells (round glazed bowl, white heap over the rim, chopsticks
  across the top) are visible from every angle in the sheet; nothing sits on one side only.
- I left the pair 0.025u apart in z (about 4.7 cm real, wider than the 2 cm of two chopsticks actually laid side by
  side). At the seat the object is 67 px wide and 0.025u is 14 px, so this is what makes the pair read at all from
  three-quarter and above; from dead front the two sticks still overlap and read as one bar with staggered ends. If
  Opus would rather have the real 2 cm spacing, change the two `z` values in the `for` list to ±0.005 and accept one
  stick showing from the front.

## Checks (paste the real last lines of each)
`node scripts/object-check.mjs rice-bowl --card w1523940 --yaw 0 --budget 3 --size "0.117 0.037 0.069" --show 3.5`
```
## Object rice-bowl: length 0.117u (x), height 0.039u (y), depth 0.069u (z); 3 meshes (draw calls), 5136 triangles; about 67 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333366 43.7%, #ffffff 18.4%, #333333 13.3%, #cc9933 12.4%, #cccccc 12.3%
Colours from the back: #333366 40.8%, #ffffff 17.3%, #cc9933 15.9%, #333333 14.4%, #cccccc 11.6%

  PASS has something to see: 3 meshes
  PASS length about 0.117u: 0.117u
  PASS height about 0.037u: 0.039u
  PASS depth about 0.069u: 0.069u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 5136
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 18.4%
```
`node --check src/effects/pieces/objects/rice-bowl.js` printed nothing.
`npm test`: `tests 88 / pass 87 / fail 0 / skipped 1`, then `content check ok: 855 cards ...`, `recipe check ok`.
Committed as `fb2dd1d1 Object library: rice-bowl (096b): ...`. Not pushed.

## What I see in the render (`.cache/object/rice-bowl/views.png`, opened after the last change)
- **as the card shows it:** a wide indigo bowl with a dark foot, white lumpy rice mounded over the rim, a wooden stick
  laid across the top with a dark end overhanging left. Reads as chopsticks on a rice bowl; the pair still looks like
  one bar from dead front (only the staggered ends and tips differ).
- **three-quarter:** the best view: round bowl, dome of rice, the two sticks with their dark ends and a visible gap
  between them.
- **side:** the bowl is wide and shallow with the rice dome above it; the two stick ends face the camera as two dark
  knobs standing out of the rice — a little odd, but that is what looking down the length of the sticks shows.
- **back:** the same as the front, mirrored; the two dark ends and the two tips are visible at opposite sides.
- **from above:** an oval of white rice with grain bumps and two chopsticks lying across it — the clearest "pair" view.
- No box or blob left. Faults left: the front view's single-bar chopsticks (above), and the height 0.039u against the
  0.037u target.