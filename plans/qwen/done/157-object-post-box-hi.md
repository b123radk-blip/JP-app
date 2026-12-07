# Report: 157-object-post-box-hi

## What the object is made of
One `solidProp` (1 draw call, 1198 triangles): a dark grey base disc (r 0.475·W, 0.05·H thick), a red #d22a2a body
cylinder (r 0.45·W, from the base to 0.85·H), a dark red #8a1818 ring (r = dome + 0.002u) at the dome junction, a red
dome cap (r 0.5·W, 0.1·H tall, top at 0.689u), a black #151515 slot panel on the front at 0.72·H, and a small red
ledge slab (0.62·W) over the slot. The slot is a flat rounded panel (`G.slab(S.roundRect(...))`, 0.5·W wide,
0.04·H tall) whose front stands only ~0.002u proud of the cylinder — a flush opening like a picture book draws it,
not a tab sticking out — with its back reaching 0.004u inside the curved surface at the panel's corners so no gap
shows at the rounded edges. The red ledge over it stands ~0.003u proud, a thin lip rather than a slab stub.

## Checks (last run, after the final edit)
```
## Object post-box-hi: length 0.216u (x), height 0.689u (y), depth 0.216u (z); 1 mesh (draw calls), 1198 triangles; about 36 px wide at the learner's seat
Colours as the card shows it: #cc3333 87.8%, #333333 6.4%, #990000 3.4%, #000000 2.4%
Colours from the back: #cc3333 90.2%, #333333 6.4%, #990000 3.4%
  PASS length about 0.212u: 0.216u
  PASS height about 0.689u: 0.689u
  PASS depth about 0.212u: 0.216u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1198
  PASS colours that show: 4 colours over 1.5%, the second 6.4%
VERIFY COMPLETE: geometry passed
```
(The task has no options, so only the plain state exists; one verify run covered it.)

History of geometry fixes:
- first build: the ledge was 0.13·W wide and 0.045·u deep, pushing depth to 0.244u — widened to 0.62·W and shallowled
  to 0.034·u, depth 0.216u.
- describe round: a fresh model saw "a black rectangular stub sticking out sideways below the dome" — the slot was a
  sharp-cornered `G.box` standing 0.011u off the curved front. Fixed by drawing it as the real thing: a flat rounded
  black panel, front ~0.002u proud (flush reading), back sunk into the body so the curved edges never gap, and the
  red ledge reduced from 0.005u to 0.003u proud. Re-checked at Show 3 and 8: the card view shows a flat black
  opening; the side shows only a thin red lip at the slot's height, as the real pillar box's slot cover does.

## Views (opened, all five, at Show 3 and Show 8)
- as the card shows it: tall red cylinder, rounded dome top, flat black slot with its thin red ledge near the top
  front, grey base — reads as a post box, the slot no longer a protruding tab.
- three-quarter: same silhouette, slot foreshortened on the front face, no stub past the silhouette.
- side: plain red column; only a thin sliver of the red ledge lip shows at the front edge, as on the real thing.
- back: plain red column with the dome and base, as the brief's shape list has it.
- from above: red dome with the dark ring; (at Show 8 the object outgrows the frame — checked at Show 3).

## What still looks wrong
- The dark red ring is thin (0.024·H) and reads as a faint dark line rather than an obvious ring; it is there but
  subtle at seat scale.
- The slot's black share is 2.4% of the card-view pixels (about 18 px wide at the 36 px seat width); it is flush now
  as the brief asks, so it stays a quiet mark rather than a bold tell.
- The back is completely plain; the real thing has a collection door there, but the brief says build exactly these shapes.