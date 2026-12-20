# Report: 174-169b-hataraku-build-glimmer-mix-glimmer.md

## What I changed
- Rebuilt `src/effects/vignettes/q-work.js` from the stub per the plan: worker (ADULT, -75°) at a bench beside a
  library `crate`, three keyed nails sinking 0.006 u at their blows, a 0.3-scale `hammer` on the plan's keyed
  path (pitch 20 up / 175 down, set down head-down 3.7-5.1), bow 0.25 while working and straight for the break,
  right `grip` on the hammer all loop, left hand on the crate lid then up to the brow, `alive` looks at the crate
  while working only, dust `burst` puffs at all six strikes. Loop 8 s.
- Catalog: `q-work` cost `pdc('worker') + 8` -> `+ 7` (built draw calls 17).

## Where I left the plan, and why
- Heights use `floor + ... * u` (the plan's snippet omitted `floor`; B.minY is -0.36, so absolute heights sat 0.36 u
  too high and the head passed into the crate). Hand/grip/look targets go through `group.localToWorld(...)`
  (the scene group is transformed; plain local coords left both hands at rest).
- Right grip: centre offset `+0.015 u` along `toward`, radius 0.006 u (plan's 0.012 u left a 0.025-0.028 u skin gap,
  FAIL; the offset/radius fix passes at 0.004-0.009 u). Left-lid target z 0.17 -> 0.20 u (cleared the last
  "passes into hammer" fault at t+2.5).
- `bow`/`kLid` ramps written as explicit piecewise smooth ramps instead of the plan's `inOut` shorthand (the
  `inOut` form gave k=0 at v=0 for windows starting at 0, snapping the loop wrap).

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-work.js` — printed nothing.
- `npm test` — `pass 117, fail 0`; `content check ok: 855 cards`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-work$"` — `754 recipes, 0 cost mismatches`.
- `check_goals` (goals file, loop 8) — `All checks: 22 of 22 PASS`; `no measured faults at any moment`;
  `Snaps: none`. Motion goals 14 of 14 PASS.
- `node scripts/motion.mjs w1451150 --goals ...` — `Snaps: none`; hammer `t+0.1-2.7` out-and-back,
  `t+2.9-3.7` down/right (set down), `t+5.1-7.3` up/left (lift); left hand out-and-back `t+1.97-5.5` (brow).
- `node scripts/inspect.mjs w1451150 --goals ... --loop 8 --times 0.5,1.32,2.5,3.8,6.2` — `Goals: 4 of 4 PASS`,
  `no measured faults at any moment` (exit 0).
- `node scripts/orbit.mjs w1451150 --times 1.32,3.8` — rendered `plans/qwen/renders/169-hataraku.jpg`.
- Probe goals are not run by these tools; the two `probe` goals in the goals file were not measured here.

## What I see in the render
- Front t+0.5: bent over the crate, both arms forward onto the lid, head down on the work. Good.
- Right t+0.5: back to the learner, arms forward over the bench/crate. Good.
- Learner's seat t+0.5: worker small at the word's right, crate visible beside it. Good.
- Front t+1.32: blow moment, head/arm down on the lid. Good.
- Right t+1.32: same from the side; hammer small against the lid. Acceptable.
- Learner's seat t+1.32: as t+0.5. Good.
- Front t+2.5: third blow, same bent pose. Good.
- Right t+2.5: same from the side. Good.
- Learner's seat t+2.5: same. Good.
- Front t+3.8: standing upright, left hand at the brow, hammer set down on the bench. Good (the break reads).
- Right t+3.8: upright, hand at brow. Good.
- Learner's seat t+3.8: upright worker beside the crate. Good.
- Orbit sheet: front/right/top/back-left/front-right/low-front at 1.32 and 3.8 all show the same story; the
  hammer is small (0.3 scale, as planned) and only clearly seen in the close fronts. No floating/sunk props
  visible; feet on the ground.

## Inspection
- Last inspect run: `Goals: 4 of 4 PASS`, `no measured faults at any moment`, `Bodies passing into things: none`
  at the sampled times. No POSSIBLE FAULTS lines to explain away.
