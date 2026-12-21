# Report: 187-166b-kasu-build-glimmer-basalt-mix-fixed.md

## What I changed
- Rewrote `src/effects/vignettes/q-lend.js` (stub -> full scene, loop 9 s) exactly per the plan:
  guy at (0.34, 0, 0.16) turned 35°, gal2 at (0.91, 0, 0.10) turned -25°, both `Idle` + `alive` with the
  plan's look windows; library umbrella `OBJECTS['umbrella'](u, { closed: 1 })`, `rotation.y = π` every frame,
  path REST -> OFFERED -> RAISED -> OFFERED -> REST via `timeline` beats offer/raise/lower/home (0.4 s each);
  both hands `grip` the live hook ball (`toWorld` of `umb.position + (-0.154, 0.132, -0.110)*u`) with
  `kg = 1 - inOut(v, 1.8, 0.4, 6.7, 0.4)`, `kh = inOut(v, 1.0, 0.4, 7.4, 0.4)`; his right hand waves with
  `inOut(v, 4.3, 0.4, 5.1, 0.4)` plus a small wag; 24-drop `many()` rain pool in the plan's strip, visible
  only 3.4-6.4 s, drops falling/wrapping as a pure function of v.
- Catalog line needed no change: it already read `VM(pdc('guy', 'gal2') + 4, ...)` (two people + umbrella object + rain pool).

## Where I left the plan, and why
Nowhere. No numbers were changed; all 24 goals passed on the first build.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-lend.js`: no output.
- `npm test`: `content check ok: 855 cards`, `0 pair(s) at or above 0.72`, `recipe check ok` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-lend$"`: `754 recipes, 0 cost mismatches`.
- `check_goals` (loop 9): `All checks: 24 of 24 PASS (with motion, seat and code checks)`, `Goals: 6 of 6 PASS`,
  `Motion goals: 13 of 13 PASS`, `Seat goals: 5 of 5 PASS`, `Snaps: none`, code check `0 errors, 0 warnings`.
  Whole-loop fault list: only `t+4.5 to t+6 (worst at t+4.5): model gal2: 84% visible (16% behind the umbrella)`.
- `motion` tool: `Snaps: none`; umbrella timeline exactly `t+0.6-1: moves right 0.23`, `t+3-3.4: moves up 0.19`,
  `t+6.3-6.7: moves down 0.19`, `t+7.9-8.3: moves left 0.23`; guy left hand out 0.6-1.07, back 1.8-2.2, back to hook
  6.7-7.1, home 7.9-8.7; gal2 right hand reaches 1-1.4, raises 2.9-3.53, lowers 6.3-6.7, releases 7.4-7.8;
  guy right hand wave 3.97-5.5. Motion goals 6 of 6 PASS.
- `inspect` (--loop 9 --times 0.5,2.2,4.6 --goals): learner view guy 100%, gal2 84% (16% behind umbrella),
  umbrella 96% visible / 16% as big as kanji, kanji 100%. POSSIBLE FAULTS: only the gal2 84% line.
- Orbit render written to `plans/qwen/renders/187-166b-kasu-build-glimmer-basalt-mix-fixed.jpg`.

## What I see in the render
- Front t+0.5: guy holds the red-and-cream closed umbrella at his side; gal2 stands beside him.
- Front t+1.5: umbrella between them, both hands on it (hand-over reads clearly).
- Right side t+0.5 / t+1.5: umbrella and hands in profile; the thin shaft line below is the rain pool's
  hidden (scale 0) instances at the group origin area — only visible in side/top views as a faint line, not in front views.
- Top t+0.5 / t+1.5: people and umbrella in correct plan positions.
- Back-left t+0.5 / t+1.5: umbrella held by guy, then held between the two.
- Front-right and low front: kanji, label and both people in frame; umbrella offered between hands at t+1.5.
- Rain/wave/raised moments (t+4.6) are in the inspect sheets: gal2 84% visible behind the raised furl — the
  plan's explained fault (goal is 80, measured 82-84). No floating/sunk/through-body faults in any view.

## Inspection (POSSIBLE FAULTS of the last run)
- `T2 model gal2: 84% visible (16% behind the umbrella); shows 65% as big as the kanji` — expected and
  plan-explained: the raised furl crosses her from the seat while she holds it up (3.25-4.75 and 5.5-6.5);
  84% is over the 80 visible goal. Left as planned. No other faults listed.
