# Report: 185-167b-suu-build-glimmer-basalt-mix-server.md

## What I changed
- Replaced the `q-inhale` stub in `src/effects/vignettes/q-inhale.js` with the scene from the plan: `guy` (ADULT, feet at x 0.40, z 0.14, turned 22°) stands right of the word; six pale `#e4f4ff` bars in a named `air` group (flies) stream in from the right, each travelling to 0.10u short of `who.at('mouth')` and shrinking; both hands reach to chest-height world points (R 0.50, 0.52, 0.24 / L 0.32, 0.50, 0.22) with a 0.4 s ramp, holding to 5.0; chin and torso tip back over 3.9; `alive` looks at the fan. Loop 7 s.
- Catalog entry already existed (`VM(pdc('guy') + 6, ...)`); no change needed.

## Where I left the plan, and why
- Coordinate spaces: the plan's `W` sketch had to become group-local `P` plus `group.localToWorld` for `handTo` (the effect group sits at kanji height, as in q-call); mixing the two sent the bars far past his face and put his hands at his knees. Fixed with `group.updateWorldMatrix` before conversions.
- Ramp durations: the plan's `inOut(v, 0.9, 1.6, 5.0, 0.4)` / `inOut(v, 1.2, 2.9, 4.4, 4.9)` rise over the full `dur`, so hands were barely up by 1.6, the fan had only slid 0.08u by 2.9, and the slide-back ran past the loop end (code-check error). Used 0.4 s ramps for the hands, 1.7 s for the slide (full by 2.9, back by 7.0), and 0.3/0.4 s for head/torso.
- Streak legibility (the only remaining FAIL): travel end moved 2.9 → 3.1, bars made 0.16 × 0.06 × 0.06u (plan: 0.14 × 0.045) with a 0.6 scale floor, hidden at `kI >= 0.999`. This was the minimum that got `big` ≥ 6% at t+2.5–2.6 (36/509 px, 7.07%); `try_value` showed 0.045u bars / shrink-to-zero reached only ~5 px. The streaks now vanish at 3.1 instead of 2.9, still inside the hold, and nothing ever leaves his face.
- One code-check warning remains (line 49: `B.maxX` with a `.position` on the same line): that line is the slide setting `air.position.x` in group-local space, not a world position — the warning is a false positive.

## Checks
- `node --check src/effects/vignettes/q-inhale.js` — OK (no output).
- `npm test` — `content check ok: 855 cards ... recipe check ok`, `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-inhale$"` — `754 recipes, 0 cost mismatches`.
- `motion.mjs w1228260 --goals ...` — Snaps: `none`; Motion goals: 11 of 11 PASS. Timeline: hands rise t+0.77–1.7 (up 0.28), head turns t+0.73–1.7 (47°) and back t+2.8–3.13, hands down t+4.97–5.4 (down 0.25); air moves left 0.13u (goal).
- `check_goals` — All checks: 16 of 16 PASS (4/4 goals incl. `big` 7.07% at t+2.6, 11/11 motion, 1/1 seat, 0 code errors; no whole-loop faults).
- `inspect.mjs --loop 7 --times 0.5,1.8,3.4,5.2` — Goals: 4 of 4 PASS; whole loop: `no measured faults at any moment`.

## What I see in the render (orbit, t+1.8 / t+3.4)
- front: man right of the word, hands up at his chest, six pale streaks stepping down-left toward his face; at 3.4 the streaks are gone and he holds hands up.
- right side: streaks approach his face in depth; at 3.4 he stands alone, hands raised.
- top: the fan of bars lines up toward his head at 1.8; gone at 3.4.
- back-left: streaks visible beside/behind him from the back; hold pose at 3.4.
- front-right: whole word readable, streaks clearly coming in from the right at 1.8; hands up, no streaks at 3.4.
- low front: same read as front, streaks descending toward his mouth.
- Fault left: none seen; the streaks read as a descending staircase of pale bars rather than soft air, but they are clearly inbound and vanish at the face.

## Inspection
- POSSIBLE FAULTS / whole-loop list: `no measured faults at any moment` (all 17–20 sampled moments, t+0 to t+6.5 every 0.5 s).
- Per-moment: guy rests on the ground line; all six `air` meshes reported `in the air on purpose` (flies); `Bodies passing into things: none` at every printed moment; at t+1.8 his hands are at [0.50, 0.53, 0.23] / [0.32, 0.51, 0.22], the plan's chest-height points.
