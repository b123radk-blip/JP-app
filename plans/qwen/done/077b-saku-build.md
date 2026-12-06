# Report: 077b-saku-build

## What I changed

- `src/effects/vignettes/q-bloom2.js`: replaced the stub with the `q-bloom2` scene exactly as the plan says — a beat
  comment header, `actor('chick', 0.42 * u)` turned −90° every frame (no `alive`, no gestures: the model has no bones),
  the merged `stem` (stalk + two leaves, both on the −x side), the `bud` sphere, the merged `flower` (six pink petals +
  gold centre), and the kit `burst` sparkle, all named; the loop-8 timing (idle/fidget hops 0.6 and 1.15, the `eat`
  lean-in 1.9–2.55, the bud-out/flower-in scales 2.55–2.75 / 2.8–3.4 hidden by the first sparkle 2.55–3.3, the surprise
  hop 2.95–3.15, the step back to x 0.76, `dance` 3.4–5.7, home 5.7–6.0, the flower folding out 6.3–6.5 and the bud back
  in 6.5–6.75 hidden by the second sparkle 6.45–7.05, the last fidgets 6.8 and 7.2, idle to 8). Clips switch in one
  frame (`a.pose(clip, t)`); the motion check found no snaps at any switch, so no `poseBlend` was needed.
- `src/effects/vcat-qw.js` (line 36): the real catalog line `VM(9, '咲く (chick): a chubby chick fidgets beside a pink
  bud on its stem, leans in and pecks it — the bud pops open into a big flower, six pink petals round a gold centre,
  with a sparkle above; the chick hops back in surprise and dances; the petals fold back into the bud and the loop
  begins again', ['chick'])`.

Two deviations from the plan's literal numbers, both inside the code the plan gave me, each found by a check:

1. **The flower's growth position.** The plan's flower sits at a fixed centre y 0.385 while it scales 0 → 1, so during
   2.8–3.4 its lowest petal hangs above the stalk: `check_goals` found `FLOATS ABOVE mesh stem (gap 0.14u)` at t+3. The
   whole-loop scan caught it at t+3 only because it samples every 0.5 s (the blockout's hidden windows hid the growth
   phase). Fix: the flower's y is now `0.385 - 0.173 * (1 - kFlower)` — its lowest petal point (0.173u below its
   centre: petal at y −0.108, radius 0.065) stays at 0.212, the plan's own "bottom petal touches the stem's top"
   number, while it opens and closes. At k = 1 it is exactly at the plan's (0.30, 0.385, 0.10).
2. **The peck lean: x 0.62 → 0.64** (the plan's `0.08` in `x = 0.70 - 0.08 * inOut(...)` became `0.06`). The plan
   predicted this: "If `clear: chick` complains at the peck, measure ... and move the lean point out (x 0.62 → 0.64) —
   never shrink the bud." `inspect` measured 4 skin points of the chick inside the bud at t+2.3 (its `eat` clip reaches
   further forward than the plan's box estimate; `check_goals` samples every 0.5 s and missed t+2.3, so it kept saying
   PASS there). The bud was not touched; the lean goal still passes with 0.06u of leftward move (needs ≥ 0.05).
3. **The catalog dc is 9, not `pdc('chick') + 4` = 4.** `pdc()` reads `PERSON_DC`, which has no `chick` (it lists only
   the Quaternius people), so `pdc('chick')` is 0 and the plan's own success criterion ("says 0 cost mismatches")
   failed: built 13 vs declared 8. The chick model costs 5 dc (docs/MODELS.md), and every other scene's line includes
   its models' dc via `pdc(...)` (e.g. `q-pond`'s 12 includes fishOrange 3 + duck 1). So the line is the chick (5) +
   the stem, bud, flower and sparkle (1 each) = 9, with a comment saying so.

