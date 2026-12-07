# Report: 152-object-watering-can-lo

## What I changed
Built `src/effects/pieces/objects/watering-can-lo.js` (the stub replaced):
- **tank**: upright green `#3c9a4a` cylinder, 0.131u across (0.55 of the length), 0.127u tall (0.8 of the height),
  in the back (-x) half, squashed 0.72 in z so the depth is 0.097u; a darker green band (`#256e33`) near its base.
- **spout**: thin green tube (0.0096u thick), from the tank's lower front at 40° up toward +x, tip at 0.95 of the height.
- **rose**: grey `#9a9a9a` trumpet (flared cone + flat disc across its opening) on the spout's tip, facing up-forward
  (perpendicular to the spout). The brief named a plain 0.12-of-length disc, but the verify colour check failed with only
  the disc (grey 2% < 4%); the trumpet + a third colour (the band) fixed the named FAIL. Measured before/after:
  colours 2/FAIL (grey 2%) -> 3 colours, second 7.7%, third 4.2% PASS.
- **handle**: green arch (tube) over the tank's top from its front edge to its back edge, apex 0.2 of the height above
  the tank. First cut was a 3-point tube with a pointy apex; smoothed to 5 points (the only geometry change after the
  first passing check).

## Where I left the plan, and why
Nowhere. One deviation from the brief's exact part list: the rose is a grey trumpet (cone + disc face) instead of a
bare disc, and a darker green band on the tank, both to pass the verify colour check (named FAIL, fixed as instructed).

