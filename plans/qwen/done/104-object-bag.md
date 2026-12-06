# Report: 104-object-bag

## Round 3 (the watcher's second fix round): both picture questions now PASS

The watcher (model `basalt`, `plans/qwen/objects/bag.probe.json`, `object-view`, `show: 2`, spin) asked twice with the
word hidden and got **"a purse" then "a bag"** for "What is this object?", and **"yes" then "no"** for "Does it have
a strap to carry it?" — on the 2x close-up it said "no ... only a short black top handle arcing over it; there is no
shoulder or long strap." The strap was a smooth, near-symmetric arch hugging the body's top corners: a rigid purse
handle, not a shoulder strap.

What changed in `src/effects/pieces/objects/bag.js` (still only that file, still 3 draw calls):

1. **The strap is now unmistakably a long, asymmetric shoulder strap, not a handle.** Rebuilt as one flat webbing band
   (`bandShape`: an outline offset round an 8-point centreline, 0.022 u wide, 0.028 deep in z) whose centreline
   **clips to the body's top-right corner**, rises in a **slack arch that leans left** (peak at x = -0.03, off-centre)
   and **drapes down the LEFT side to a loose free end resting by the base**, well outside the body's left edge. The
   strong asymmetry (short clipped right leg, long hanging left leg, off-centre peak) breaks the symmetric-arch read
   that made it a purse handle.
2. **A brass ladder-lock adjuster** (a rectangular frame the strap threads through) sits part-way down the draped left
   leg, and a **brass clip loop** holds the strap to the top-right corner. Adjustable webbing + hardware cannot be read
   as a moulded handle.
3. The satchel tells stay: two near-black webbing straps down the front over the flap, each with a brass frame buckle;
   cream topstitching on the flap; a dark tab with a rectangular brass buckle. No round purse clasp, no gold side rings.

I reproduced the watcher's probe myself (`object-view` recipe, `show: 2`, spin, `--model basalt`,
`plans/qwen/objects/bag.probe.json`); my run is in `plans/qwen/objects/out/bag-fix1/`:

```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)
  PASS reads as a bag: answered "a bag" all 2 times, choices shuffled
  PASS its tell shows: answered "yes" all 2 times, choices shuffled
```

Final `node scripts/object-check.mjs bag --card w1523940 --yaw 0 --budget 3 --size "0.212 0.159 0.08" --show 2`:

```
## Object bag: length 0.261u (x), height 0.164u (y), depth 0.099u (z); 3 meshes (draw calls), 1904 triangles; about 85 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333333 39.5%, #993333 28.5%, #ffcc99 15.1%, #ffcc33 8.6%, #cc9933 6.3%, #ffffcc 1.9%
Colours from the back: #993333 36.6%, #cc9933 35.2%, #333333 25.3%, #ffcc33 2.9%

  PASS has something to see: 3 meshes
  PASS length about 0.212u: 0.261u
  PASS height about 0.159u: 0.164u
  PASS depth about 0.08u: 0.099u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.016u, z 0.005u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 1904
  PASS colours that show (3 or more, the second at least 4%): 6 colours over 1.5%, the second 28.5%
```

Every line of "What it must have" against `.cache/object/bag/views.png` (opened after this change):
- **a soft rectangular body (leather or canvas colour)** — the tan rounded body shows in every view.
- **a front flap with a buckle** — the dark brown flap over the front, top and back, with the dark tab and rectangular
  brass buckle, reads from the front and three-quarter; from the back it is the plain flap.
- **a long strap rising in an arch above it** — the near-black webbing strap clips at the top-right, arches over leaning
  left and drapes down the left side to a loose free end with its brass adjuster; it reads as a hanging strap from the
  front, three-quarter, side and from above, never a rigid handle.
- **stitching or a pocket in another shade** — cream topstitching along the flap's edge and the pale lower front pocket
  show from the front and three-quarter.

No view is a plain box. I did not run `npm test` (the task is one object file; nothing else changed).

## Round 2 (the watcher's fix round): both picture questions now PASS

The watcher asked the model twice with the word hidden and got **"a purse"** both times ("top handle, stitched flap
and gold clasp rings, the classic look of a purse"), and for "Does it have a strap to carry it?" got **"no"** even on
the 2x close-up: the strap read as a short handle. I reproduced the watcher's probe myself (`object-view` recipe,
`show: 2`, spin, `--model basalt`, `plans/qwen/objects/bag.probe.json`) after every change; my runs are in
`plans/qwen/objects/out/bag-rN-mine/` (r5 is the passing one).

