# Plan task 151 done: 疲れる "to get tired; to tire" (w1483740), scene `q-tired`

**The idea in one sentence.** A man stops beside the word, folds forward over his hips and pants, sags
until his head hangs, and five blue sweat drops flick off his head and fall away before he straightens
up and stands spent.

**Why a child gets it.** Nothing has to be decoded: the picture *is* a body running out — bent double,
head hanging, arms dead at the sides, sweat leaving the head. The word plays to the man's right at
x 0.72 u (0.72 u right of the kanji's own right edge), turned −60° toward the word, so his slouch
reads across the picture and no stroke is covered.

**What could still look unnatural (for the builder and the reviewer).**

- The slump is small in absolute terms: at full sag his head is only 0.13 u out in front of his hips
  and 0.05 u lower. Face-on to the learner this reads as "standing" (measured and seen: the seat
  picture at t+4.6 looked upright). The −60° turn is what makes it read; if the builder turns him
  face-on instead, the goals will still pass and the card will not read — keep the turn.
- No hand touches anything, on purpose: `kit-try` measured the kit's arm at 0.28 u and his own knees
  at 0.38 u from the shoulder, so a hand-on-knee or hand-on-forehead pose is out of reach and would
  ship broken. If the builder adds one anyway, it will fail the plan's reach note.
- The drops are five small blue spheres (0.03 u, stretched 1.5x vertically) born 3.55-4.03 s and gone
  by 5.2 s. They fall in the gap between the word and the man (they land near x 0.44-0.60), never on a
  stroke; white or bigger would read as sparks or as part of the word.
- The last 0.4 s before each pose window is a transition (`plan_check`'s bows ease out inside their
  windows at 2.6 and 5.6), which is why the goal windows stop at 2.15 s and 5.2 s.

**The last plan-check Goals line.**

`## Goals the layout can check: 16 of 16 PASS (3 more only once built)` — the three BUILDs are the
`sweat` drops and the two picture questions, which only exist once the scene is built. No snaps, the
loop ends where it starts, and `no measured faults at any moment`.

Files: `plans/qwen/qplans/151-tsukareru/{plan.md,goals.json,layout.json,objects.json}`
(`objects.json` is `[]`: the only actor is the model `guy2` and no prop carries the meaning).
`plan_lint`: 0 errors, 1 warning (no `looks` goal — answered in the plan's Lint notes).