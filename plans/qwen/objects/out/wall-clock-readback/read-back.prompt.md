You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a round wall clock, face toward +z; opts.h (0-12) and opts.m (0-60) set the hands. It goes into the shared object library: many cards will place it beside people at its real
size, so build it at exactly the size below.

**What it must have** (the parts a child recognises it by):
- a round rim (a bold colour)
- a white face with 12 bold tick marks (12, 3, 6, 9 bigger)
- a short thick hour hand and a long minute hand from the centre
- a centre cap

**Tell:** a round face with numbers or ticks and two hands: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.3 x 0.3 x 0.05 m = 0.159u long (x), 0.159u tall (y), 0.027u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 2.5 times bigger (`--show 2.5`); the numbers stay its real size. Options h and m only turn the hands (plain state: 10 past 10, the classic clock picture).

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a clock", "a plate", "a mirror", "a compass", "a steering wheel"
Q2. Does it have two hands pointing from its middle?  Choices: "yes", "no"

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