What changed in `src/effects/pieces/objects/bag.js` (still only that file, still 3 draw calls):

1. **The strap is no longer a handle.** It was a thin near-symmetric arch hugging the body, whose legs merged with the
   dark flap sides, so only the arch showed: a handle. Now it is one wide flat band (0.022 u, `G.slab` of a bezier
   outline, 0.028 deep in z) in **near-black webbing** (`#2b2622`, clearly a different material from the brown flap):
   clipped to the body's top-right corner by a **brass clip**, rising in a **slack asymmetric arch** (peak 0.152) and
   **draping down the left side with its free end resting by the base**, a **brass adjuster** on the draped leg. A
   loose hanging strap with hardware cannot be read as a moulded handle.
2. **The purse hardware is gone:** no gold side rings, no round clasp. The buckle is a dark tab with a small
   **rectangular** brass frame; the only gold left is strap hardware.
3. **School-satchel tell:** two near-black **webbing straps down the front over the flap**, each closed by a small
   brass frame buckle at the pocket — the classic satchel, which is a bag, not a purse.
4. Flap corners squarer (radius 0.012), body 0.098 tall so the arch has room, dark flap-side wraps removed (the sides
   stay tan so the strap band reads on them).

Probe history (my own runs, same recipe the watcher uses):
- r2: wide band strap down both sides, charcoal — still "a purse" / "no" (the symmetric arch is a handle).
- r3: + the two front webbing straps — tell **PASS** ("a dark curved strap is visible arching over the top"),
  "reads as a bag" split bag/purse ("arched top hand handle — the classic look of a purse").
- r4 (final geometry): slack draped strap + clip + adjuster — **2 of 2 PASS**:
  "reads as a bag: answered 'a bag' all 2 times, choices shuffled";
  "its tell shows: answered 'yes' all 2 times, choices shuffled".

Final `node scripts/object-check.mjs bag --card w1523940 --yaw 0 --budget 3 --size "0.212 0.159 0.08" --show 2`:

```
## Object bag: length 0.241u (x), height 0.152u (y), depth 0.099u (z); 3 meshes (draw calls), 2036 triangles; about 79 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333333 37.4%, #993333 31.5%, #ffcc99 17.1%, #ffcc33 7.3%, #cc9933 5.4%, #ffffcc 1.4%
Colours from the back: #993333 38.5%, #cc9933 36.7%, #333333 23.4%, #ffcc33 1.4%

  PASS has something to see: 3 meshes
  PASS length about 0.212u: 0.241u
  PASS height about 0.159u: 0.152u
  PASS depth about 0.08u: 0.099u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.008u, z 0.005u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2036
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 31.5%
```

And the pictures (`.cache/object/bag/views.png`, opened after the last geometry change): front = a satchel — dark
flap with cream stitching, two webbing straps with brass buckles, pale pocket, the slack strap over the top with its
clip and adjuster; three-quarter and side show the draped band and the front straps' depth; the back is the plain
flap with the arch; from above the band and the front straps show. No view is a plain box. I did not run `npm test`
(the task is one object file; nothing else changed).

## Round 1 (the original build)

## What I changed
`src/effects/pieces/objects/bag.js` only (the stub replaced). Nothing else: no scene, no plan, no other object.

A shoulder bag standing on its base, front to +z, built at the task's real size (0.212 x 0.159 x 0.08 u). Three draw
calls:

1. **leather** (roughness 0.85): the body — `S.poly` outline a little wider at the base (0.212) than at the top
   (0.198), corners rounded 0.02, `G.slab` 0.068 deep with bevel 0.3 (tan `#c98a4b`); a **paler panel** over the lower
   front (`#ecc98f`, the "another shade" the task asks for); the **flap** in dark brown (`#8b4a24`) as three pieces —
   the front panel over the top half standing 0.004 off the body, a band over the top edge, and a piece down the back
   — plus a flap piece round **each side** (`rotateY`, so the flap visibly wraps and the side view is not a plain
   block); and the dark leather **tab** hanging from the flap's edge.
