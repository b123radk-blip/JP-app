# Done: 202-plan-difficult (Round 2)

Idea (one sentence): a cat leans into a huge grey boulder sitting on the ground three times — a lean,
a stand on its hind legs, and a hardest lean — and the boulder never moves.

Why a child gets it: the lock is out. The first version (a cat at a padlocked iron gate) was read as
"locked" / "lock" / "gate"; the padlock said the story by itself. Now nothing on screen says locked:
a boulder bigger than the kanji (115.36% as big) sits on the ground from the first second, the cat
keeps pressing into it, it stays exactly put (`still`, 0u drift), and the loop ends with the cat
still pressed into it in a strain tremble — effort, then no movement, last and biggest.

Round 2 fixes, all four watcher faults gone in the layout itself (no explanations left standing):
the floating padlock and the gate are deleted; the cat's y is 0 except for a small pitch-dip
compensation (0.01 at +9–12°, 0.05 at −18°) measured so its lowest foot sits on y = 0 — no SUNK,
no FLOATS; the pitches are cut to +10° / −18° and the cat stops at x 0.39, well short of the
boulder's left face (x 0.78) — no PASSES INTO, and the leans no longer read as a pounce or a sniff
(the rough scene now reads "heavy / push / rock", and the idea text GUESSED "hard" first).

plan_check: 15 of 15 PASS (2 more only once built: the two picture probes); boulder `still` at 0u
drift over the whole loop, cat `turns` 10° / 18° / 10° on the lean, stand and hardest lean, no
snaps, **no measured faults at any moment**; plan-lint: 0 errors, 0 warnings.

What could still look unnatural: the cat is a static model, so the leans and stand are whole-body
pitches about the hips (the layout pitches about the bottom centre, with the y compensation above);
the stand's front may look stiff with no paw bones. The boulder is a new object task, not yet made —
the layout uses its box placeholder.

Last plan-check Goals line: 15 of 15 PASS (2 more only once built: the two picture probes).
