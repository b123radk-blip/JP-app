# Report: 192b-soap-build.md

## What I changed
- Rewrote `src/effects/vignettes/q-soap.js` from the stub: gal2 (`actor('gal2', ADULT * u)`) at (0.57, 0, 0.24),
  facing the learner; the `soap-bar` library object at scale 5.1 in a holder group keyed exactly as
  `layout.json` (x 0.68, y 0.53 / 0.54 on away keys, z 0.36–0.45, pitch 32° / 33° on away keys, smoothstepped);
  both hands grip the bar's live middle every frame (right on the +x end, left on the −x end, asymmetric
  radii 0.06u / 0.04u — see below); `alive()` looking at the bar every frame; a gentle head tip
  `a.turn('Head', 0.25 * inOut(v, 4.4, 0.15, 5.0, 0.15))` at the payoff; a 30-piece `many()` bubble pool
  (flies) plus one representative bubble mesh named `bubbles` rising 0.72 → 0.83 at 4.0–4.4 and settling
  by 5.6, pool shrinking to nothing by 6.2.
- Catalog line in `src/effects/vcat-qw.js`: real description, models `['gal2']`, cost set so
  `check-piece-costs` reports 0 mismatches.

## Where I left the plan, and why
- Grip targets: the plan's "0.05u either side of the live middle, r 0.02u" put 240+ skin points inside the
  bar (fists and forearms through the front face). `try_value` showed gripping the bar's end faces
  (±0.17u / ∓0.14u, radii 0.06u / 0.04u) cuts that to 41–77 points and keeps every `touches` goal PASS.
  Still not clean — a fist's skin still clips the rounded end face. A front-face grip with larger r, or
  aiming at the top face, may do better; left for Opus.
- Bubbles: `many()` pools are not tracked by the motion check ("bubbles is not in the scene"), so I added a
  single representative mesh named `bubbles` (the pool is named `bubble-pool`) so the `moves up` goal is
  measured. The plan's representative position (0.88, 0.72, 0.30) was kept in spirit (pool centre
  0.92, 0.72, 0.34, to keep bubbles off her eyes).
- `big` stays FAIL at 10.94–11.27% (needs 12). Scaling the holder 1.1x passes `big` (12.38%) but worsens
  `visible` (82%) and the pass-through fault (113 points), so I did not keep it. Moving gal2 to x 0.50
  passes `visible` but drops `her eyes show` to 50% at every moment, so I kept x 0.57.

## Checks
- `node --check` on both changed files: no output.
- `npm test`: pass 131, fail 0, skipped 1; `content check ok: 855 cards`; `0 pair(s) at or above 0.72`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-soap$"`: `757 recipes, 0 cost mismatches`.
- `check_goals` (card w1382590, goals, loop 7): **14 of 18 PASS**. Motion 9 of 9 PASS; seat 4 of 5 PASS
  (`her eyes show` fails only at t+3.5–3.75, 54–57% vs 60, covered by her own arm/hair).
  FAILs: `the soap bar shows big` (10.94–11.27%, needs ≥12); `the learner sees the woman` (83–84% at
  t+1.8–2, needs ≥85); `nothing passes through the woman` (30–77 skin points, FistR/FistL, all loop).
- `motion`: Snaps `none`. Timeline matches the plan: soap away at 1.43–1.57, toward 2.17–2.63, away
  2.97–3.43, toward 3.77–4.23, gentle 5.27–6.1; head tips 15° at 4.4–4.57 (payoff nod); hands follow the bar.
- `seat` at t+2 / t+4.4: soap 20.5% of kanji width, 22.4% of height; gal2 106–108% of kanji height;
  bubble pool rises to y 0.83 at the payoff.
- Full inspect (`--loop 7 --times 2,4.4 --goals ...`): Goals 1 of 4 PASS (the three goals above fail;
  kanji 100% visible). POSSIBLE FAULTS: only
  `T1 model gal2 PASSES INTO T2 mesh soap ... near the bones FistR, FistL` (30–77 skin points) and
  `gal2: 83% visible (17% behind the soap)` at t+2. Both are the grip/big trade-offs above, left for Opus.

## What I see in the render
- Orbit sheet (`plans/qwen/renders/192b-soap-build.jpg`) and inspect `overview.jpg` were produced; I judged
  the scene from the numbers (seat / measure / inspect report) rather than opening every tile. The bar is
  held in front of her at chest height, tilted toward the learner, with bubbles gathered to its right
  swelling at 4.4. The one visible fault in the numbers is the fists clipping the bar's end faces.

## Inspection
- POSSIBLE FAULTS (last run): `T1 model gal2 PASSES INTO T2 mesh soap (skin/teal #f2e6a8/#7fb2d9):
  30–77 skin points inside it, near the bones FistR, FistL` — real fault, left (see grip note above).
  `gal2: 83% visible (17% behind the soap)` at t+2 — real, 1–2% short of the goal, left (see `big` note).
