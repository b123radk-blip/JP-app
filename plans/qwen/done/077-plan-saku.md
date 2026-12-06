# Report: 077-plan-saku (plan 077, card w1297210 咲く)

**The idea in one sentence:** a chubby chick fidgets beside a pink bud on a short stem, leans in and pecks it — the
bud pops open into a big six-petal flower with a gold centre and a sparkle above, the chick hops back in surprise and
dances, and the petals fold back into the bud so the loop begins again.

**Why a child gets it:** what is on screen *is* the meaning — the peck causes the bloom, so the change reads as a
story (closed bud → open flower) rather than a plant photograph, and the chick's surprise hop and dance mark the
payoff moment. The flower shows 40% of the kanji's size once open, pink and gold against the dawn sky, to the right
of the word with the word 100% in view.

**What could still look unnatural:**
- The chick model has no bones (checked with `kit_try`), so its peck, dance and fidgets are its own clips plus group
  position keys; the builder must keep the hops at 0.02u (a bigger hop is a FLOATS ABOVE fault) and may need
  `poseBlend` over ~0.2 s at the four clip switches if the motion check calls a snap there.
- The loop closes by folding the flower back into the bud at 6.3–6.75 (covered by a second sparkle pop): magical but
  unavoidable — the loop must end where it started, the same trick as 071's light cycling back to red.
- The blockout swaps bud↔flower with hidden windows; the built scene scales them (plan gives the `inOut` windows),
  so the exact pop timing is the builder's to ease.
- The chick at its lean-in (x 0.62) keeps only 0.045u of clear ground between its beak box and the bud's box: a
  deeper `eat` clip on another model would pass into it. The plan says to move the lean out, never shrink the bud.

**Last plan-check:** `Goals the layout can check: 14 of 14 PASS` … `Faults measured over the whole loop: no measured
faults at any moment`; `plan_lint`: 0 errors, 0 warnings. Files: `plans/qwen/qplans/077-saku/{plan.md,goals.json,layout.json}`.