Use no tool and read no file. A builder read a brief and said back what they would build.
Check only whether each MUST-HAVE line is in what they said back (other wording, simpler shapes and different sizes are
fine; a part that is left out, or turned into a different kind of thing, is not).

MUST-HAVE:
M1. the body: a tall box with rounded vertical edges, white or pale mint
M2. a thin dark gap line across the front at 0.65 of the height, splitting it into a short top door and a tall bottom door
M3. two long vertical handles (dark grey bars 0.03 of the width wide) near the right edge: one on each door
M4. a dark grey plinth strip at the bottom, 0.04 of the height

WHAT THEY WOULD BUILD: A tall white fridge on a dark grey kick strip, front to camera: a thin dark gap line across the front at 65% of the height giving a short top door and tall bottom door, each with a long dark grey bar handle stood off the front near the right edge.
- body: rounded-edge box, white/pale mint, 0.318 x 0.865 x 0.345u, sitting on the plinth (y 0.036-0.901)
- plinth: dark grey box 0.30 x 0.036 x 0.33u flush at the bottom, y 0-0.036, slightly inset
- door gap: near-black slab on the front face ~0.30 x 0.012 x 0.008u proud at z +0.1725, centred y 0.586
- top handle: dark grey bar 0.0095 x 0.24 x 0.012u standing ~0.015u off the front, ~0.045u in from the right edge, spanning most of the short top door
- bottom handle: dark grey bar 0.0095 x 0.42 x 0.012u, same offsets, spanning most of the tall bottom door below the gap
- draw calls: body 1 + merged dark mesh (plinth, gap, both handles) 1 = 2 of 3

End with one line of JSON: {"missing": ["M<n>: <what is left out or changed>", ...]}  (empty list when all are there)
