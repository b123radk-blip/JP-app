You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a soft shoulder bag seen from the front (+z): a rounded body with a front flap and one long thin strap. It goes into the shared object library at its real size.

**What it must have** (each part as a shape: build exactly these numbers, in u):
- the body: a soft rounded slab (S.roundRect, corner radius 0.02u), 0.21u wide, 0.085u tall (y 0 to 0.085), 0.08u deep, tan leather colour, front bulging 0.006u
- a front flap: a darker rounded panel over the top half of the front (y 0.045 to 0.085), one small gold button 0.008u across in its middle; no other metal parts
- the strap: ONE flat band 0.0085u wide and 0.003u thick, attached at the two TOP corners of the body (x -0.1 and +0.1, y 0.085), rising in one smooth arch (G.tube or a bent slab) to its highest point y 0.155u in the middle; clear empty space between the body top and the strap (0.07u at the middle). Never a short thick handle, never attached at the back
- a stitching line along the flap edge in a lighter colour (a thin tube)

**Tell:** a soft rounded bag with a flap and a long thin shoulder strap: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.4 x 0.3 x 0.15 m = 0.212u long (x), 0.159u tall (y), 0.08u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2 times bigger (`--show 2`); the numbers stay its real size.

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a shoulder bag", "a hard suitcase", "a toolbox", "a lidded basket"
Q2. Does a thin band arch from one top corner to the other, with empty space between it and the bag?  Choices: "yes", "no"

Say back:
1. In one sentence, the picture in your head.
2. Every part you would build: its shape, colour, rough size and where it sits.
3. For each question above, the choice (copied exactly) that the finished object should get, and why.
4. "unclear": ONLY places where two careful builders could read the words differently AND build visibly different
   objects (e.g. "two hands" on a clock: clock pointers or human hands with fingers?; "a strap": a short handle or a long
   shoulder strap?), or where two lines of the brief contradict each other, or a question the brief gives no way to
   pass. For each: the words, the two readings. Wording you merely find awkward is NOT unclear. When all is clear, [].
End with one line of JSON:
{"picture": "...", "parts": ["<part: shape, colour, size, where>", ...], "answers": ["<choice for Q1>", "<choice for Q2>"], "unclear": [{"words": "...", "readings": ["...", "..."]}]}
