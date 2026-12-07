# Report: 123-object-bicycle

## Round 3 — the white hook over the rear wheel
The describe round again named the same object from three views: *"white curved piece: bent tube arcing over the rear
wheel, looks like a mudguard or hook"*, *"the white curved rear piece has no clear attachment and reads as a hook or
wing"*, *"from above the bike looks squashed flat with the white piece raised like a wing"*. It is not over the rear
wheel and it is not a second part: it is the **handlebar**. Two faults in one line of code:

1. the bar's `G.tube` was pushed as `parts.push([geo])` — **no colour**, so it merged as an unlit pale/white tube while
   every other tube in the frame is red. A pale arc floating at the top of the picture is exactly what a child reads as
   a hook or a wing, and in the back view (mirrored, front to the left) and from above it sits over a wheel;
2. the stem was thin (r 0.009) and stopped a hair short of the bar, so even in the right colour the bar would have read
   as a separate piece laid on the bike.

Fix (only `src/effects/pieces/objects/bicycle.js`, no other file, no angles file needed — the brief has no detail that
fails from the card view):
- **the bar is the frame's own `RED`** and a touch thicker (r 0.013, segs 48 → 24, triangles 6468 → 6084), so the
  handlebar, the stem and the head tube are one red line from the saddle-side of the picture to the front hub; the
  black grips are the only dark thing there;
- **the stem thickened to r 0.011 and meeting the bar's middle** (top [0.2, 0.456], bar middle [0.2, 0.464] — the bar's
  tube passes through the stem's end), so there is nothing to call unattached;
- the bar's ends sweep back further (x 0.168 against 0.2 in the middle, drop 0.012) and the grips are r 0.014 x 0.05 long
  centred at x 0.152, so each grip still overlaps its own end of the bar and points back along it.

The white pixel class is gone from both colour lists: `#ffffff` no longer appears at all (the old 1% was this bar, not
specular — round 2's note was wrong).

## Round 2 — what the watcher found and what I did
The describe round failed on two things, both in the bottom-bracket area and both about the drivetrain:

1. *"detached dark rectangles floating beside the bike in the side view"* — the two pedal boxes sat out at z ±0.112
   while the crank arms were drawn in the middle plane (z 0), so from the end-on view each pedal was a dark block with
   nothing reaching it.
2. *"a lumpy grey-black blob under the frame's middle instead of a visible crank with two pedals"* — the chainring was a
   dark disc (`DARK`) bigger than the cranks, so the whole drivetrain read as one dark lump; the odd list also asked for
   a visible chain.

Fixes (all in `src/effects/pieces/objects/bicycle.js`, no other file):
- **chainring now silver** (`SPOKE`, r 0.042 — a real ring is smaller than a crank is long), with a grey bottom-bracket
  axle running through the frame (z ±0.125) so both cranks start at something;
- **a light chain**: two thin silver rods (r 0.005) from the chainring back to a small silver cog on the rear hub, top
  and bottom run, so the drivetrain reads as a chain drive and not a blob;
- **crank arms are their own light bars at their own z** (near at z +0.105, far at z −0.105), 0.087 long each, each
  ending exactly at its pedal box — no pedal is ever without an arm;
- **cranks vertical, one pedal up one down**: the near pedal low-forward at [0.024, 0.06], the far one high in the open
  triangle at [0.024, 0.25]. Both are in clear sky from the card view (nothing red or black in front of them), which is
  what makes "two pedals" countable at a glance;
- **grips**: `G.capsule` r 0.012, 0.04 long, centred on each bar end (x 0.16, z ±0.112) so they overlap the bar instead
  of hovering beside it; the bar itself is a touch thicker (r 0.012) so it reads next to them.

Depth grew 0.264 → 0.290 (target 0.292 — the pedals now sit where a bike's do, out at the sides); triangles
6620 → 6468 (the old crank tubes were the expensive part).

## Round 1 (kept)
One merged `solidProp` = 1 draw call: two wheels at x ±0.27 with thin black torus tyres (0.344 across = 0.65 of the
height), grey hubs, dark axles, 8 light-grey spokes each; red diamond frame of thin tubes (`G.poly` r 0.011: chain stay,
seat stay, seat tube, down tube, top tube, fork, stem); grey seat post with a black saddle; red handlebar arcing across
z with black grips. Sizes in u: length 0.885 (target 0.901), height 0.524 (target 0.53), depth 0.290 (target 0.292).

## Where I left the plan, and why
Nowhere. Round 2 touched only the drivetrain and grip lines of the same file; no other files.

## Checks (paste the real last lines of each)
`node scripts/object-verify.mjs "plans/qwen/queue/123-object-bicycle.md"` after the last change (round 3):

```
## Object bicycle: length 0.885u (x), height 0.524u (y), depth 0.29u (z); 1 mesh (draw calls), 6084 triangles; about 146 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333333 50.8%, #cc3333 25.4%, #cccccc 19.7%, #9999cc 4%
Colours from the back: #333333 51.1%, #cc3333 26.7%, #cccccc 16.5%, #9999cc 5.7%
  PASS has something to see: 1 meshes
  PASS length about 0.901u: 0.885u
  PASS height about 0.53u: 0.524u
  PASS depth about 0.292u: 0.29u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 6084
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 25.4%
VERIFY COMPLETE: geometry passed
```

## What I see in the render (`.cache/object/bicycle/views.png`, opened after every change, and crops of it)
Opened after the round-3 change, whole sheet plus 3x crops of the card view, the back view and the from-above view
(`.cache/object/bicycle/zoomCard.png`, `zoomBack.png`, `zoomTop.png`).
- as the card shows it: two big thin black wheels with grey hubs and light spokes, red frame, black saddle on a grey
  post, and at the front top a **red** bar arcing across with its two black grips pointing back — one continuous red
  line from the head tube up the stem into the bar, nothing pale and nothing detached over either wheel; at the bottom
  middle a silver chainring with a light chain running back to the rear
  cog, a silver crank standing vertical through it with a black pedal at its top end and a black pedal at its bottom
  end. Both pedals are against open sky, so there are two of them, and neither is a floating block.
- three-quarter: same, in depth — the near pedal on its arm out to the viewer's side, the far one on the other side;
  the chain and cog read as a line, not a mass.
- side (end-on): the axle reads as a bar across, the two crank arms as light bars going up (far) and down (near) with
  their black pedals at the ends — connected, nothing detached. The bar and grips on top read as a bar with two knobs.
- back: mirror of the card view; the far pedal is the near one here, still on its arm.
- from above: the red bar arcing across the front with its black grips, the saddle, the chain loop between the hubs —
  no raised pale wing any more.

## What still looks wrong
- From the card view the handlebar is nearly edge-on, so it reads as two short black grips with a little red between
  them rather than a long bar; from the end-on and from-above views it is a proper bar. A side-facing bar cannot do
  both, and the brief asks for exactly this bar, so I left it: the grips curve back along x, which is the part the card
  view can show.
- The back view shows the whole side profile mirrored. That is what the camera is (180° yaw, the bike's other side);
  the describe model called it odd, but there is nothing to change about it.