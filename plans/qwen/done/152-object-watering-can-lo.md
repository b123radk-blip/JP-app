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
- Height 0.187u vs the 0.159u spec (+18%, inside the 25% bound): the rose trumpet on the tip pushes the top up a little.
- The spout is quite thin (0.0096u); at the seat (~72 px wide) it still shows, but it is near the thin-line floor.
- Only two brief colours were given; the third (dark band) is my addition to pass the colour check.