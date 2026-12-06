# Done: 106-object-teacup2

## What the object is made of
`src/effects/pieces/objects/teacup2.js`, one `solidProp` (1 draw call, 672 tris) + a second `solidProp` for steam
(2 draw calls with `{"steam":1}`):
- **Cup:** one lathe profile turned from a side section: outer wall (nearly straight, a little wider at the rim,
  0.021u radius at the rim vs 0.0165u at the base), over a rounded rim (wall ~0.08 of the width), down the inner wall
  to an inside floor — a real hollow, not a lid.
- **Two-tone glaze:** the lathe is split at 2/3 height: lower part deep blue (0x2a4d8f), top third plus rim and
  inside pale cream (0xf2ead6).
- **Foot ring:** a short narrower lathe at the bottom in unglazed clay (0xb59a7a), rests on y = 0.
- **Tea:** a flat pale-green disc (0x9cc46a) inside the cup at 0.15 of the height below the rim, slightly smaller
  than the inner wall so it never pokes through.
- **Steam (`opts.steam`):** three separate wavy tubes (0xe9e9ee, radius 0.0025u) above the rim, spread in x AND z
  so they stay separate in every view; kept low (0.048-0.060u) so the object's height stays within the size tolerance.

## Rounds of look-and-fix (4)
1. First build looked like a flared flower pot (base radius too small) — widened the base to 0.0165u.
2. Taller, cylindrical now; steam state then failed height (0.072u) — pulled the wisps down to 0.060u (still PASS).
3. Side view showed one steam blob (wisps differed only in x) — spread them in z too with different phases;
   caught a units bug (`* u` missing on the spread, which had blown the length to 0.057u) and fixed it.
4. Final: base and steam states both all-PASS, every view reads as a teacup.

## Round 5 (watcher: the steam state changed only 4.9% of the object's colours, needs >= 8%)
The wisps were 0.0013u thin, so at the seat (~59 px wide) they were a 4% white smudge. Tried thinner-but-longer
first (r 0.0018u -> 7.9%, still short) and then made the wisps picture-book thick instead of long, because the
height tolerance (0.06u with steam on) leaves no room to grow upward: radius 0.0013 -> 0.0025u, 6 segments instead
of 4, wider waves (+-0.0032u in x, +-0.002u in z), top held at 0.0597u. Steam white went 4.9% -> 9.6% of the
card view (8.9% from the back) and the three squiggles still read as steam over the rim in all five views.

## Round 6 (watcher: the tea tell failed twice — "unclear"/"no" at the seat, still "no" on the 2x close-up)
Measured why: the probe moments (0.05 / 0.85 / 4.9 s) all fall BEFORE the strokes end (5.08 s), so the spin has not
started — every question is asked at yaw 0, dead front — and the seat camera (y 1.4, looking level) sits ~7° BELOW
the rim plane because the cup stands at the kanji's bottom (world y ≈ 1.456). An upright cup hides its inside
completely from there: no angle of the disc can be seen, which is why both the seat and the close-up said "no".
(`teacup2-angles.json` cannot help: the watcher only consults it for `kind: "detail"` questions; this tell is
`kind: "tell"` and must show at the seat.)

Fix — the picture-book lean: the cup now leans toward the viewer 27° (baked into the geometry, NOT a mesh
rotation, so the object's bounding box stays its true size — a rotated mesh's AABB inflates by H·sinθ on both
axes and blew the depth budget). With the mouth tilted 27° and the camera 7° below, the tea plane is seen at a
~20° grazing angle: a clear green ellipse inside the mouth. Geometry retuned for the lean's footprint: rim
0.046u wide (the wide mouth lowers the angle the lean must beat), cup 0.040u tall, base 0.0145u — all three
axes land at 0.046 / 0.051 / 0.048u, all PASS. The steam wisps were rebuilt to rise off the leaning mouth in
gentle S-curves (r 0.0015u, 8 segments, top 0.055u) after the first attempt looked like marshmallows on the tea.

Tried 24° first: the tea was a thin sliver at the far edge — too weak for a yes/no question; 27° shows it
plainly. Verified by actually asking the model (basalt, seat size, the watcher's own recipe):

```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)
  PASS reads as a cup: answered "a cup" all 2 times, choices shuffled
  PASS its tell shows: answered "yes" all 2 times, choices shuffled
```

## Last check lines (base state, `node scripts/object-check.mjs teacup2 --card w1523940 --yaw 0 --budget 3 --size "0.042 0.048 0.042" --show 8.5`)
```
Colours as the card shows it (share of the object's pixels, drawn flat): #336699 55.5%, #ffffcc 36.4%, #cc9966 8%
  PASS has something to see: 1 meshes
  PASS length about 0.042u: 0.042u
  PASS height about 0.048u: 0.048u
  PASS depth about 0.042u: 0.042u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 672
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 36.4%
```
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffcc 54%, #336699 32.1%, #99cc66 9.8%, #cc9966 4.2%
Colours from the back: #336699 51%, #ffffcc 31.5%, #cc9966 17.4%
  PASS has something to see: 1 meshes
  PASS length about 0.042u: 0.046u
  PASS height about 0.048u: 0.051u
  PASS depth about 0.042u: 0.048u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 672
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 32.1%
```
Steam state (`--opts '{"steam":1}'`), re-run after the round-6 change — all PASS:
```
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffcc 47.3%, #336699 30.8%, #ffffff 11.2%, #99cc66 6.7%, #cc9966 4%
Colours from the back: #336699 50.8%, #ffffcc 31.3%, #cc9966 17.4%, #ffffff 0.6%
  PASS has something to see: 2 meshes
  PASS length about 0.042u: 0.046u
  PASS height about 0.048u: 0.055u
  PASS depth about 0.042u: 0.048u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 2976
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 30.7%
```

## Fair angles
`plans/qwen/objects/out/teacup2-angles.json` is stale and unused: the tea tell is `kind: "tell"`, and the watcher
only consults the angles file for `kind: "detail"` questions. The lean itself is the fix — the tea shows at the
seat from the front (and from above in the object-check views), which is where the question is asked.

## What still looks wrong
- The cup leans 27° toward the viewer on purpose: from the side view it reads as a tilted cup (the picture-book
  way of showing contents — an upright cup's tea can never be seen from this camera). If the describe check ever
  calls the lean strange, the alternative is a sliver of tea at 24°, which the yes/no question then doubts.
- The steam wisps are short (the 0.06u height tolerance leaves ~0.015u above the leaning rim).