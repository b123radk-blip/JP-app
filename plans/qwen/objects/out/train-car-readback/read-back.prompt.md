You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** one commuter train carriage seen from the side, length along x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a long box with rounded roof edges, silver or white, with a coloured stripe (green or orange) along the whole side at window-bottom height
- a row of 10 or more pale-blue windows along the side (P.row), on BOTH sides
- 4 doors: tall darker rectangles with a small window each, evenly spaced, on BOTH sides
- wheels: 2 pairs of small black wheels (bogies) near each end under the body, and a pantograph (a thin diamond frame) on the roof

**Card view (yaw 0, level):** a long box with a row of windows, doors and small wheels underneath. That must read from the card view; the identity question also turns it.

**Size:** real 20 x 3.6 x 2.9 m = 10.6u long (x), 1.908u tall (y), 1.537u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.1 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a train carriage", "a bus", "a house", "a shipping container"
Q2. Is there a long row of windows along its side?  Choices: "yes", "no"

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
