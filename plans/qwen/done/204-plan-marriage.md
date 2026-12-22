# 204-plan-marriage (Round 2)

**Idea in one sentence:** a man and a woman turned toward each other each raise a gold ring, cross and
trade them, clasp their outer hands, and both rings sparkle at once.

**Why a child gets it:** Round 1's single ring offered by a kneeling man read as a *proposal* to two fresh
models ("ring", "engagement", "wedding"). The fix is a ring **exchange**: two rings, raised together,
swapped in the middle, then both up and sparkling with hands clasped — the marriage act, not one person
proposing. `guess_meaning` on the new idea read "marriage" (after "wedding").

**Staging (final layout):** `suitMan` (0.55, 0, 0.05, +55°) and `suitWoman` (1.08, 0, 0.05, −55°), Idle
throughout. First reaches (0.6–3.0) to their own rings; the rings cross in height — hisRing high
(0.80, 0.56, 0.18), herRing low and forward of his torso (0.60, 0.28, 0.28) — hands follow their own ring,
then switch at 3.0 and follow the other ring to 7.4; both settle to chest height at the far ends by 3.8
and lift to y 0.53 by 5.4. Outer hands clasp diagonally (his left (0.80, 0.55, −0.04) from 3.8, her right
(0.88, 0.47, −0.14) from 4.0). Sparkles pop in front of both rings 5.8–7.4; both look at each other from 5.8.

**What could still look unnatural:** both people stay at 83% visible (≥85 needed, checker marks "close
enough") at the worst moments because a raised ring's placeholder box covers part of a torso — the real
torus band covers far less. Man's right hand reaches herRing at 0.31u vs arm 0.27u (checker: "arm is
straight and stops 0.04u short" — an acceptably straight reach for a held ring). The two `BUILD` goals
(what each raised hand holds, the payoff strip) are picture questions, checked only once the scene is built.

**Checks (last run)**
- `plan-lint`: **0 errors, 4 warnings** (all `flies`: the sparkles are hidden until 5.8, answered in
  plan.md's Lint notes).
- `plan-check`: **38 of 38 PASS** (2 more only once built); all six reaches OK; no snaps; no
  passes-through faults. `nudge` was used once (at 34/37) and the remaining staging was fixed by hand
  after it reported no small move clears the crossing faults.

**Files** — `plans/qwen/qplans/204-marriage/{plan.md, goals.json, layout.json, objects.json}`. No scene
code written, as specified. Not pushed.
