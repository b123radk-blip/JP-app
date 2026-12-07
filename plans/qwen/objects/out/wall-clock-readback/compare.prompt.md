Use no tool and read no file. A builder read a brief and said back what they would build.
Check only whether each MUST-HAVE line is in what they said back (other wording, simpler shapes and different sizes are
fine; a part that is left out, or turned into a different kind of thing, is not).

MUST-HAVE:
M1. a round rim (a bold colour)
M2. a white face with 12 bold tick marks (12, 3, 6, 9 bigger)
M3. a short thick hour hand and a long minute hand from the centre
M4. a centre cap

WHAT THEY WOULD BUILD: A small picture-book wall clock facing +z: a thick red ring around a white face with 12 black tick marks (four longer at 12/3/6/9), a short thick hour hand and long minute hand frozen at 10:10, and a black centre cap, exactly 0.159u x 0.159u x 0.027u.
- rim: bold red (#d92b2b) ring, outer diameter 0.159u, ~0.027u deep, centred at origin, axis along z (draw call 1)
- face: flat white (#ffffff) disc radius ~0.065u just inside the rim, at z=0 facing +z (draw call 2)
- ticks: 12 black (#1a1a1a) boxes near the face edge; 8 small ~0.006x0.012u, 4 big at 12/3/6/9 ~0.009x0.018u, flat on the face at z~0.002u (draw call 3, merged)
- hour hand: short thick black pointer, centre to ~0.032u, ~0.008u wide, z~0.004u, rotated by opts.h (default 10)
- minute hand: longer thinner black pointer, centre to ~0.055u, ~0.005u wide, z~0.006u, rotated by opts.m (default 10)
- centre cap: small black cylinder r~0.006u at the centre, z~0.007u on top of both hands (draw call 3, merged)

End with one line of JSON: {"missing": ["M<n>: <what is left out or changed>", ...]}  (empty list when all are there)
