# Report: 089-object-tv2

## What I changed
`src/effects/pieces/objects/tv2.js` only. A flat television seen from the front (front +z), 2 draw calls:
1. one solidProp body: dark bezel slab (0.42 x 0.27, rounded), a near-black screen-surround face standing 0.014u out
   of it, a tapered neck and a wide light-grey base plate (0.2 x 0.12 in z, so the depth goal is met by the stand),
   and the power light (small squashed sphere, bottom-right of the bezel: red off, green on).
2. one decal screen face (16:9, 0.388 x 0.218) just in front of the surround: off = mid-grey with two faint
   diagonal shine bands (glow 0.3); on (`opts.on` > 0.5) = blue sky gradient, yellow sun, two green hills, glow 0.95.

## Where I left the plan, and why
Nowhere. Rounds: (1) first build — every view read as a TV but the colour check FAILED (99.9% one dark colour;
bezel/stand/screen all in the same dark family). Fixed: light-grey stand, dark surround face standing out, lighter
off-screen grey. (2) re-check — all PASS; views: child would say "television" in the front, three-quarter and above
views; side is a natural thin slab; back plain dark (fine for a TV). (3) checked `--opts '{"on":1}'`: the picture
state changes clearly (sky/sun/hills, green light), all PASS. No further fixes needed.

## Checks (paste the real last lines of each)
Off: `node scripts/object-check.mjs tv2 --card w1610400 --yaw 0 --budget 3 --size "0.42 0.32 0.12"`
```
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1210
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 16.5%
```
On (`--opts '{"on":1}'`):
```
Colours as the card shows it: #99ccff 30.1%, #66ccff 20%, #000033 15.1%, #333333 8.7%, #999999 6.5%, #669966 5.4%
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1210
  PASS colours that show (3 or more, the second at least 4% of the object): 9 colours over 1.5%, the second 20%
```
Both: length 0.42u, height 0.32u, depth 0.12u, rests on y = 0, centred on x/z. `node --check` clean. Committed
(d961caed); not pushed.

## What I see in the render
- as the card shows it: a TV — dark screen with faint diagonal shine, red light bottom-right, grey stand. Clear.
- three-quarter: same, reads as a TV. Clear.
- side: a thin slab on a base — what a TV looks like from the side. Fine.
- back: plain dark panel on the grey base; nothing sticks out. Acceptable for a TV back.
- from above: the screen face and bezel show, stand visible. Clear.
- on state: bright sky, sun, green hills fill the screen; green power light. Distinctly different from off.

## What still looks wrong
- The power light is small (r 0.007u); it shows in the front view but would vanish at the smallest seat size. Left
  as is: enlarging it risks looking like a sticker, and the colour check already passes without it counting much.
- The back is very plain (one dark colour). The task brief allows a plain TV back, so I left it.