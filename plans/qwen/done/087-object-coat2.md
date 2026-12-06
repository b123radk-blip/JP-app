# Report: 087-object-coat2

## What the object is made of
`src/effects/pieces/objects/coat2.js`, one object, three draw calls (`solidProp` meshes in a `THREE.Group`), sizes in u,
origin at the bottom middle, front toward +z.

- **back** (1 mesh, `DARK 0x2b2430`): the whole silhouette as one `G.slab(S.poly(...))` outline — collar top, shoulders
  sloping out to rounded sleeve heads, sleeves down to the cuffs, hem a little wider than the shoulders. It sits behind
  everything, so every seam and the outline itself read as a dark line (and against the card's dark `sky:indoor` the red
  cloth is what defines the shape).
- **cloth** (1 mesh): the red front panel (`RED 0xc4392b`, collar down to the hem, armhole seam slanting in to the
  armpit) and the two sleeves (`RED2 0xa83024`, a shade darker so they read as arms), each pulled 0.014u away from the
  other so the dark backing shows through as the armhole seam. All at z +0.018u, 0.046u deep.
- **details** (1 mesh): narrow cream (`0xf2e6cc`) turn-down collar band and the two lapel strips that meet in a V below
  it; a dark front opening strip down the middle with **four gold buttons** (`0xf5c542`, cylinders facing +z); two
  pockets (a `RED2` bag with a dark flap) at waist height; cream cuffs at the ends of the sleeves; and the hanging loop
  (`G.torus`) in cream at the top, where the scene hooks it.

Colours as the card shows it: red 49.1%, dark red 19%, dark 17.4%, cream 11.1%, gold 3.5%.

## What I changed
Nothing else: only `src/effects/pieces/objects/coat2.js` (the stub). No scene, no plan, no catalog line.

## Rounds of look-and-fix (what the picture said each time)
1. **First build**: right size, but the buttons' row was written with unscaled y (`0.3` instead of `L(0.3)`), so the
   object was 1.17u tall — fixed; triangles were 8008, trimmed. Front view: read as a coat, but the collar + lapels were
   one huge cream blob (looked like a shirt/vest), the pockets were invisible tiny dashes, the hem corners square.
2. **After narrowing the collar and lapel V, making the pockets bigger and rounding the hem**: the cream cuffs landed at
   the same height as the cream pocket flaps, so they merged into one cream line across the middle that read as a **belt**,
   and the whole thing read more like a waistcoat than a coat.
3. **Sleeves lengthened so the cuffs sit at the very end of the sleeve, pockets raised to waist height, lapel a little
   longer**: no more belt. The pockets read, but the cream flaps still made two pale bars.
4. **Pocket flaps changed to dark**: now they read as flapped pockets, the cream is only the collar and the lapel V, and
   the front reads as a coat at a glance.
5. **Hanging loop changed from dark to cream**: against `sky:indoor` (top `0x1a1410`) the dark loop disappeared into the
   sky; the cream loop is clearly a loop in all five views.

## Last check (real lines)
```
node scripts/object-check.mjs coat2 --card w1207610 --yaw 0 --budget 3 --size "0.36 0.46 0.09"
## Object coat2: length 0.356u (x), height 0.461u (y), depth 0.084u (z); 3 meshes (draw calls), 6436 triangles; about 50 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 49.1%, #993333 19%, #333333 17.4%, #ffffcc 11.1%, #ffcc33 3.5%
Colours from the back: #333333 98.2%, #ffffcc 1.7%, #993333 0.2%

  PASS has something to see: 3 meshes
  PASS length about 0.36u: 0.356u
  PASS height about 0.46u: 0.461u
  PASS depth about 0.09u: 0.084u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.011u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 6436
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 19%
```
`node --check` prints nothing. I did not run `npm test` (no other file changed, no card uses coat2 yet) and did not open
`src/effects/pieces/objects/coat.js`, as the task says.

## What I see in the render (`.cache/object/coat2/views.png`, opened after the last change)
- **as the card shows it**: a red coat hanging from a pale loop — cream collar with a V of lapels, four gold buttons on a
  dark opening, two dark-flapped pockets, sleeves with pale cuffs. Reads as a coat.
- **three-quarter**: the same, the sleeves stand off the body at the armhole; the seam reads.
- **side**: a thin slab with the buttons and cuffs edging it. A hanging coat is flat from the side, but this is the
  weakest view — it says "a flat thing", not "a coat".
- **back**: a plain dark silhouette with the loop (98.2% one colour). The skill says a coat's back may be plain, so I left
  it; from back-three-quarter it is dark with a rim of red.
- **from above**: the coat's thickness, the collar and the loop; fine.

## What still looks wrong
- The **side view** is a thin bar: it could carry a little depth (a wedge, the body thicker at the shoulders than the hem)
  if the picture questions ever ask from the side.
- The **back** is one flat dark colour; if the back-three-quarter question comes back wrong, the cheap fix is
  `P.mirror(clothParts, 'z')` (the sleeves and body in red from behind), which costs about 2500 triangles — that would
  need trimming elsewhere to stay under 8000.
- The pockets are still small at the seat's ~50 px; only their dark flaps really show.