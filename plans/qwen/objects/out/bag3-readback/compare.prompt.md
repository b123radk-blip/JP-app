Use no tool and read no file. A builder read a brief and said back what they would build.
Check only whether each MUST-HAVE line is in what they said back (other wording, simpler shapes and different sizes are
fine; a part that is left out, or turned into a different kind of thing, is not).

MUST-HAVE:
M1. the body: a soft rounded slab (S.roundRect, corner radius 0.02u), 0.21u wide, 0.085u tall (y 0 to 0.085), 0.08u deep, tan leather colour, front bulging 0.006u
M2. a front flap: a darker rounded panel over the top half of the front (y 0.045 to 0.085), one small gold button 0.008u across in its middle; no other metal parts
M3. the strap: ONE flat band 0.0085u wide and 0.003u thick, attached at the two TOP corners of the body (x -0.1 and +0.1, y 0.085), rising in one smooth arch (G.tube or a bent slab) to its highest point y 0.155u in the middle; clear empty space between the body top and the strap (0.07u at the middle). Never a short thick handle, never attached at the back
M4. a stitching line along the flap edge in a lighter colour (a thin tube)

WHAT THEY WOULD BUILD: A tan soft shoulder bag seen from the front: rounded slab body with a slightly bulged front, darker flap over its top half with a single gold button and a pale stitch line, and one long thin strap arching from the two top corners to a peak 0.07u above the body, leaving open space under the arch.
- body: rounded slab (S.roundRect r=0.02u), tan leather, 0.21u x 0.085u x 0.08u, on y=0, front bulging 0.006u
- front flap: darker rounded panel, thin, covering front from y 0.045 to 0.085 at the front face
- button: one gold disc/cylinder 0.008u across at the flap's centre
- strap: one flat band 0.0085u wide x 0.003u thick, G.tube arch from (x -0.1, y 0.085) to (x +0.1, y 0.085) peaking at y 0.155
- stitching: thin light-cream tube along the flap edge

End with one line of JSON: {"missing": ["M<n>: <what is left out or changed>", ...]}  (empty list when all are there)
