You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a T-shirt laid flat and standing upright, front (+z). It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a flat T shape (S.poly outline): a rectangle with two short sleeves sticking out at the top corners, angled down
- a round neck opening: a dark curved notch at the top middle
- one bold colour (blue or green) with a white stripe across the chest
- darker cuffs at the sleeve ends and at the bottom hem

**Card view (yaw 0, level):** a flat T shape with sleeves and a round neck. That must read from the card view; the identity question also turns it.

**Size:** real 0.5 x 0.7 x 0.05 m = 0.265u long (x), 0.371u tall (y), 0.027u deep (z), within 25%. At most 3 draw calls.

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a shirt", "a dress", "a flag", "a towel"
Q2. Does it have two short sleeves at the top?  Choices: "yes", "no"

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
