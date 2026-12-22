# Plan 220 round 2 — みんな (w1202150), scene `q-everyone`

Idea: six people of different ages stand in a shallow arc and wave one after
another, left to right, until all six are waving at the learner at once.

Why a child gets it: the crowd *is* the meaning — no single person is the point,
the left-to-right ripple gathers every one of them into the picture, and the
payoff at 5.4 s is unmistakable: six raised hands, one for each person.

Round 2 fix (watcher probe FAIL: "all six are waving at the end" — the model
answered "one"): the first version's wave hands sat low beside the faces
(steering targets far past arm's length clamped to hands-to-faces), so only the
leftmost child read as waving. The hands are now measured points just inside
arm's length, high beside each head and a little toward the learner (kids 0.16u,
teens 0.23u, adults 0.28–0.30u from the shoulder), swinging between two measured
x extremes; `plan.md`'s staging table and code notes carry the exact numbers,
and `wave()` is explicitly not used. The seat picture from the final plan-check
shows all six arms raised beside their heads.

What could still look unnatural: the blockout steps each hand's swing in 0.55 s
segments; the code notes translate that to a smooth 1.1 s sine, which is nicer
than what the eyes goals were measured against. The two rightmost people's eyes
are only checked while their wave is fresh (the `alive` end-of-loop glance
covers them with hair regardless of hand position — nudge confirmed no small
move clears it). The probe itself could not be re-run from here (the local
model server was not answering), so the watcher should ask the two picture
questions again on the new blockout.

Checks: plan-lint 0 errors (one `looks` warning, answered in plan.md's Lint
notes). Last plan-check Goals line:

> Goals the layout can check: 39 of 39 PASS (2 more only once built)

Remaining faults list only visibility at 81–82% (above the 75 goal) from
neighbour overlap. Committed, not pushed.
