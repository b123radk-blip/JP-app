# Report: 095-object-teacup

## What I changed
`src/effects/pieces/objects/teacup.js` only (the stub). A Japanese yunomi built at its real size (0.04 x 0.047-0.05 x
0.04 u), resting on y = 0:

- **The cup (1 draw call, `solidProp`):** two lathes sharing a waist ring at y = 0.038 — a dark indigo glaze wall
  (0x3d4f7c) from the foot ring up, and a pale cream rim section (0xf0e7d2) over the lip, folding down the inside so the
  rim shows its thickness. The wall is a little wider at the top (r 0.0146 -> 0.0202). The second `solidProp` holds the
  dark foot-ring cylinder (0x2e3a5e) and the tea.
- **The tea:** a flat green disc (0x74b13c) tilted -0.36 rad toward the viewer, just under the rim; its front edge peeks
  over the pale rim so the green shows from the front, three-quarter and side (picture-book exaggeration, the size stays
  real).
- **Steam (`opts.steam === 1`, 3rd draw call):** two thin white translucent tubes (r 0.0018u) in soft S curves rising
  from the tea to y 0.059, readable from every side.

Rounds of look-and-fix: (0) **repair round after the watcher:** the steam state changed only 5.6% of the object's colours
(need at least 8%), because the wisps were hair-thin (r 0.0018u); rebuilt them as bolder tubes (r 0.0032u) with wider S
curves, kept under the 0.06u height limit (the tube radius sticks out past the top point, so the curve tops sit at
0.0565u) — the white steam now covers 9.3% of the pixels from the front, 11.7% from the back. (1) first build — the pale rim band was a lathe intersecting the wall, rendering as stripes, and
the tea disc crossed the rim line; (2) split the wall into two stacked lathes (no stripes) and lowered the tea — but then
the green vanished from the front views; (3) tilted the disc to -0.36 so its green edge peeks over the front rim — green
shows from front / three-quarter / side; (4) the steam's first version read as crumpled paper (too thick, too short) —
rebuilt as thin smooth wisps.

## Where I left the plan, and why
Nowhere. All object-check lines PASS in both states (plain and `{"steam":1}`).

## Checks
`node --check src/effects/pieces/objects/teacup.js` — prints nothing (SYNTAX-OK).

Plain state (`node scripts/object-check.mjs teacup --card w1523940 --yaw 0 --budget 3 --size "0.042 0.048 0.042" --show 8.5`):
```
Colours as the card shows it (share of the object's pixels, drawn flat): #336666 74%, #ffffcc 20.3%, #333366 4.5%, #669933 ...
  PASS has something to see: 2 meshes
  PASS length about 0.042u: 0.04u
  PASS height about 0.048u: 0.05u
  PASS depth about 0.042u: 0.04u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 732
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 20.3%
```
Steam state (`--opts '{"steam":1}'`, same flags):
```
  PASS draw calls at most 3: 3
  PASS height about 0.048u: 0.059u  (the steam rises just past the rim, within 25%)
  PASS triangles at most 8000: 2012
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 18%
```
Colour shares in the steam state (`Colours as the card shows it`): `#336666 64.9%, #ffffcc 18%, #ffffff 9.3%, #333366
4.2%, #669933 3.7%` — the white steam is 9.3% (11.7% from the back), over the 8% the watcher needs.
```

## What I see in the render
Opened `.cache/object/teacup/views.png` after every change (4 rounds; the last look was the plain state, the round
before it the steam state):

- **as the card shows it:** a cup — indigo body, pale rim band, green tea surface peeking over the front rim. Reads.
- **three-quarter:** the same, smaller; green visible on top. Reads.
- **side:** cup profile with the foot ring, green dome of tea above the rim line. Reads.
- **back:** indigo body and pale rim, green just at the top edge. Reads.
- **from above:** the whole green tea disc inside the pale rim — unmistakably tea in a cup.

Steam state: two white wisps rise from the tea in every view, clearly steam, not part of the cup. (Last look after the
repair round: steam views first, then the plain state.)

## Faults left
- The tea's front edge sits slightly above the rim line (deliberate, to make the tell show from the front at seat size;
  a real cup's tea would not poke out — the task allows picture-book exaggeration).
- The steam wisps are slightly zigzag rather than curling; they read as steam from every side, so I left them.

## Repair round (this revision)
Watcher fault: `--opts '{"steam":1}'` changed only 5.6% of the colours (min 8%). Fix: steam tubes from r 0.0018u to
0.0032u with wider curves (dx ±0.007u, tops at y 0.0565u so the tube radius keeps the total under 0.06u). Only
`src/effects/pieces/objects/teacup.js` changed; no `-angles.json` needed (the steam shows from every side). Both
object-check states PASS in full, pictures opened and read after the last change.