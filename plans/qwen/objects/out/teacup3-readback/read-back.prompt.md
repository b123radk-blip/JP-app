You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
**What it is:** a Japanese teacup (yunomi): a tall cup with no handle, a little wider at the top, seen from the side; opts.steam 1 adds three wavy steam wisps above it. It goes into the shared object library at its real size.

**What it must have** (each part as a shape: build exactly these shapes):
- the cup: a lathe, straight-ish sides widening slightly to the rim, walls about 0.08 of its width thick, open at the top (a real hollow, not a lid)
- tea: a FLAT pale-green disc INSIDE the cup, 0.15 of the cup height BELOW the rim (never level with or above the rim, never domed)
- two-tone glaze: the top third a pale cream band, the lower two thirds a deep blue or green
- a small foot ring at the bottom, narrower than the cup

**Card view (yaw 0, level):** the tall handleless vessel with a narrower foot and a contrasting pale upper band. **From above:** a flat green liquid surface visible through the opening, its centre 0.15 vessel heights below the rim. **Steam (opts):** 2-3 thin pale curved strands rising above the opening while the vessel keeps exactly its shape and size.

**Tell:** a tall handle-less cup with pale green tea showing at the top: it must read from every side (exaggerate colours and outlines like a picture book, never the size).

**Size:** real 0.08 x 0.09 x 0.08 m = 0.042u long (x), 0.048u tall (y), 0.042u deep (z), within 25%. At most 3 draw calls. It is small, so the pictures and questions draw it 8.5 times bigger (`--show 8.5`); the numbers stay its real size. Options: {"steam":1} (check that state too: `--opts '{"steam":1}'`).

When it is built, someone who sees only a picture of it will be asked:
Q1. What is this object?  Choices: "a cup", "a vase", "a candle", "a flower pot"
Q2. Does a pale band run around the top of the vessel?  Choices: "yes", "no"
Q3. Is a green surface visible within the circular opening?  Choices: "yes", "no"
Q4. Do thin pale strands rise above the opening?  Choices: "yes", "no"
Q5. Do thin pale strands rise above the opening?  Choices: "yes", "no"

Say back:
1. In one sentence, the picture in your head.
2. Every part you would build: its shape, colour, rough size and where it sits.
3. For each question above, the choice (copied exactly) that the finished object should get, and why.
4. "unclear": ONLY places where two careful builders could read the words differently AND build visibly different
   objects (e.g. "two hands" on a clock: clock pointers or human hands with fingers?; "a strap": a short handle or a long
   shoulder strap?), or where two lines of the brief contradict each other, or a question the brief gives no way to
   pass. For each: the words, the two readings. Wording you merely find awkward is NOT unclear. When all is clear, [].
End with one line of JSON:
{"picture": "...", "parts": ["<part: shape, colour, size, where>", ...], "answers": ["<choice for Q1>", "<choice for Q2>", "<choice for Q3>", "<choice for Q4>", "<choice for Q5>"], "unclear": [{"words": "...", "readings": ["...", "..."]}]}
