You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a small house seen from the front (+z): walls, door, windows, triangular roof. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- walls: a box, cream or pale yellow, 0.55 of the height tall
- a roof: a triangular prism (gable ends at the front and back) sticking out a little past the walls, dark red
- a front door: a brown rectangle with a small gold knob in the middle of the front wall, from the ground to 0.35 of the height
- two square windows (pale blue with a white cross frame) either side of the door, and a small chimney on the roof

**Card view (yaw 0, level):** a door and windows under a triangular roof. That must read from the card view; the identity question also turns it.

**Size:** real 8 x 6.5 x 8 m = 4.24u long (x), 3.445u tall (y), 4.24u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.25 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a house", "a tent", "a castle", "a bus stop"
Q2. Is there a triangular roof over a door and windows?  Choices: "yes", "no"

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
