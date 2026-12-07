You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a leafy tree in summer. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- a trunk: a brown tapering cylinder from the ground to 0.45 of the height, 0.1 of the width across, with two short branches at the top
- the crown: 4-6 overlapping green balls (spheres or lumpy icosahedra) of two greens, forming one big round top from 0.35 to 1.0 of the height, the full width
- a darker green underside so the crown looks round

**Card view (yaw 0, level):** a brown trunk under a big round green top. That must read from the card view; the identity question also turns it.

**Size:** real 5 x 6 x 5 m = 2.65u long (x), 3.18u tall (y), 2.65u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.3 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a tree", "a bush", "a lamp post", "a mushroom"
Q2. Is there a brown trunk under a big green top?  Choices: "yes", "no"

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
