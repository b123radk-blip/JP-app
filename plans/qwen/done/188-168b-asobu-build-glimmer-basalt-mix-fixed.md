# Report: 188-168b-asobu-build-glimmer-basalt-mix-fixed.md

## What I changed

- Replaced the stub `src/effects/vignettes/q-play.js` with the scene from the plan: `gal2` and `guy2` at `KID`
  height (x 0.28 / 0.98, turned 62° / −62°), the library `ball` object (real size, 0.285 u) in a `ball` group
  following the plan's 15 keys with eased legs, `grip` holds on the live ball centre (girl R, boy R+L at the
  catch), follow-through and joy `handTo` reaches, `alive` looks (ball / each other / ball), and a small yellow
  `burst` at 3.6. Catalog line for `q-play` was already correct (`pdc('gal2','guy2') + 2 + 1`); no catalog change
  was needed.

## Where I left the plan, and why

- Girl's second grip ramp starts at 3.0 (plan: hand reach `[3.2, 8]`), and releases over 7.6–8.0 instead of
  holding to the end: at 3.2–3.6 the grip was only partially eased in while the ball was still moving, so her
  fist sat inside the ball (79 skin points at t+3.5). Starting at 3.0 gives full grip by 3.4; releasing by 8.0
  keeps the loop's wrap snap-free (the code check flagged `inOut(v, 3.2, 0.4, 8, 0.4)` as ending at 8.4).
- Follow-through `handTo` starts at 1.5, not 1.15: at 1.15–1.55 the grip was still easing out while the
  follow-through pulled the fist into the ball's path (28 skin points at t+1.4).
- Boy's catch grips use r = 0.16u instead of 0.1425u: at the plan radius his fists clipped the ball
  (37 skin points at t+2.0–2.5); 0.16u clears him and the touches goals still pass.
- Rest/hold ball keys (t 0, 0.9, 3.65, 8) moved from z 0.22 to z 0.23: the last 5 skin points of her fist
  inside the ball at t+4.5 disappeared, all touches goals still pass.
- Pre-stroke frame uses `v = 0` instead of `v = -1`: head turns jumped 13.2° / 11.7° at the stroke finish.
- Girl's `alive` seed is 7 (not 1): also removed a head snap at the stroke finish.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-play.js` -> `SYNTAX-OK`
- `npm test` -> `content check ok: 855 cards ... recipe check ok`, `0 pair(s) at or above 0.72`
- `node scripts/check-piece-costs.mjs vignette "^q-play$"` -> `754 recipes, 0 cost mismatches`
- `check_goals w1542160 --loop 8` -> `All checks: 25 of 25 PASS` (goals 6 of 6, motion 14 of 14, seat 5 of 5,
  code check 0 errors); Snaps: `none: everything moves smoothly, through the wrap and the strokes finishing`
- `node scripts/motion.mjs w1542160 --goals ...` -> `Motion goals: 14 of 14 PASS`; timeline: ball right
  t+0.93–2.0, left t+2.6–3.63, girl left hand up t+3.7–4.17 and down t+6.03–7.1, boy hands up t+3.7–4.17,
  down t+6.1–7.0, girl right hand back home t+7.6–8 — matching the plan's beats.
- `node scripts/inspect.mjs ... --loop 8 --times 0.5,1.7,2.3,3.6,4.4` -> `## Goals: 6 of 6 PASS`
- `node scripts/orbit.mjs w1542160 --times 1.7,4.4` -> `plans/qwen/renders/168-asobu.jpg`

## What I see in the render (each of the six views, one line each, and any fault left)

- front t+1.7: ball arcing above between the two children, boy watching it; t+4.4: girl holding the ball at
  her chest, both children with free hands up.
- right side t+1.7: ball in the air ahead of the boy's line of sight; t+4.4: ball held against the girl,
  hands raised.
- top t+1.7: ball between the two children on the throw line; t+4.4: ball at the girl's position.
- back-left t+1.7: ball clearly in flight between them; t+4.4: ball at the girl, boy facing her.
- front-right t+1.7: ball high above the girl, boy turned toward it; t+4.4: girl holding the ball, boy with
  hands up.
- low front t+1.7: ball arcing over the girl toward the boy; t+4.4: girl holding the ball, hands up.
- No fault left that I can see; the only inspect POSSIBLE FAULTS are the two expected ones below.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

```
  - T3 mesh ball (white #f2f2f2): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.26u)
  - T4 mesh dark brown/red #4a4a4a/#e0402c: SUNK INTO T3 mesh ball (white #f2f2f2) (gap -0.18u)
```

- FLOATS ABOVE: fine — the ball is held in the girl's palm (t+0.5) or in the air between the children; it
  never rests on the ground by design (plan: `userData.flies` only during flight, held otherwise; the
  touches goals confirm the palm contact).
- SUNK INTO: fine — T4 is the ball object's own red band / valve parts (library `ball.js`), built inside the
  white sphere by design; not two separate things overlapping.