Everything else is the plan's numbers unchanged: positions, sizes, colours, the `inOut` / `bump` / `between` formulas
(the sparkle's `between(v, a, dur)` in the plan's sketch is `between(v0, a, b)` in code — b is the end time, so I wrote
the ends: 2.55→2.8, 3.05→3.3, 6.45→6.7, 6.8→7.05, exactly the plan's sparkle windows), the `visible` flags at scale
< 0.01.

## Where I left the plan, and why (or "Nowhere")

Nowhere — every beat, position, colour and check in the plan is built, with the three fixes above (each one a number
the plan itself allowed or its own success criterion demanded).

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-bloom2.js` and `node --check src/effects/vcat-qw.js`: print nothing (OK).
- `npm test`:
  ```
  ℹ tests 80
  ℹ pass 79
  ℹ fail 0
  content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
    0 pair(s) at or above 0.72
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-bloom2$"`: `728 recipes, 0 cost mismatches`.
- `check_goals` (w1297210, the plan's goals, loop 8) — rounds:
  - Round 1 (plan's numbers as written): 13 of 15 checks, 6 of 7 goals — FAIL sparkle (the plan's `between(v, 3.05, 0.25)`
    with b as a duration gave 0, hidden sparkle) and a FLOATS ABOVE fault at t+3; code check FAIL (no prop named 'chick').
  - Round 2 (between ends fixed, flower grows out of the stalk, `a.group.name = 'chick'`): **14 of 14 PASS**.
  - Round 3 (lean 0.08 → 0.06 after inspect's t+2.3): same, 14 of 14 PASS. Final:
  ```
  ## All checks: 14 of 14 PASS (with motion, seat and code checks)
  ## Goals: 7 of 7 PASS
    PASS the flower shows big once it is open (t+3.1 to t+6.2): 6 moments, e.g. t+3.5: shows 40% as big as the kanji (needs ≥ 15)
    PASS the pink bud shows before the peck (t+0.2 to t+1.8): 4 moments, e.g. t+0.5: shows 8% as big as the kanji (needs ≥ 5)
    PASS the bud comes back before the loop ends (t+6.7 to t+7.8): 2 moments, e.g. t+7: shows 8% as big as the kanji (needs ≥ 5)
    PASS the sparkle pops when the flower opens (t+2.7 to t+3.2): 1 moments, e.g. t+3: shows 7% as big as the kanji (needs ≥ 5)
    PASS the learner sees the chick: 17 moments, e.g. t+0: 100% visible (needs ≥ 85)
    PASS the word is in view: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
    PASS nothing passes into the chick: 17 moments, e.g. t+0: nothing passes into it
  ## Motion goals: 7 of 7 PASS
  ## Code check: 0 errors, 0 warnings
  ```
  (inspect measures 19 moments: all 7 PASS there too, "nothing passes into the chick: 19 moments".)
- `motion` (loop 8): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`. Beat timeline
  against the plan's table, line by line: fidgets t+0.6–0.9 and t+1.17–1.43 (plan: bumps at 0.6, 1.15) ✓; lean-in
  t+1.93–2.13 left 0.06 (plan: 1.9–2.15; 0.06 after the lean fix, plan's 0.08 → 0.62 became 0.64) ✓; back out
  t+2.57–2.77 (plan: 2.55–2.8) ✓; bud out t+2.77 / in t+6.53 (plan: 2.55–2.75 / 6.5–6.75) ✓; flower in t+2.87, open by
  t+3.37 (plan: 2.8–3.4) ✓; surprise hop + step back t+2.93–3.33 (plan: hop 2.95–3.15, step 3.15–3.35; the two merge
  into one timeline line) ✓; home t+5.73–5.97 (plan: 5.7–6.0) ✓; flower folds t+6.3–6.47 (plan: 6.3–6.5) ✓; fidgets
  t+6.8–6.97 and t+7.2–7.37 (plan: 6.8, 7.2) ✓; stem still; the clip switches (1.9, 2.75, 3.4, 5.7) snap nothing.
- `seat` (t 0.5, 2.3, 3.5, 4.5, 6.8): the flower shows 40.7% of the kanji's height open (x 62.2–69.6), the chick
  (x 69.7–79.1) does not overlap it at t+3.5/4.5; the chick overlaps the bud 59% only at t+2.3 (the peck itself, meant);
  the sparkle (y 25.8–30.3) sits above the flower's box (y 31.6–39.9); the bud 18.6% before the peck and after it comes
  back; the kanji and the chick 100% visible; nothing under the meaning label (label top y 47.6, lowest scene part is
  the stem at y 44.6).

## What I see in the render (each of the six views, one line each, and any fault left)

`plans/qwen/renders/077-saku.jpg` (orbit at t 2.3, 3.5, 4.5 — the tiles crop the scene because the review camera looks
at 0.60, 0.10, 0; that is framing, not a fault):

- front: at t+2.3 the yellow chick leans at the pink bud on its green stem (left of the tile, partly cut by the crop);
  at t+3.5/4.5 the open flower's pink petals show at the tile's left edge beside the chick.
- right side: the chick from behind at the stem, the bud (t+2.3) then the flower head above it (t+3.5/4.5); nothing
  sinks or floats.
- top: the chick and the stem/flower cross-section; the chick's wings out, on the ground.
- back-left: the chick's back and the flower's petals beyond it; no fault.
- front-right: the whole card reads — 咲く beside the pink flower and the chick facing it.
- low front: the bud/flower and the chick against the dawn sky; the chick's beak end near the bud, not in it.

And the inspect sheets (`overview.jpg`, `overview-2.jpg`): t+0.5 the chick stands beside the closed pink bud on its
stem; t+2.3 it leans in and pecks (its body tilts over the bud); t+3.5/4.5 the bud is gone and a big six-petal pink
flower with a gold centre stands on the stalk while the chick stands back; t+6.8 the bud is back on the stem with the
gold sparkle above it — the loop closes. The learner's views show the flower clearly beside the kanji and the label.
Would a child see the chick peck a bud and a flower open? Yes — the peck, the pop and the dance are the whole story,
and the seat numbers back it (the flower 40% of the kanji, the chick 100% visible). No fault left in any view.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last full run (`--goals ... --loop 8 --times 0.5,2.3,3.5,4.5,6.8`) lists no POSSIBLE FAULTS and no whole-loop
faults: "No measured faults" at every measured moment, "no fault close-ups: no measured faults". Its Goals section:
7 of 7 PASS (the 19-moment version, pasted above). The one fault the first run found — `T1 model chick PASSES INTO T3
mesh bud (pink #e86aa0): 4 skin points inside it` at t+2.3 — is the one the plan told me to fix by moving the lean
point out (0.62 → 0.64); after that change inspect measures nothing passing into the chick at any of its 19 moments.