# 056-plan-kariru: 借りる "to borrow" — plan done

The idea in one sentence: a boy asks with open hands, a girl holds out her red book, he takes it from her hand, hugs
it to his chest and bows his thanks, then gives it back — the whole word 借りる ("to borrow") played out in 8 s beside
the kanji, looping.

Why a child gets it: the meaning *is* the action — a thing visibly leaves one person's hand, is kept (hugged to the
chest, a bow of thanks), and the loop shows the courtesy complete. No props or symbols to decode: two people, one red
book, and the hand-over (the verb template's goals measure exactly what the eye must catch: palm on the book while it
travels out, both palms on it at the change, it still while it changes hands, it goes from giver to taker).

What could still look unnatural (for the builder):
- The blockout's point-reaches cannot twist a palm onto an edge, so the layout keeps each fist a little clear of the
  book during the bow-heavy beats; the built scene must use `grip` (palm against the surface, fist outside) with the
  live book, and the three `touches` goals (≤ 0.015 u) are the check.
- The pull (3.3–3.7) and the offer-back (5.5–5.9) are 0.4 s carries of 0.19 u with a small bow each; if the carry
  reads as a yank, slow both to 0.5 s and re-key the book (the layout's book keys follow the hand's ease exactly).
- Between the offer-back landing (5.9) and the girl's palm arriving (6.3) nobody holds the book for ~0.4 s; it is
  still, and the hand-over reads as "he puts it back, she takes it", but watch `held.jpg` there.
- The hug bow (k 0.3) brings his head close to the book's back face; plan-check measured no faults, but look at the
  orbit render at t+4.9.

Round 2 (this round): the giver's/taker's palm gaps (0.035–0.077 u), the seven PASSES INTO lines and the hug
TOO FAR reach were fixed by shrinking the book to 0.24 × 0.18 × 0.05, moving the hand-over line to z 0.30, the boy
to x 0.51 (ask points with him), the hug book to (0.66, 0.48, 0.36) with the wrist a 0.10 u bias off the left edge,
softening the bows (pull 0.15, hug 0.3, offer 0.25, thanks 0.15), and re-keying the pull so the book follows the
hand's ease (the hand stays within the lint's held-band the whole way). plan.md rewritten to the final numbers.

Last plan-check: **Goals the layout can check: 16 of 16 PASS** — no measured faults at any moment, no snaps, every
reach OK (arm 0.28 u). plan-lint: 0 errors, 0 warnings.

Files: `plans/qwen/qplans/056-kariru/{plan.md,goals.json,layout.json}`.