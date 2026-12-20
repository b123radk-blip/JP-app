# Report: 184-167b-suu-build-glimmer-mix-glimmer2.md

## What I changed
The scene file `src/effects/vignettes/q-inhale.js` was already present in the working tree matching the plan's
spec (guy at x 0.40/z 0.14, 22° turn, six 0.14×0.045u bars in a named `air` group, hand reaches to
(0.50, 0.52, 0.24) / (0.32, 0.50, 0.22), head/torso inOut beats, loop 7). I measured it and fixed the three
defects the checks showed, in one edit:
- `lookK: inOut(v, 1.4, 0.0, 2.9, 0.1)` → `inOut(v, 1.4, 0.3, 2.9, 0.1)`: a 0-duration ramp made the head jump
  54.6° in one frame at t+1.4.
- `kSlide: inOut(v, 1.2, 1.7, 4.4, 4.9)` → `inOut(v, 1.2, 1.7, 4.4, 2.6)`: the 4.9s return ended at 9.3s,
  past the 7s loop (code-check error, wrap snap risk).
- Streak travel `between(v, 1.2 + 0.1*i, 2.9)` → `..., 3.2)` and shrink `1 - kI` → `1 - 0.35*kI`: with the
  plan's full shrink the fan fell to 0.79% of kanji size by t+2.5, failing `big` (≥6%) at 2.5–2.6 and `sees`
  at 2.9. Slower travel + gentler shrink keeps it ≥8.25% at t+2.6. The streaks still travel toward the mouth
  and stop 0.10u short of `a.at('mouth')`.

Catalog line already `VM(pdc('guy') + 6, ..., ['guy'])`; no other files changed.

## Where I left the plan, and why
- Shrink/travel above: the plan's `scale = 1 - kI` ending at 2.9 is measurably incompatible with its own
  `big`/`sees` goal windows (tried both `1 - 0.6*kI` and `1 - 0.35*kI` with 2.9 — still 5.70% at 2.6).
  Consequence: at the hold (t+3.4) a small pale cluster is still visible 0.1u short of his face, where the
  plan wanted every streak gone by 2.9. All goals pass; the direction (in, never out) is preserved.
- No other deviation.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-inhale.js` — no output.
- `npm test` — `pass 118, fail 0` (1 skipped); `content check ok: 855 cards`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-inhale$"` — `754 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1228260 --goals ... --loop 7` — Snaps: `none`; `Motion goals: 11 of 11 PASS`.
  Timeline vs plan: right hand up t+0.77–1.63 (plan 0.9–1.6), down t+4.97–5.4 (plan 5.0–5.5), chest turn
  t+1.3–1.67 (plan torso 1.3–2.6, eased), head turning through the look window t+0.73–1.7 / t+2.8–3.27.
- `check_goals` (after fix) — `All checks: 16 of 16 PASS`; goals 4/4, motion 11/11.
- `node scripts/inspect.mjs w1228260 --goals ... --loop 7 --times 0.5,1.8,3.4,5.2` — exit 0,
  `## Goals: 4 of 4 PASS`, `no measured faults at any moment`. `big` minimum 8.25% at t+2.6 (needs ≥6).
- `node scripts/orbit.mjs w1228260 --times 1.8,3.4` — wrote `plans/qwen/renders/167-suu.jpg`.
- `node scripts/seat.mjs ... --sees "guy eyes,air"` — at t+1.8 air 100% shows; at t+3.4 guy 100% visible,
  eyes 68%; at t+5.2 air absent (hidden, as planned). One moment (t+1.8) showed guy eyes at 35% while his
  hands/arms were raised in front of him — a transient during the reach, not a goal.

## What I see in the render (each of the six views, one line each, and any fault left)
- front: man right of the word, hands to chest, six pale bars in a diagonal line running down-left to his
  face at t+1.8; by t+3.4 only a small cluster remains at his face.
- right side: bars visibly in front of him toward the viewer, hands at chest height, feet on the ground.
- top: bars spread in a line beside him (not a flat panel); man clearly separated from the kanji.
- back-left: man seen from behind, bars to his left/front, kanji clear.
- front-right: streaks clearly aim at his face; hands raised; readable as breathing in.
- low front: same as front from below; streaks still read as air coming in, nothing looks like smoke going out.
- Fault left: the small air cluster lingering at his face during the hold (see deviation above).

## Inspection (POSSIBLE FAULTS lines of the last run)
- No `POSSIBLE FAULTS` section and no fault close-ups: the report says `No measured faults` at every
  inspected moment and `no measured faults at any moment` over the whole loop. Nothing to excuse.

## Round 2

What I changed: exactly F1, one line in `src/effects/vignettes/q-inhale.js` (`myScene` `step()`): the streaks'
scale now multiplies the gentle shrink by a fade, so they are gone before the hold window:

- `bars[i].scale.setScalar(Math.max(1 - 0.35 * kI, 1e-3));`
  → `bars[i].scale.setScalar(Math.max((1 - 0.35 * kI) * (1 - smooth(between(v, 2.9, 3.05))), 1e-3));`

(`smooth` and `between` were already imported.) The 1.3–2.6s big window is untouched by the fade; at t+3.4 the
inspect listing names only the man, no `air` meshes — the hold is clear.

Checks, in order: `node --check src/effects/vignettes/q-inhale.js` — no output. `npm test` — `pass 118, fail 0`
(1 skipped); `content check ok: 855 cards`; `recipe check ok`. `node scripts/check-piece-costs.mjs vignette
"^q-inhale$"` — `754 recipes, 0 cost mismatches`. `node scripts/motion.mjs w1228260 --goals ... --loop 7` — Snaps:
`none`; `Motion goals: 11 of 11 PASS`. `node scripts/orbit.mjs w1228260 --times 1.8,3.4` — wrote
`plans/qwen/renders/167-suu.jpg`. `node scripts/inspect.mjs w1228260 --goals ... --loop 7 --times 0.5,1.8,3.4,5.2`
— exit 0. Goals lines of that last inspect run:

```
## Goals: 4 of 4 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the learner sees the man: 20 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the word: 20 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the stream of air shows big (t+1.3 to t+2.6): 7 moments, minimum at t+2.6: shows 8.25% as big as the kanji (needs ≥ 6) [42/509 pixels]
  PASS nothing passes through the man: 20 moments, e.g. t+0: nothing passes into it
```

Whole loop: `no measured faults at any moment`. The `check_goals` tool agreed before the full run: `All checks:
16 of 16 PASS`, Snaps `none`, Motion goals 11 of 11 PASS, Seat goals 1 of 1 PASS (one pre-existing code-check
warning on line 39, `B.maxX` beside a world position — unchanged by this fix).
