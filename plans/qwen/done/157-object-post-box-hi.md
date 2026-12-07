# Report: 157-object-post-box-hi

## What the object is made of
One `solidProp` (1 draw call, 558 triangles): a dark grey base disc (r 0.475·W, 0.05·H thick), a red #d22a2a body
cylinder (r 0.45·W, from the base to 0.85·H), a dark red #8a1818 ring (r = dome + 0.002u) at the dome junction, a red
dome cap (r 0.5·W, 0.1·H tall, top at 0.689u), a black #151515 slot box (0.5·W wide, 0.04·H tall) on the front at
0.72·H with its back edge inside the curved body so no gap shows at the slot's corners, and a small red ledge slab
(0.62·W) over the slot. Slot and ledge fronts stand ~0.010-0.013u proud of the cylinder so they read at seat scale.

## Checks (last run, after the final edit)
```
## Object post-box-hi: length 0.216u (x), height 0.689u (y), depth 0.216u (z); 1 mesh (draw calls), 558 triangles; about 36 px wide at the learner's seat
Colours as the card shows it: #cc3333 87.8%, #333333 6.4%, #990000 3.4%, #000000 2.4%
Colours from the back: #cc3333 90.2%, #333333 6.4%, #990000 3.4%
  PASS length about 0.212u: 0.216u
  PASS height about 0.689u: 0.689u
  PASS depth about 0.212u: 0.216u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 558
  PASS colours that show: 4 colours over 1.5%, the second 6.4%
VERIFY COMPLETE: geometry passed
```
(The task has no options, so only the plain state exists; one verify run covered it.)

One geometry fix after the first build: the ledge was first 0.13·W wide and 0.045·u deep, which pushed its front to
z = 0.136u and the depth to 0.244u (measured before) — widened to 0.62·W and shallowled to 0.034·u, depth 0.216u
(measured after), box centred at z 0u.

## Views (opened, all five)
- as the card shows it: tall red cylinder, rounded dome top, black slot with its red ledge near the top front, grey base — reads as a post box.
- three-quarter: same silhouette, slot foreshortened on the front face.
- side: plain red column; only a sliver of the slot and ledge shows at the front edge, as on the real thing.
- back: plain red column with the dome and base, as the brief's shape list has it.
- from above: red dome with the dark ring and the slot ledge below.

## What still looks wrong
- The dark red ring is thin (0.024·H) and reads as a faint dark line rather than an obvious ring; it is there but
  subtle at seat scale.
- The slot's black share is 2.4% of the card-view pixels (about 18 px wide at the 36 px seat width); it should answer
  the tell question, but it is not bold.
- The back is completely plain; the real thing has a collection door there, but the brief says build exactly these shapes.