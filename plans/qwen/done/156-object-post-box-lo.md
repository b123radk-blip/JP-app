# Report: 156-object-post-box-lo

## What the object is made of
One `solidProp` mesh (1 draw call, 438 triangles): a red `#d22a2a` cylinder body 0.9 of the length across from the
ground up to 0.85 of the height; a red dome cap (`G.dome`, 1.0 of the length across) sitting on the body's top and
filling the remaining height; a thin dark red `#8a1818` ring cylinder at the dome/body joint; a dark grey `#3a3a3a`
base disc (0.95 of the length across, 0.05 of the height thick) around the bottom; a black `#151515` slot box
(0.5 of the length wide, 0.04 of the height tall, 0.12 of the length deep) standing a little off the front curved
surface (+z) at 0.72 of the height, with a small red ledge slab over it. Origin at the bottom middle, slot side +z.

## Where I left the plan, and why
Nowhere. No geometry edits were needed after the first build: the outline, the four named parts, the colours and the
size all passed on the first `object-verify` run.

## Checks (last lines)
`node scripts/object-verify.mjs "plans/qwen/queue/156-object-post-box-lo.md"` (plain state; the task declares no option
state, only the tell probe says `"state": "plain"`):

```
## Object post-box-lo: length 0.212u (x), height 0.689u (y), depth 0.217u (z); 1 mesh (draw calls), 438 triangles; about 35 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc3333 90.2%, #333333 5.8%, #000000 2.4%, #990000 1.6%
Colours from the back: #cc3333 92.7%, #333333 5.8%, #990000 1.5%

  PASS has something to see: 1 meshes
  PASS length about 0.212u: 0.212u
  PASS height about 0.689u: 0.689u
  PASS depth about 0.212u: 0.217u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.004u
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 438
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 5.8%

VERIFY COMPLETE: geometry passed
```

## What I see in the render (`.cache/object/post-box-lo/views.png`)
- **as the card shows it:** a tall red cylinder with a rounded dome top and a black slot on its front near the top, on a dark grey base — the card-view feature reads.
- **three-quarter:** the slot turns with the body, the dome and base ring all visible.
- **side:** plain red cylinder and dome; the slot barely visible at the front edge (expected — the slot faces +z).
- **back:** plain red cylinder with the dome and dark base; nothing wrongly showing on the back.
- **from above:** the dome reads as a rounded cap over the slot; the ledge under the slot is visible.

## What still looks wrong
- Nothing measured wrong. Two small notes: the dark red ring shows only 1.6% of the pixels at the card view (a thin
  band by design — the brief asked for it "thin"), and the depth measures 0.217u vs 0.212u (the slot and ledge stand
  ~0.005u off the front surface; well inside the ±25% bound). The slot bar is small in the card view (~2.4% black at
  Show size) but clearly a narrow black slot near the top, which is what the tell probe asks about.