You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a small family car seen from the side, front toward +x. It goes into the shared object library: cards place it beside people at its real size, so
build it at exactly the size below.

**What it must have** (each part as a shape: build exactly these shapes; fractions are of the whole object's size):
- the body: a rounded slab outline (S.poly / S.roundRect): low long lower body, a shorter cabin on top set a little back, one bright colour (red or blue)
- windows: two pale-blue side windows in the cabin with a body-coloured pillar between them, on BOTH sides (P.mirror)
- two big black wheels with grey hubs (P.wheel), 0.42 of the height across, one under the front, one under the back, half hidden by the body
- a yellow headlight at the front end and a red light at the back end; a grey bumper strip at each end

**Card view (yaw 0, level):** a low body with a window cabin on top and two big wheels. That must read from the card view; the identity question also turns it.

**Size:** real 4.2 x 1.5 x 1.8 m = 2.226u long (x), 0.795u tall (y), 0.954u deep (z), within 25%. At most 3 draw calls, 8000 triangles. It is big, so the pictures and questions draw it 0.45 times its size (about 1u long); the numbers stay its real size, and scenes stage it (show the part that matters, cut off at the edge).

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a car", "a bus", "a boat", "a bed"
Q2. Does it have two round wheels below its windows?  Choices: "yes", "no"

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
