You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a tall fridge seen from the front (+z): two doors, top one shorter. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a tall box with rounded vertical edges, white or pale mint
- a thin dark gap line across the front at 0.65 of the height, splitting it into a short top door and a tall bottom door
- two long vertical handles (dark grey bars 0.03 of the width wide) near the right edge: one on each door
- a dark grey plinth strip at the bottom, 0.04 of the height

**Card view (yaw 0, level):** a tall white box split into two doors, each with a long handle. That must read from the card view; the identity question also turns it.

**Size:** real 0.6 x 1.7 x 0.65 m = 0.318u long (x), 0.901u tall (y), 0.345u deep (z), within 25%. At most 3 draw calls.

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a fridge", "a wardrobe", "a washing machine", "a door"
Q2. Is its front split into two doors, one above the other?  Choices: "yes", "no"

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
