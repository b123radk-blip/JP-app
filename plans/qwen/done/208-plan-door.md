# Plan 208: 戸 "door" (card w1266970) — round 2

Idea in one sentence: a big wooden panel in a grey wall swings open by itself when a gust of wind sweeps past,
showing warm light, while a cat stays outside watching it — then the panel swings shut again as the last action.

Why a child gets it: the panel is the biggest thing in the scene, it moves on its own (open 2.0–2.8 s, shut
6.0–7.0 s), and the warm light only appears through it. Round 2 removed everything that read as "enter":
the cat never crosses the wall plane (z = 0.18 for the whole loop, steps only 1.18 → 1.02 and back), and the
rain and the curtained window are cut. A fresh model (guess_meaning) now guesses "door" first for the picked
idea.

What could still look unnatural: the cat is a static model, so pawing, flinching and watching are whole-body
roll/bob stand-ins with no paw or head bones; the gust streaks are plain bars, so the "wind" reads only from
their sweep; and the leaf is a plain hinged box (no frame, no panels) — the swing, size and gold knob carry it.

Fixes from round 1, in the layout itself: the knob keys now follow the hinge rotation with its 0.09u face
offset (the old keys dropped the offset mid-swing, putting the knob inside the leaf: `SUNK INTO door`), and
the window is cut (its wall-mounted bottom reported `FLOATS ABOVE the ground line`).

Last plan-check: `Goals the layout can check: 20 of 20 PASS (2 more only once built)` — no snaps, no TOO FAR
reaches, `Faults measured over the whole loop: no measured faults at any moment`. plan-lint: 0 errors,
0 warnings.

Files: `plans/qwen/qplans/208-door/plan.md`, `goals.json`, `layout.json`, `objects.json` (empty: the hinged
leaf is kit shapes, as in plan 138; the library door cannot swing).
