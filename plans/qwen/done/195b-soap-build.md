# Report: 195b-soap-build.md

## What I changed
- Replaced the `q-soap` stub in `src/effects/vignettes/q-soap.js` with the full scene: `gal2` (ADULT) at
  (0.70, 0, 0.20) holding the library `soap-bar` (scale 4.5, pitch 35°) between both palms via live end-face
  `a.grip` calls; rubbing keyframes 1.9–4.3 (x 0.85↔0.89/0.81, y 0.44/0.45); foam `many()` cluster growing
  2.6–3.2, full to 5.9, back by 6.6; three bubbles rising 4.6–5.6 with a head nod (0.25 rad via `inOut`,
  not `a.nod`); `a.alive` look at the bar from 1.2, easing out by 5.8; torso lean in step with strokes.
- Catalog line in `src/effects/vcat-qw.js`: `VM(11, 'a woman rubs a pink bar between her palms until foam
  and bubbles pop up', ['gal2'])` (checker adds 4 base draw calls; built total 15).

## Where I left the plan, and why
- Woman moved from (0.65, 0, 0.22) to (0.70, 0, 0.20): at 0.65 the left fist sat inside the bar; 0.70 is the
  position where both hands touch and nothing passes through her.
- Grip centres offset +0.02u outward from the exact end faces (right −HALF+0.02, left +HALF+0.02) and grip
  `k` eases through the setup phase (`pre ? A.setup : 1`): with `between(v, 0, 0.4)` the left hand snapped
  0.31u when the strokes finished.
- Foam cluster raised 0.09u above the bar top (spots ±0.11, r 0.05): at bar-top height the foam hid the
  bar's top face and the soap `big` goal fell to 6.0%; lifted it recovers to 7.5%.
- Bubbles moved to z 0.42–0.49 (from 0.33–0.41): at the plan's z, bubble2 passed through her head/arm at
  t+5.
- One goal still FAILs: "the soap shows big" (t+2.4–4.5) — 6.85–7.51% vs ≥ 8 needed once the foam is full.
  Scaling the bar 1.08–1.25× does clear it (10%+) but the left forearm then passes into the thicker bar and
  she drops to 80–84% visible; no small move I tried clears both. Left failing for Opus.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-soap.js && node --check src/effects/vcat-qw.js` → OK (no output).
- `npm test` → `pass 105, fail 0`; `content check ok: 855 cards`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-soap$"` → `757 recipes, 0 cost mismatches`.
- `check_goals w1382590` → `All checks: 18 of 19 PASS` (Goals 5 of 6; the only FAIL is "the soap shows
  big", above). Whole loop: `no measured faults at any moment`. Motion goals 9 of 9, seat goals 4 of 4,
  code check 0 errors.
- `node scripts/motion.mjs` → `Snaps: none`. Timeline: right hand moves 1.9–4.6, left hand 1.93–4.27,
  chest tips 1.83–4.3, soap moves 2–4.27 (net left; the back-and-forth strokes show in the hands), head
  tips at 4.47–4.93 (nod) and 5.13–6.03.
- `node scripts/inspect.mjs` → Goals 5 of 6 PASS (same single FAIL); whole loop no measured faults;
  t+1: T2 soap rests on T1 gal2 (held), no bodies passing into things.

## What I see in the render (each of the six views, one line each, and any fault left)
- Front: woman facing the learner holding the pink bar between her palms, ridges visible; clean.
- Right side: bar held out in front of her chest; clean.
- Top: pink bar between her arms below her head; clean.
- Back-left: her back, bar held in front of her; clean.
- Front-right: bar clearly pink with three ridges, hands on its ends; clean.
- Low front: bar and hands readable against the blue sky; clean.
- Fault left: only the numeric `big` goal (bar reads a touch small once foam covers its top); no visual
  fault seen in any view.

## Inspection (POSSIBLE FAULTS lines of the last run)
- Whole-loop scan: `no measured faults at any moment` — nothing to explain. The t+1 detail run lists no
  bodies passing into things, and the soap is correctly reported as resting on (held by) gal2.

## Round 2
- Fixed the only FAIL, "the soap shows big" (was 6.85–7.51% vs ≥ 8 once the foam was full), in
  `src/effects/vignettes/q-soap.js` only. Measured first: at t+3/t+3.5 the foam (centre y 0.56, bottom 0.50)
  covered the top half of the soap (top 0.56–0.57), and the soap box was only 6.3 × 4.5 picture units.
  Three changes, found with `try_value` (each rejected variant and why):
  - Pitch 35° → 42°: +8 soap pixels, but the left fist grazed the bar at t+4 (4 skin points) until the
    left grip point was moved out 0.02u → 0.025u (right grip unchanged); the left `touches` goal then
    passes at every moment. Pitch 44° was worse (soap pixels fell, fist fault returned).
  - Foam cluster raised 0.09u → 0.13u above the bar top and shifted back `czTop − 0.06u`: the bar's top
    face stays uncovered without the foam covering the woman. A lift of 0.15u passed `big` but dropped
    her to 84% visible; foam at −0.09u in z lost the gain.
  - Scaling the bar (4.8–5.0, with HALF/TOP updated) was tried and rejected: it passed `big` but the
    left forearm/fist passed into the thicker bar at t+3/t+4 and she fell to 83–85% visible.
- Checks: `node --check` OK; `npm test` → pass 105, fail 0, content check ok (855 cards), recipe check ok;
  cost check → `757 recipes, 0 cost mismatches`; `motion` → Snaps: none, 9 of 9 motion goals; orbit render
  re-done (pink bar with ridges reads clearly front, front-right and low front). Final `inspect`:

## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the learner sees the woman: 19 moments, minimum at t+3.45: 85% visible (needs ≥ 85)
  PASS the learner sees the kanji: 19 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the woman: 19 moments, e.g. t+0: nothing passes into it
  PASS the soap shows big (t+2.4 to t+4.5): 9 moments, minimum at t+3.4: shows 7.85% as big as the kanji (needs ≥ 8, close enough) [71/905 pixels]
  PASS the soap top turns toward the learner (t+2.4 to t+4.5): 9 moments, e.g. t+2.4: its top is turned 31° toward you (needs ≥ 20)
  PASS the foam shows big (t+3.4 to t+5.4): 8 moments, minimum at t+3.45: shows 7.07% as big as the kanji (needs ≥ 5) [64/905 pixels]

- Whole-loop scan: `no measured faults at any moment`. `check_goals` on the goals file: 19 of 19 PASS
  (the 6 above plus the seat/motion goals, incl. both hand `touches`, `sees` and `looks`).
