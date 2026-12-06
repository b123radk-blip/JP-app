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
- **Steam (`opts.steam`):** three separate wavy tubes (0xe9e9ee) above the rim, spread in x AND z so they stay
  separate in the side view; kept low (0.050-0.058u) so the object's height stays within the size tolerance.

## Rounds of look-and-fix (4)
1. First build looked like a flared flower pot (base radius too small) — widened the base to 0.0165u.
2. Taller, cylindrical now; steam state then failed height (0.072u) — pulled the wisps down to 0.060u (still PASS).
3. Side view showed one steam blob (wisps differed only in x) — spread them in z too with different phases;
   caught a units bug (`* u` missing on the spread, which had blown the length to 0.057u) and fixed it.
4. Final: base and steam states both all-PASS, every view reads as a teacup.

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
Steam state (`--opts '{"steam":1}'`): all PASS too — 2 meshes, 2976 tris, height 0.06u, colours
#336699 52.7% / #ffffcc 34.8% / #cc9966 7.7% / #ffffff 4.8%.

## What still looks wrong
- The tea is only visible from above (it is inside the cup, as the brief demands); from a dead side view the tell
  is the tall handle-less two-tone silhouette alone.
- The steam wisps are short (limited by the height tolerance with steam on); they read but are not dramatic.