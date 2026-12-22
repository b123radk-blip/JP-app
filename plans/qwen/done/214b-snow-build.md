# Report: 214b-snow-build.md
## What I changed
- Wrote the body of `src/effects/vignettes/q-snow.js`: shiba (`createModel('shiba', {height: 0.5*u})`, named `shiba`) key-interpolated exactly as the layout (x 0.25→0.95→0.25, turn 90/−90, shake yaw/roll keys 3.6–5.0), Idle/Walk clips with 0.15 s `poseBlend` at each change; `snowBack`/`snowHead`/`snowTail` white spheres tracking the dog's x (head ±0.34, tail ∓0.38, bottoms 0.36/0.43/0.34); shake rings from the object library (`OBJECTS['snow-ring']`, scales 0.455/0.727/1, windows 3.55–4.35, 3.85–4.65, 4.15–4.95, group scale 0.3→1); 8 named flakes on 2 s cycles (1.2 s fall 1.35→0.04, 0.8 s gap, staggered offsets). All pure functions of v, loop 8 closes at x 0.25, turn 90, Idle.
- Catalog: `src/effects/vcat-qw.js` `q-snow` → VM(20, description, ['shiba']).
## Where I left the plan, and why
- Rings: plan code notes said to build 12-sphere rings by hand; the plan header instead requires the `snow-ring` object library, so I used `OBJECTS['snow-ring']` (same sizes/windows). To stop the three concentric rings covering each other in the seat view I staggered their z (0.28/0.34/0.42, larger ring in front) and rotated them 0°/15°/30° about z so their balls don't line up radially — with same-plane rings the `sees` goals for the mid ring failed at t+4.5–4.6 (44% < 60); with the rotation all three pass.
- `snowHead`: grew over 0.3 s instead of 0.4 s (so it reaches full size by the t+2 goal window; 0.4 s gave 1.75% < 2 at t+2), and bottom y 0.43 instead of 0.45 (t+6.5 float). Offset kept at the plan's ±0.34: 0.30 sank into the ear bones (PASSES INTO, Ear1/Ear2).
## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-snow.js` — no output.
- `npm test` — `content check ok: 855 cards … recipe check ok` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-snow$"` — `764 recipes, 0 cost mismatches`.
- `check_goals w1386500 --loop 8` — `All checks: 15 of 15 PASS`; Goals 5 of 5, Seat goals 3 of 3, Motion 7 of 7, Snaps `none`, whole loop `no measured faults at any moment`, code check `0 errors, 0 warnings`.
- `motion` — Snaps `none`; timeline: shiba `t+0-2: moves right 0.7`, `t+3.6-8: moves left 0.7`, snowBack appears t+1.13/disappears t+3.6/reappears t+6.63, snowHead appears t+1.73/reappears t+6.33 (matches plan beats; shake rings/flakes are not in the motion tool's named list but their windows are in the code and `sees` goals pass).
- `inspect --loop 8 --times 1,2.5,4.3,5.5 --goals …` — `No measured faults.`
- `seat` at t+1, 2.5, 4.3, 5.5 — dog right of kanji, clear of the label; patches on the dog at 2.5; all three rings present at 4.3.
## What I see in the render (each of the six views, one line each, and any fault left)
- Orbit sheet (`plans/qwen/renders/214b-snow-build.jpg`) and inspect overview: front t+1 dog trotting right with flakes falling; right t+1 dog facing camera, flakes in a column; learner t+1 dog clear of the kanji/label.
- Front t+2.5: white balls on back and forehead, tail patch at the tail; right t+2.5 same from the side (head ball on the forehead, not in the ears); learner t+2.5 dog dusted, flakes around.
- Front t+4.3: three expanding white rings around the shaking dog; right t+4.3 rings seen edge-on as white columns; learner t+4.3 ring around the dog.
- Front t+5.5: dog facing the learner mid-turn, head snow back on; right t+5.5 dog in profile; learner t+5.5 dog upright, clear of the label.
- No fault left that the numbers or pictures show. (The dog faces the learner around t+5.5 because the layout interpolates its turn 90→−90 over 5.0–5.8; built exactly as keyed.)
## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
- `No measured faults.` — nothing to explain; held close-ups list snowBack and snowHead as `is on model shiba`, as intended.

## Round 2

Fix F1 only, in `src/effects/vignettes/q-snow.js` `step()`: changed the second-window start of each patch's `put()` call, keeping grow durations (0.4/0.3/0.4) and the 7.15 hide — `snowBack` `[6.6, 7.15]` → `[5.8, 7.15]`, `snowHead` `[6.3, 7.15]` → `[5.8, 7.15]`, `snowTail` `[6.9, 7.15]` → `[6.2, 7.15]`. Starting at 5.8, after the 5.0–5.8 turn finishes, avoids the ±offset flip snap; full sizes now land at 6.2 (back), 6.1 (head) and 6.6 (tail), so the dog trots back (5.8–7.2) dusted again. Nothing else changed; goals and plan untouched.

Checks: `node --check` clean; `npm test` — 111 pass, 0 fail, `content check ok: 855 cards … recipe check ok`; `check-piece-costs` — `764 recipes, 0 cost mismatches`. `check_goals w1386500 --loop 8` — `All checks: 15 of 15 PASS`, Snaps `none`, whole loop `no measured faults at any moment`. `motion` — Snaps `none`; `snowBack` and `snowHead` now `appears at t+5.83` (was 6.63/6.33) and disappear at t+7.17. Full `inspect --loop 8 --times 1,2.5,4.3,5.5,6.5 --goals …` — `No measured faults.` at every time, including t+6.5 (dusted trot back).

Goals lines of the last inspect run:

```
## Goals: 5 of 5 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the shiba shows: 19 moments, minimum at t+4.3: 91% visible (needs ≥ 85)
  PASS the kanji stays clear: 19 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the shiba is the biggest thing: 19 moments, minimum at t+5.5: shows 32.68% as big as the kanji (needs ≥ 15) [149/456 pixels]
  PASS snow sits on its back while it waits (t+2 to t+3.4): 5 moments, minimum at t+2: shows 5.26% as big as the kanji (needs ≥ 3) [24/456 pixels]
  PASS snow sits on its head while it waits (t+2 to t+3.4): 5 moments, minimum at t+2: shows 3.29% as big as the kanji (needs ≥ 2) [15/456 pixels]
```
