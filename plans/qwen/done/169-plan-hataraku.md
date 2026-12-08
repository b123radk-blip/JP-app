# 169 — 働く "to work; to labor" (w1451150), plan round 2

**The idea in one sentence:** a workman at a bench right of the word nails a wooden crate's lid shut — three hammer
blows, each driving one nail flush with a puff of wood dust, the crate nailed down and never jumping — then stops, sets
the hammer down on the bench, stands up straight and wipes his brow facing forward, and seats the nails with light taps.

**Why a child gets it:** nailing a box shut with a hammer is labour made visible — the tool comes down, the nail goes in,
the dust flies — and the story's turn (putting the tool down, standing up, wiping sweat, face up) is the break after
work, which is what says *working* and not just *swinging a tool*. The crate is the big bright thing (25% of the kanji's
size, 91% unhidden) and the word stays readable (100%).

**Round 2 fixes (watcher + idea judge):**
- the judge found the old crate-jump cartoonish: the crate now never moves (`still` goal); the result of a blow is the
  nail head sinking flush (0.006 u, `moves: "nail1"`) plus the dust puff. Idea 3 was judged higher but kept unpicked for
  the judge's own reason ("nothing reacts while he carries") and because a growing stack cannot reset inside an 8 s loop;
  the improvement of idea 1 is stated in `## Ideas`.
- the picture question "what changes from picture 1 to picture 3" failed on the old blockout (both pictures bent over the
  crate). The break is now unmistakable: the hammer is **set down head-down on the bench**, he stands **upright**, face
  **up and forward** (no `look` at the crate during the break), left hand on his brow 3.3–4.6; the probe strip is
  `t: [0.5, 1.32, 4.0]`.
- the kit hammer at full size is 0.62 u long — its head hovered over the worker's head and the blow never touched the
  lid (seen in the old probe pictures). The plan now scales it 0.3 (`hammer(0.3 * u)`, a real 0.19 u claw hammer) and the
  blow's pitch 175 lands the head on the lid over the nails.

**What could still look unnatural:** the nails sink only 0.006 u (real nails are tiny at this scale — the dust puff is
the readable result); the blockout's hand-reach proxy and the built scene's `grip` differ while the hammer is set down
(the builder's grip follows the hammer's live position every frame, the reach windows only drive the blockout's arm);
the brow wipe is a held hand at the forehead, not a sweeping arm.

**Last plan-check:** plan-lint 0 errors, 0 warnings; `Goals the layout can check: 22 of 22 PASS (2 more only once
built)`, every reach OK (0.25 u against the 0.27 u arm), no snap, **no measured faults at any moment**.

Two commits' worth of files in `plans/qwen/qplans/169-hataraku/` (plan.md, goals.json, layout.json, objects.json). No
scene code, nothing pushed. What the user must check in a headset after the build: the hammer palm against the handle,
the left palm on the lid, and whether the blow-and-break reading survives at seat distance.