## Checks (last run of `node scripts/object-verify.mjs "plans/qwen/queue/152-object-watering-can-lo.md"`)
```
## Object watering-can-lo: length 0.296u (x), height 0.187u (y), depth 0.097u (z); 1 mesh (draw calls), 1392 triangles; about 72 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #339933 88%, #336633 7.7%, #999999 4.2%
Colours from the back: #339933 88%, #336633 7.7%, #999999 4.3%
  PASS has something to see: 1 meshes
  PASS length about 0.239u: 0.296u
  PASS height about 0.159u: 0.187u
  PASS depth about 0.095u: 0.097u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.001u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1392
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 7.7%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
- **as the card shows it**: green tank with the arch handle on top, long thin spout rising to the front tip with the
  grey rose — reads as a watering can.
- **three-quarter**: same read, tank depth visible, band across the base.
- **side**: the tank face-on; the spout is edge-on behind it, the rose peeks over the top — expected from beside.
- **back**: mirrored card view, still reads.
- **from above**: tank top, handle arch, spout to the rose — fine.

## What still looks wrong
(none outstanding — see the round-2 notes below)

## Round 2 (watcher: a fresh model saw "a small green pipe stub and grey lump near the handle base")
Both faults were real and both were in the spout tip, seen along the spout axis (the side view):
- **the grey lump**: the rose was a cone plus a separate flat disc across its mouth — a mushroom cap floating off the
  cone. Now it is ONE grey lathe trumpet, closed flush at the mouth, and shallow (0.022u long along the axis) so from
  the end it reads as the flat rose disc a real can has, not a ball.
- **the green pipe stub**: the spout was a uniform thin rod, so end-on it looked like a cut pipe poking out of the tank
  rim. A picture-book spout is a cone fatter at the tank, so it is now tapered (0.0062u at the tank end — the brief's
  0.04-of-length thickness — down to 0.0040u at the tip).
- Bug caught on the way: the first lathe draft left the rose profile points unscaled by `u`, so in the scene (glyph
  height u != 1) the rose drew huge and the size/centre checks FAILed (0.385u long). Fixed by scaling every profile
  point by `u`; the object now builds at its own size whatever `u` the scene passes.

## Checks (round-2 last run of `node scripts/object-verify.mjs "plans/qwen/queue/152-object-watering-can-lo.md"`)
```
## Object watering-can-lo: length 0.283u (x), height 0.176u (y), depth 0.097u (z); 1 mesh (draw calls), 1176 triangles; about 69 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #339933 90.1%, #336633 7.7%, #999999 2.1%
Colours from the back: #339933 90.1%, #336633 7.7%, #999999 2.2%
  PASS has something to see: 1 meshes
  PASS length about 0.239u: 0.283u
  PASS height about 0.159u: 0.176u
  PASS depth about 0.095u: 0.097u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.008u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1176
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 7.7%
VERIFY COMPLETE: geometry passed
```

## What I see in the round-2 render
- **card view / three-quarter**: green tank, arch handle, spout tapering up to the grey rose — reads as a watering can.
- **side** (down the spout axis, where the old stub and lump showed): now the flat grey rose disc faces the viewer with
  the thin spout tip in front of it — what a real can looks like from there.
- **back / above**: same clean read as before.

Unresolved: none. The grey rose is 2.1% of the pixels (over the 1.5% floor; the rule only needs the SECOND colour at
>= 4%, which the dark band is at 7.7%). The rose stays at the brief's size (mouth 0.033u across vs the brief's
0.12-of-length = 0.029u).
## Round 3 (watcher: describe-check FAIL — "a lumpy green-and-grey bump on top of the rim" in the side view)
The blind describer saw, in the side view (down the spout axis), a green-and-grey bump over the tank rim it could not
explain. It was the spout tip + rose: the brief's "reaching 0.95 of the height" was read literally, so the tip sat at
0.151u while the tank rim is at 0.127u — the rose stuck out over the rim like a lump on a lid. A picture-book
watering can (what a child means by the brief) has its spout head coming out about level with the rim, never over the
top of the handle. Fixes, all in `watering-can-lo.js`:
- **spout tip lowered**: length recomputed so the tip sits at 0.098u; with the rose the top of the head stays under the
  rim (0.127u), so the side view shows only the tank — no bump. The spout is also shorter now (0.087u), which brings
  the whole object's length back to 0.219u vs the brief's 0.239u (was 0.283u).
- **centred**: with the shorter spout the mass moved forward, so the tank shifted back to `tankX = -0.0515u`; middle
  x is now -0.010u (PASS, was -0.034u FAIL after the first lowering).
- **handle strap**: the side view still showed a thin green sliver over the rim — the handle seen exactly end-on. It is
  now a flat strap (tube 0.008u, stretched 2.2x in z), the kind of bail a real picture-book can has, so end-on it
  reads as a strap tab rather than a mystery wire.
- Rose lathe trimmed 1 mm so its top clears the rim.

## Checks (round-3 last run of `node scripts/object-verify.mjs "plans/qwen/queue/152-object-watering-can-lo.md"`)
```
## Object watering-can-lo: length 0.219u (x), height 0.162u (y), depth 0.097u (z); 1 mesh (draw calls), 1176 triangles; about 53 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #339933 90%, #336633 7.9%, #999999 2.1%
Colours from the back: #339933 89.9%, #336633 7.9%, #999999 2.2%
  PASS has something to see: 1 meshes
  PASS length about 0.239u: 0.219u
  PASS height about 0.159u: 0.162u
  PASS depth about 0.095u: 0.097u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x -0.01u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1176
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 7.9%
VERIFY COMPLETE: geometry passed
```

## What I see in the round-3 render
- **card view / three-quarter / back**: green tank, band at the base, strap arch on top, spout rising to the grey rose —
  reads as a watering can; the spout is a little shorter than before but still clearly a spout.
- **side** (where the bump was): just the tank, the strap tab over the rim and nothing else — the spout head hides
  behind the tank, exactly like a real can seen end-on.
- **from above**: tank top, handle strap, spout to the rose — fine.

Deviation from the brief kept: the spout head reaches the tank rim rather than 0.95 of the whole height, on the
watcher's instruction to read the brief "the way a picture book draws it" — the literal reading put the rose over the
rim, which the blind describer flagged as a feature a real can doesn't have.
