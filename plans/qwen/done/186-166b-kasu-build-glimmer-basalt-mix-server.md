# Report: 186-166b-kasu-build-glimmer-basalt-mix-server

## Round 4

### What I changed (all in `src/effects/vignettes/q-lend.js`)

One FAIL remained: `hand-over: no fist inside the thing, friend` — at t+7.5, gal2's `UpperArmR` had 4 skin
points inside the white/red canopy mesh. `measure` showed her right hand identical at t+7.0 and t+7.5
([0.73, 0.49, 0.01–0.02]) and the umbrella still at OFFERED, so the clip was marginal: her `alive` sway
recovering from k=0.5 (dip ending 7.2–7.6) shifted her shoulder ~0.02u into the furl. Grip-centre shifts
(±0.03u in x/y/z) and a larger grip radius all broke the `touches` goals (the grip point is tuned to the
furl axis), and delaying her release alone (7.4–7.8 → 8.0–8.4) did not clear it.

Three small changes, all verified with `try_value` / `check_goals` before keeping:

1. Gal2's `alive` damping recovery held longer: `between(v, 7.2, 7.6)` → `between(v, 7.9, 8.3)`, so her
   hips/torso sway stays at k=0.5 through the retake sample at t+7.5 and only recovers as the umbrella
   comes home. This alone took the whole-loop faults from 1 to 0 (24 of 24 PASS in the trial).
2. Her grip got an elbow pole `{ out: 1.2, down: 0.4 }` (was the default 0.6 / 0.8): same hand target, elbow
   swings further out. The `she keeps it` touches improved from 21 to 40 skin points within 0.01u.
3. Her release moved from 7.4–7.8 to 8.0–8.4, so she lets go while the umbrella is travelling home
   (7.9–8.3) instead of while it stands at OFFERED. The `touches` window ends at 7.4, so nothing else
   depends on the old timing.

### Checks (real last lines)

- `node --check src/effects/vignettes/q-lend.js` — no output.
- `npm test` — passed (`content check ok: 855 cards`, `recipe check ok`, `0 pair(s) at or above 0.72`).
- `node scripts/check-piece-costs.mjs vignette "^q-lend$"` — `754 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1411160 --loop 9 --goals plans/qwen/qplans/166-kasu/goals.json` — Snaps `none`;
  Motion goals 13 of 13 PASS; beat timeline matches the plan (offer 0.6–1.0, raise 3.0–3.4, lower 6.3–6.7,
  home 7.9–8.3, her release now 7.9–8.4, wave 4.3–5.5).
- Full inspect (`--loop 9 --times 0.5,2.2,4.6,7.5`, goals file): Goals 6 of 6 PASS, whole loop
  `no measured faults at any moment`; `check_goals` reports all 24 goals PASS.

### Goals lines of the last inspect run

```
## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS hand-over: no fist inside the thing, owner: 20 moments, e.g. t+0: nothing passes into it
  PASS hand-over: no fist inside the thing, friend: 20 moments, e.g. t+0: nothing passes into it
  PASS the umbrella shows big: 20 moments, minimum at t+0: shows 12.59% as big as the kanji (needs ≥ 8) [84/667 pixels]
  PASS the learner sees the owner: 20 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the friend: 20 moments, e.g. t+0: 100% visible (needs ≥ 80)
  PASS the learner sees the kanji: 20 moments, e.g. t+0: 100% visible (needs ≥ 95)

## The whole loop, every 0.5 s from t+0 to t+8.5 (numbers only; the T ids differ from moment to moment)

  no measured faults at any moment
```

### What I see in the render

`overview.jpg` tiles: t+0.5 he holds the closed red/cream umbrella by its gold hook; t+2.2 both hands on
it between them; t+4.6 she holds it raised over her head while he waves and rain falls behind; t+7.5 he
takes it back into his left hand. No floating, sinking or hidden figures in any view.

### Where I left the plan

Her release is now 8.0–8.4 instead of the plan's 7.4–7.8 (the touches window ends at 7.4 either way, and
the umbrella travelling home with her hand leaving reads as the same handover). Nothing else changed.
