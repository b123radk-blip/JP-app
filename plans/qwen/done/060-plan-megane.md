# 060 眼鏡 "glasses; eyeglasses" (card w1577670) — plan report

**The idea in one sentence:** grandpa cannot see the wobbling, blurred kanji, so he takes his spectacles off the little
table beside him, holds them in front of his face, puts them on — and the kanji goes sharp and still; then he takes them
off again and the wobble comes back.

Files: `plans/qwen/qplans/060-megane/plan.md`, `.../goals.json`, `.../layout.json`. Scene `q-glasses`, model `grandpa`
(ADULT · u), the kit's `spectacles(grandpa, { opacity: 0.05 })`, one made `solidProp` table. Loop 8 s, `wear-face`.

**Why a child gets it:** the only thing in the scene that carries the meaning is a pair of glasses going *onto a face*.
There is no ambiguity to resolve — nothing else in the scene suggests wearing, seeing or reading, and the payoff is the
one a child already knows: eyes covered by rings → the world stops blurring. The wobble is the kanji itself, so the
before/after is measured on the thing being learned, not on a prop.

**What could still look unnatural (the user must check in a headset):**

- The hand never touches his eyes: the arm (0.24 u) cannot reach the eyes at 0.63 u. He holds the frame at chest-front
  (0.52, 0.66, 0.21) and `onEyes` eases the rings the last 0.03 up onto his face over 3.2 to 3.6. On a real person the
  hands come up to the temples; here the last few centimetres are done by the kit. If it reads as "the glasses float on",
  the fix is a slower 3.2 to 3.7 or a second hand at the far hinge, not a bigger reach.
- The pick-up and the way down are deliberately brisk (0.25 s each, 2.0 to 2.25 and 6.25 to 6.5) while the carry and the
  putting-on are slow. That is the fault scan's 0.25 s sampling, not taste: a slower pick-up left the bridge and the near
  hinge 0.05 to 0.19 over the table top at t+2.0 (four float lines). If the brisk steps read as a jerk, the honest fix is
  to move the table, not to slow the beat.
- The proxy grip in the blockout aims at the group's box centre, so the hand goal's `within` is 0.04 rather than the
  template's 0.02 and its window starts at 2.4 (the reach eases in over 0.4 from 2.0). The built scene grips the near
  hinge with `grip(..., 0.012, k)`, palm against it — the real number should be about 0.01.
- The glasses show only about 2% of the kanji's size (plan-lint warns "use at least 5"). Real spectacles on an adult face
  are that small; size 1.1 was measured and the rims then cover the eyes (`sees` fell from 63% to 53%). The meaning is
  carried by the motion and the eyes showing through, not by the frame's size.
- The glint (the frame flashing #ffffff twice, 4.5 to 4.65 and 5.0 to 5.15) is a material-colour change with no
  particles over the face. If it reads as a flicker rather than a glint, drop it; nothing depends on it.

**Three fault lines plan-check still lists, explained in the plan ("Faults that are wanted"):** `rims` floats 0.04 and the
far hinge `hingeR` 0.03 over the table top while the glasses stand on their rings (that is how spectacles rest), and
`lensL` measures "sunk into `lensL`" because the kit names both a lens ring and its pane disc `lensL`. All three are the
kit's own frame geometry, identical in the built scene.

**Round 2 (this run):** the watcher found 6 faults — every `rims` / `hingeR` / `lensL` line. Fixed by moving the table
(x 0.26, z 0.21, top 0.22 × 0.035 × 0.13 so the proxy fist stays in front of it), a brisk 0.25 s pick-up at 2.0, a two-step
way down (6.25 clear and high, 6.5 on the top) with the grip reach running 5.4 to 6.6 through the landing, and re-timing
the reaches so every one reports OK against the arm. plan-lint: 0 errors, 1 warning (`big` min 2, kept on purpose and
justified in the plan).

**Last plan-check Goals line:** `Goals the layout can check: 14 of 14 PASS` — no TOO FAR reach, no snaps, `moves
smoothly` (the loop ends where it starts), `nothing slides by itself`, `the body works with the hands`, `tools go and come
back` all pass, and the only remaining fault lines are the three kit-geometry ones above.