# Object 102: phone — done

File: `src/effects/pieces/objects/phone.js` (only file changed, plus this report).

## What it is made of
A smartphone standing up, screen toward +z, resting on y = 0, real 0.07 x 0.15 x 0.01 m = 0.037 x 0.08 x 0.005 u.
Two draw calls, 1262 triangles:

1. **solidProp** (the body): a light metal edge slab (0.037 x 0.08, corners r 0.006, colour `0xb9c2cc`) with a dark
   glass body slab (0.0356 x 0.0786, `0x1b1f26`) 0.0006 u thinner in z on top of it, so the metal shows as a light
   border all round the front, the sides and the back; a small metal side button on each edge; and a camera module on
   the back (a light grey plate top-left with one dark lens in a silver ring and a small pale-yellow flash).
2. **decal** (the screen face, 0.0322 x 0.0706 u, sitting 0.0004 u proud of the glass):
   - **off** (`opts.on` 0): a dark blue-black screen with two light diagonal glass shines and a punch-hole camera dot
     with a light ring at the top.
   - **on** (`opts.on` 1): a bright pale-blue screen, three status marks, two text bars (who is calling), a **big green
     call button** (r 0.0098 u, about half the screen's width) with a white handset in it, a smaller red decline button
     with the same handset, and a home bar; decal glow 0.85 instead of 0.12.

## Last check lines (plain state)
```
## Object phone: length 0.039u (x), height 0.08u (y), depth 0.006u (z); 2 meshes (draw calls), 1262 triangles; about 31 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #003333 62.6%, #333333 14.8%, #cccccc 10%, #666699 7.6%, #336666 2.3%, #666666 1.2%
Colours from the back: #333333 84.4%, #cccccc 9.5%, #666666 3.9%, #999999 0.9%, #669999 0.7%, #000000 0.5%
  PASS has something to see: 2 meshes
  PASS length about 0.037u: 0.039u
  PASS height about 0.08u: 0.08u
  PASS depth about 0.005u: 0.006u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z -0.001u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1262
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 14.8%
```
With `--opts '{"on":1}'`:
```
## Object phone (opts {"on":1}): length 0.039u (x), height 0.08u (y), depth 0.006u (z); 2 meshes (draw calls), 1262 triangles; about 31 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ccccff 29.7%, #ccffff 23%, #333333 12.8%, #cccccc 10.7%, #ffffff 7.3%, #33cc66 7.3%
  PASS draw calls at most 3: 2   PASS triangles at most 8000: 1262
  PASS colours that show: 8 colours over 1.5%, the second 23%   (the green button alone is 7.3%)
```

## Rounds (looked at `.cache/object/phone/views.png` after each)
1. First build: read as a phone in every view (thin dark slab, light edge, camera dot). Numbers failed: the decal's
   pixel-scale helper was a number, not a function (`U is not a function`), so nothing rendered — fixed. Then the
   colour check failed (only two colours, both dark): added the light metal edge slab behind the dark body.
2. On state: the handset glyph read as two round eyes, and the back's two equal white lens circles read as eyes too.
   Moved the camera module to one lens + a small flash on a lighter plate, shrank and thickened the handset's lobes so
   the bar and its knobs merge into one receiver, made the green button bigger (r 0.0098) and moved the red decline
   button below it.
3. Off state: the screen quantised to pure black (62% of the pixels), which would merge with a dark backdrop — tinted
   it `#121a24` so the glass reads as glass; the shine strips still give the second colour.

## What still looks wrong
- At the seat (about 31 px wide) the handset inside the green button is only a few pixels: it reads as "a green
  round button", which is the tell, but the receiver shape itself will not be recognisable.
- The side view is a plain thin light slab: correct for a phone, but it carries no detail a child could name.
- The camera module on the back is small (0.0125 u); from the back it is a light patch, not obviously "two lenses".