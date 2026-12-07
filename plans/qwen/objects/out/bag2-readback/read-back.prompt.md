You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a soft shoulder bag seen from the front (+z): a rounded body with a front flap and one long thin strap. It goes into the shared object library at its real size.

**What it must have** (each part as a shape: build exactly these shapes):
- the body: a soft rounded rectangle (slab with big rounded corners, bulging a little at the front), tan or brown leather colour
- a front flap: a slightly darker rounded panel covering the top half of the front, with one small gold buckle or button in its middle (no other metal parts)
- ONE long thin strap (a flat band about 0.04 of the bag width wide) leaving the top corners and rising in a long arch to twice the bag height above it (a shoulder strap, never a short thick handle)
- a little stitching line along the flap edge in a lighter colour

**Tell:** a soft rounded bag with a flap and a long thin shoulder strap: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.4 x 0.3 x 0.15 m = 0.212u long (x), 0.159u tall (y), 0.08u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2 times bigger (`--show 2`); the numbers stay its real size.

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a bag", "a box", "a toolbox", "a basket", "a pillow"
Q2. Does it have a long thin strap rising high above it?  Choices: "yes", "no"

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
