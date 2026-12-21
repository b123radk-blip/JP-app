# Report: plan 192 — 石鹸 "soap" (card w1382590), round 2

Idea (one sentence): gal2 holds a big pale-yellow bar in front of her and pushes it toward and pulls it away
from the learner, rubbing it with her other hand, until bubbles swell around her hands.

Why a child gets it: a bar that makes bubbles when rubbed *is* soap — the bar is big (12.27% of the kanji's
size, 5.1x real size, tilted so its top and front stripe show), held in front of her, and the payoff is the
bubbles swelling big at 4.4 s.

Round 2 fix: the bar used to wiggle left-right beside her body, so her head turned ~58° to look at it and her
own hair/arm covered her eyes (52-58%, goal `her eyes show` FAIL). The bar now pushes toward and pulls away
from the learner at constant x 0.68, y 0.53, z 0.36-0.45, with both hands following its live middle; the
head turn stays small, the bar never sits over her face, and the `moves` goal is now `toward` (0.09u).

What could still look unnatural: the blockout grips are two-bone reaches to the bar's centre, so the built
scene's `a.grip` calls (0.05u either side of the live middle, r 0.02u) need the usual hand-on-thing check;
the away keys sit 0.01u higher and 33° pitch, a subtle bob the builder should keep smooth; bubbles are a
representative ball in the layout only — the built `many()` pool must stay clear of her face and skin.

Last plan-check Goals line: "Goals the layout can check: 18 of 18 PASS (2 more only once built)" — no
measured faults, no TOO FAR reach, no snaps; plan-lint: 0 errors, 0 warnings.
