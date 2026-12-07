Use no tool and read no file. A builder read a brief and said back what they would build.
Check only whether each MUST-HAVE line is in what they said back (other wording, simpler shapes and different sizes are
fine; a part that is left out, or turned into a different kind of thing, is not).

MUST-HAVE:
M1. a soft rectangular body (leather or canvas colour)
M2. a front flap with a buckle
M3. a long strap rising in an arch above it
M4. stitching or a pocket in another shade

WHAT THEY WOULD BUILD: A picture-book tan leather shoulder bag facing the viewer: soft rounded-rectangle body, darker flap folded over the top front with a small gold buckle, dark brown strap arcing high above, cream stitching around the flap edge.
- body: soft-edged box, leather tan #b5773a, 0.212 x 0.13 x 0.08 u, resting on the ground centred at x=0 z=0
- flap: thin slab darker leather #8a5426, 0.21 x 0.075 x 0.086 u, draping over the body's top edge and down its front face
- buckle: small gold #e0a832 rectangular frame 0.035 x 0.03 u with a short strap tongue, centred on the flap's front lower edge
- strap: dark brown #5f3a1c curved tube radius ~0.008 u, arching from the body's upper edges to a peak ~0.15 u above the body in the x-y plane (total height ~0.30 u)
- stitching: line of small cream #f0e2c0 dashes around the flap's free edge, the other shade
- budget: merged into at most 3 draw calls, e.g. body, flap+strap+buckle, stitching

End with one line of JSON: {"missing": ["M<n>: <what is left out or changed>", ...]}  (empty list when all are there)
