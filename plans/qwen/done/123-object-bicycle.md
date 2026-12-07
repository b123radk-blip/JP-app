# Report: 123-object-bicycle

## What I changed
Only `src/effects/pieces/objects/bicycle.js` (the stub). One merged `solidProp` = 1 draw call, 6620 triangles:
- two wheels at x ±0.27: thin black torus tyre (r 0.159 + 0.0135 = 0.344 across = 0.65 of the height), grey hub
  cylinder, dark axle, 8 light-grey spokes each (thin cylinders at 45°);
- red diamond frame of thin tubes (`G.poly` r 0.011): chain stay, seat stay, seat tube, down tube, top tube, fork
  (head top → front hub), plus the stem up to the bar; grey seat post at the back of the frame;
- black saddle (squashed sphere) on the post top;
- handlebar: red `G.tube` arcing across z with its ends swept back, two black grips (short cylinders along x) at the ends;
- drivetrain: dark chainring disc at the bottom bracket, two dark cranks (near up-forward, far down-back) with a black
  pedal box at each end.
Sizes in u: length 0.885 (target 0.901), height 0.524 (target 0.53), depth 0.264 (target 0.292), all within 25%.

## Where I left the plan, and why
Nowhere. One bug caught before the first verify (torus 3rd arg is `arc`, not x) and one after (bottom at -0.014, the
degenerate arc ring lying at y 0); both fixed in the same file, no other files touched.

## Checks (paste the real last lines of each)
`node scripts/object-verify.mjs "plans/qwen/queue/123-object-bicycle.md"` (no Opts, so only the plain state):

```
## Object bicycle: length 0.885u (x), height 0.524u (y), depth 0.264u (z); 1 mesh (draw calls), 6620 triangles; about 145 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333333 60%, #cc3333 25%, #cccccc 8.8%, #9999cc 5.4%, #ffffff 0.8%
Colours from the back: #333333 56.9%, #cc3333 27.8%, #cccccc 9.3%, #9999cc 5.4%, #ffffff 0.5%
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 6620
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 25%
VERIFY COMPLETE: geometry passed
```

## What I see in the render
- as the card shows it: two big thin black wheels with grey hubs and light spokes, red triangle frame between the hubs,
  black saddle on a grey post over the back wheel, black grips at the front bar, crank and pedals at the bottom middle.
  Reads as a bicycle instantly.
- three-quarter: the diamond frame and the swept handlebar read in depth; the grey seat post shows as the light bar.
- side (end-on): the thin wheel edge-on, bar and saddle on top, pedals sticking out — no surprise shapes.
- back: mirror of the card view, same wheels/frame/saddle; nothing hidden or broken.
- from above: the arcing bar with its two grips and the saddle; the wheels are thin ovals, as expected.

## What still looks wrong
Nothing structural. The frame's 0.8% white pixel share is the grey post/stem catching specular, not a stray part.
The far pedal is partly hidden behind the near crank from the card view — it is still visible in three-quarter and
from above, and a real bicycle looks the same from the side.