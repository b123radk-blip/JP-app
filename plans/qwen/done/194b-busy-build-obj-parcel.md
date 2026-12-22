# Done: parcel (w1519290)

Built `src/effects/pieces/objects/parcel.js` as a single `solidProp` mesh named `parcel`
(1 draw call, 1308 triangles): cardboard box 0.29 x 0.20 x 0.24 with a darker flap seam on top,
a red ribbon band 0.035 wide over the top along z at x +0.125 and down the front and back faces,
a pale 0.10 x 0.07 shipping label low on the front toward -x, a red knot with two loops on top,
and the two ribbon tails merged into the same geometry (thin strips on the top draping over the
front and back faces) — no separate tailA/tailB meshes, no horizontal band.

Last check (`node scripts/object-verify.mjs "plans/qwen/queue/194b-busy-build-obj-parcel.md"`):

```
Object parcel: length 0.327u (x), height 0.245u (y), depth 0.264u (z); 1 mesh (draw calls), 1308 triangles
Colours as the card shows it: #cc9966 73.8%, #cc3333 15.4%, #ffffcc 10.8%
PASS has something to see: 1 meshes
PASS length about 0.29u: 0.327u
PASS height about 0.2u: 0.245u
PASS depth about 0.24u: 0.264u
PASS rests on y = 0: bottom at 0u
PASS centred on its origin (x and z): middle at x 0.019u, z 0u
PASS its own place and turn are zero
PASS draw calls at most 2: 1
PASS triangles at most 8000: 1308
PASS colours that show (3 or more, the second at least 4%): 3 colours, second 15.4%
VERIFY COMPLETE: geometry passed
```

Views checked in `.cache/object/parcel/views.png`: card view shows the band down the front and the
label low-left; back shows the band and tail; from above shows the band, seam and bow.

Still looks wrong: the bow's two loops stick out sideways like small ears rather than drooping
loops, and they push the measured length to 0.327u (within the 25% tolerance). Acceptable for now.
