# Report: 130-plan-migaku (w1523940 磨く, scene `q-polish3`)

Done, committed as `Qwen plans 磨く (task 130)` (d45625be). Not pushed.

## What was planned

`plans/qwen/qplans/130-migaku/` — plan.md, goals.json (20 goals), layout.json, objects.json (one new object:
`polish-cloth`, soft yellow 0.07 x 0.03 x 0.07, with `scaleWhy`).

Three ideas were written and scored (the woman rubbing a shoe with a cloth = 12; a no-person sunbeam shoe = 11;
the shoe-shine stand = 10). **Pick: idea 1** — the woman (`gal2`, ADULT) holds the library `shoe3` (0.9 scale) under
its sole in her left hand and rubs its front-top edge with the cloth in her right hand, three strokes (1.2-3.9 s),
then the shoe shines: a white shine streak pops (4.35) and gold `stars` sparkles pop (4.45-4.6), she tips the shoe
35° toward the learner (5.1-5.9) and looks at it; everything is back at its t=0 pose by 7.0 (loop 7 s).

## Check results

- `plan_lint`: **0 errors, 0 warnings**.
- `plan_check` (w1523940 + layout + goals): **20 of 20 checkable goals PASS** (the 2 probe goals only run once
  built), **no TOO FAR reach** (left hand 0.2u / arm 0.28u; right hand to the cross 0.28u), **no snaps**, and
  **no faults over the whole loop**.

## Notes for the builder (130b-migaku-build)

- `src/effects/vignettes/q-polish3.js` is still a stub; the catalog line in `src/effects/vcat-qw.js` needs
  `['gal2', 'shoe3']` as models. Library objects rest on their origin: shoe keys' y is the **bottom face**
  (0.44), the cross drapes the front-top edge (y 0.55, z 0.245 against the shoe's front face at 0.215).
- Both contact goals are skin-to-surface by design: the left fist's crown sits 0.01 u under the sole, the right
  palm against the cross. Keep the right forearm **in front of** the shoe (that is why the cross rides the front
  edge, not the top): rubbing from behind makes the elbow graze the heel — that exact `PASSES INTO mesh shoe` fault
  was measured and fixed this way (fist y 0.415 -> 0.385 plus the front-edge cross took `clear: gal2` from FAIL to
  PASS after four rounds of tuning).
- The left hand's reaches are chained [0, 4.4], [4.4, 6], [6, 7] so the shoe is held from the first frame to the
  last; the right hand's reach window [0.8, 6.5] stays inside the loop, so nothing snaps at the seam.
- The sparkle stars carry `userData.flies = true` and pop above the shoe (y 0.70-0.72), never inside the cloth.
- The probe goal `t` fields are strips (`[2, 2]`, `[2.2, 4.6, 5.4]`): scalar `t` crashes `inspect.mjs`.

## What still fails and why

Nothing. No goal needed to be given up; the one FAIL (`clear: gal2`) passed after the fixes above. The two
picture questions are BUILD-only until the scene exists, per the plan's own note.