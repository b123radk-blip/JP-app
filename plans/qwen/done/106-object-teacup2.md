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
Steam state (`--opts '{"steam":1}'`), re-run after the round-5 change — all PASS:
```
## Object teacup2 (opts {"steam":1}): length 0.042u (x), height 0.06u (y), depth 0.042u (z); 2 meshes (draw calls), 2976 triangles; about 59 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #336699 50%, #ffffcc 33.1%, #ffffff 9.6%, #cc9966 7.3%
Colours from the back: #336699 50.4%, #ffffcc 33.3%, #ffffff 8.9%, #cc9966 7.4%
  PASS has something to see: 2 meshes
  PASS length about 0.042u: 0.042u
  PASS height about 0.048u: 0.06u
  PASS depth about 0.042u: 0.042u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 2976
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 33.1%
```

## Fair angles
`plans/qwen/objects/out/teacup2-angles.json`: the tea tell ("can you see green tea inside it, below the rim?") is
asked at yaw 0, tilt 45 — a flat disc under the rim is hidden by the near wall from a dead side view, as on a real
cup; from above and three-quarter front the whole green surface shows.

## What still looks wrong
- The tea is only visible from above (it is inside the cup, as the brief demands); from a dead side view the tell
  is the tall handle-less two-tone silhouette alone.
- The steam wisps are short (limited by the height tolerance with steam on) and now fairly thick, so from above
  they look a little like foam on the tea rather than fine wisps; the trade buys the 8% state change.