2. **strap and stitching** (roughness 0.8): the **strap** as a flat tube (`G.tube` r 0.005, scaled 3x in z, so it is
   0.03 wide webbing 0.01 thick) that runs down **both sides** of the body to near the base, through a ring each, and
   rises in an arch topping out at 0.157 u; nine cream `#f8efd8` dashes (`P.row`) as topstitching along the flap's
   bottom edge.
3. **brass** (roughness 0.25): the buckle ring at the flap's edge and the two side rings the strap hangs from.

Colours that show, as the card draws it: dark brown flap 46%, pale panel 28.5%, dark strap 10.7%, tan body 7.2%,
brass 5.5%, cream stitching 2.2%.

## Where I left the plan, and why
Nowhere — the object is built, all checks pass. Two things I chose against my first readings, noted below.

## Rounds (the loop, five of them)
1. First build: every size FAILed — I had passed raw metres into `S.roundRect` / `G.box` instead of `L(x)`, so the
   shape helpers read 0.212 as 0.212 **u**. Fixed by scaling everything with `L()`.
2. Then: strap was a squat wide arch that read as a **suitcase handle**, the pale pocket and the cream piping sat
   adjacent and merged into one white band, the side view was a plain tan blob, depth was 0.111 (flap on both sides of
   a 0.08 body). Fixed: body 0.068 deep, dashes instead of a solid piping line, pocket lowered, strap arch made taller.
3. Fixed the "handle" by hanging the strap from brass rings on the sides: still handle-like, because its legs stopped
   at mid-height and hugged the body. Also gave the flap a side wrap and a two-tone lower front.
4. Let the strap run **down both sides to near the base** through the rings — this is what made it read as a strap
   rather than a handle, from the front and from the side.
5. Tapered the body slightly (wider base) so the front is not a plain rectangle, and trimmed the length back to
   0.227 u.

## Checks (the real last lines)
```
node scripts/object-check.mjs bag --card w1523940 --yaw 0 --budget 3 --size "0.212 0.159 0.08" --show 2
## Object bag: length 0.227u (x), height 0.157u (y), depth 0.095u (z); 3 meshes (draw calls), 5284 triangles; about 74 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #993333 46%, #ffcc99 28.5%, #663300 10.7%, #cc9933 7.2%, #ffcc33 5.5%, #ffffcc 2.2%
Colours from the back: #cc9933 44.8%, #993333 43.2%, #663300 10.5%, #ffcc33 1.5%

  PASS has something to see: 3 meshes
  PASS length about 0.212u: 0.227u
  PASS height about 0.159u: 0.157u
  PASS depth about 0.08u: 0.095u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.003u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 5284
  PASS colours that show (3 or more, the second at least 4% of the object): 6 colours over 1.5%, the second 28.5%
```
`node --check src/effects/pieces/objects/bag.js` prints nothing. I did **not** run `npm test` (the task is one object
file; the object is registered in `objects/index.js` already and only used by `object-view`).

## What I see in the render (`.cache/object/bag/views.png`, after the last change)
- **as the card shows it**: a brown-flapped satchel — dark flap with cream topstitching, pale two-tone lower front,
  gold buckle ring on a dark tab, strap arching over with gold rings at the sides. Reads as a bag, not a box.
- **three-quarter**: same, plus the flap's side wrap and the strap's leg on the near side; depth is clear.
- **side**: flap wrap over the top, tan body below, the strap running down the side through its brass ring, and the
  pale front panel's edge. Not a blob any more, though the side is the plainer view.
- **back**: dark flap over the tan body with the strap arch and both legs — the real back of a satchel is plain, so no
  front details are mirrored.
- **from above**: the flat webbing strap over the top, the flap's top band and the stitch row along the front edge.
No view is left as a plain box.

## What still looks wrong
- From the front the strap arch is still somewhat handle-like: the height box (body 0.104 + only 0.053 of arch) forces
  a shallow, wide arc. The legs running down the sides and the side rings are what make it read as a strap; the arch
  alone would not.
- The side view is the weakest: the strap band and ring read, but the body side is a large flat tan area. A side
  pocket or a seam there would need a fourth draw call or a narrower body, so I left it.
- Length is 0.227 u (+7%) because the strap legs and rings stand outside the body; depth 0.095 u (+19%) because the
  flap stands off the front and back. Both inside the 25%.