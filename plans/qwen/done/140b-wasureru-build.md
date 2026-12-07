# Report: 140b-wasureru-build.md

## Round 1 (no report was written; recorded here for the record)

Round 1 (commit `b1d46fdb`) replaced the stubs in `src/effects/vignettes/q-forget.js` and `src/effects/vcat-qw.js`
with the scene, but pi ended after 20.7 min without a report, so the watcher wrote its `# NOT DONE` stub in this file.
The watcher then re-checked the card itself: `npm test` passed and **26 of 27 goals PASS**, with one FAIL —

```
FAIL moves smoothly: no snaps, the loop ends where it starts:
  SNAP t+1.53 -> t+1.57: bag jumps 0.19u in one frame (frames around it: 0.04u), in the middle of the action; again at t+7.2
```

## Round 2 — what I changed

One file, the one the plan lets me change for this: `src/effects/vignettes/q-forget.js` (142 lines). No goals file, no
plan, no layout, no library file touched.

**The cause, measured before changing anything.** `measure` on the bag and the left hand every 0.03 s across
t+1.44-1.63 and t+7.07-7.3 showed the bag's jump is not a beat of mine: it is the moment the grip's **wrist twist
runs out of range**. `model-kit.js` `twist()` clamps the forearm + wrist turn to ±1.75 rad (about 100° each way, the
line says so), and round 1 drove the palm direction through a half turn — `TOW.set(0, Math.sin(Math.PI * p),
Math.cos(Math.PI * p))` with `p = T.flip - T.back`, from facing her (+z, at the hug) to facing the bench (-z, at the
seat). Past p ≈ 0.55 the twist sits at its clamp, so the palm stops following; where p comes back down through the
clamp the palm flips to the **other** side of the fist in one frame. `hold()` puts the prop's origin at
`fistMid + palm * (FIST_HALF + r)`, so that flip threw the held bag 0.19u in a single frame — twice, at the set-down
(1.53) and at the take-up (7.2).

**The fix: the hand never asks for more than a quarter turn.**

- `TOW.set(0, -Math.sin(Math.PI * 0.5 * p), Math.cos(Math.PI * 0.5 * p))` — the palm goes from facing her (0, 0, 1)
  to facing **down** (0, -1, 0) and no further, well inside the ±100° the wrist has, so the twist never clamps and
  there is nothing to flip back.
- `p` is now driven by the beats it belongs to instead of the old `flip`/`back` pair (which crossed each other):
  `const p = Math.min(1, inOut(v, 0.9, 0.8, 2.2, 0.4) + inOut(v, 6.0, 0.4, 7.45, 0.4));` — the palm turns over for the
  set-down (0.9-1.7) and again for the reach (6.0-6.4), and turns back while she lets go (2.2-2.6) and lifts the bag
  into her arms (7.45-7.85). The timeline lost `flip` and `back` (`T = timeline(v, { s1, s2, s3, s4, s5, s6 })`).
- With the palm down, the hand aims **above** the bag instead of at its front face, so the grip radius and the two
  bench points moved with it: `RS 0.048 -> 0.175` (the palm's surface to the bag's base, i.e. up the strap to the top
  of the bag — bag3's strap loop stands 0.18u above its base), `way (0.76, 0.56, 0.32) -> (0.76, 0.40, 0.30)`,
  `seat (0.66, 0.33, 0.06) -> (0.66, 0.24, 0)`, `grab (0.66, 0.28, -0.015) -> (0.66, 0.24, 0)`. `RH` (the hug's back
  face, 0.040) and `onSeat` (the bag's keyed base on the seat) are unchanged, so the hug and the bag on the seat are
  exactly where the plan puts them.
- The take-up now eases instead of stepping: `s4: [6.3, 0.4]` and `else if (v < 7.0) AIM.copy(chest).lerp(grab, T.s4);`
  (round 1 jumped the hand's target from the chest point (0.72, 0.45, 0.26) to the grab point at 6.3, 0.33u away).
  Honest note: with that line put back, the motion check still says `none` for snaps — the arm was already stretched
  as far as it reaches at 6.3, so the step did not show in the hand. This is the plan's beat ("her hand eases down
  over the bag") made continuous, not the snap fix.
- The beat comment at the top of the file and the three comments that described the old half-turn palm were rewritten
  to match (they said the palm faces the bench and rests on the bag's front face; it now faces down and holds the bag
  by its strap). No new import, no new helper, no other number in the file touched.

## Where I left the plan, and why

Nowhere in the plan's beats, places or goals: every key time, the walk, the two bows, the head shake at 4.35-4.95,
the bag's keyed places and the catalog line are as the plan wrote them. The one thing that differs is *how* the hand
meets the bag at the bench — the plan's grip points assume the palm lies on the bag's front face, and that palm
direction is what caused the snap (a 180° turn the wrist cannot make). The hand now comes down over the bag and holds
its strap, which is how a person actually sets a handbag on a bench; the close-ups (`held.jpg`, and
`inspect --look 0.70,0.35,0.10 --from front-right --t 1.85 / 6.85 --zoom 2.5`) show the fist on the strap's loop at
both the set-down and the take-up, with the bag resting on the seat either way. All four `touches` goals still pass.

## Checks (paste the real last lines of each)

`node --check src/effects/vignettes/q-forget.js` — printed nothing.
`node scripts/scene-lint.mjs src/effects/vignettes/q-forget.js`: `## Code check: src/effects/vignettes/q-forget.js: 0 errors, 0 warnings` / `nothing found`.

`npm test`:
```
tests 91 / pass 90 / fail 0 / cancelled 0 / skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
(the one skip is "with ffmpeg: mp3 files ... # ffmpeg not installed", unrelated.)

`node scripts/check-piece-costs.mjs vignette "^q-forget$"`: `741 recipes, 0 cost mismatches`.

`check_goals` (card w1519210, goals `plans/qwen/qplans/140-wasureru/goals.json`, loop 10), last run — the snap the
watcher reported is gone and nothing else moved:
```
## All checks: 27 of 27 PASS (with motion, seat and code checks)
## Goals: 9 of 9 PASS
## The whole loop, every 0.5 s from t+0 to t+9.5 (numbers only; the T ids differ from moment to moment)
  no measured faults at any moment
## Snaps (a part that jumps in one frame; checked every 0.03333 s from t-0.5 past the loop's wrap)
  none: everything moves smoothly, through the wrap and the strokes finishing
## Motion goals: 14 of 14 PASS
## Seat goals: 4 of 4 PASS
## Code check: src/effects/vignettes/q-forget.js (scene q-forget): 0 errors, 0 warnings
```

`node scripts/motion.mjs w1519210 --goals plans/qwen/qplans/140-wasureru/goals.json` (loop 10):
`Snaps: none: everything moves smoothly, through the wrap and the strokes finishing`; `Motion goals: 6 of 6 PASS`
(incl. `PASS moves smoothly: no snaps, the loop ends where it starts`). Beat timeline held against the plan's beats:
the bag moves at 0.5-1.67 (away 0.5, down 0.24, toward the kanji 0.19 — the set-down), 2.03-2.27 (0.06, settling on
the seat) and 7-8.1 (toward you 0.46, up 0.25, right 0.18 — lifted into her arms), and never between 2.3 and 7.0, so
the bag really does sit alone on the bench while she walks away; gal2 turns 90° at 0.5-0.9, 180° at 2.4-4.3, moves
left 0.51u at 2.4-4.3, right 0.51u at 5-6.3, turns to the learner at 7.6-8.1; her left hand turns 175° and 162°
through the two travels (the palm over and back), her head tips 37° at 9.1-9.4 (the look at the bag in her arms).

## What I see in the render (each of the six views, one line each, and any fault left)

`plans/qwen/renders/140-wasureru.jpg` (front, right side, top, back-left, front-right, low front at t+1.3, 1.9, 3.4,
4.6, 7.2, 8.6) plus the inspect learner views `t1.3/t1.9/t3.4/t4.6/t7.2/t8.6-learner.jpg`:
- **front**: at 1.9 she stands bowed over the bench's left end, arm down, the bag on the seat under her hand; at 3.4
  and 4.6 she is walking away with the bag behind her on the bench (at 4.6 she has stopped and turned to the learner,
  head shaking); at 7.2 she is bent back over the bag, hand on it; at 8.6 she stands facing the learner with the bag
  in her arms.
- **right side**: the bench edge-on with the woman at its near end; the bag reads as a small shape on the seat at 1.9
  and 7.2, and as nothing at all once she has walked off (3.4-4.6) — that is the point of the card.
- **top**: the grass strip, the bench and the woman from above; her head over the bench at 1.9 and 7.2, nothing sunk.
- **back-left**: the kanji and the bench from behind with the woman between them — expected from this side; the card
  is read from the front.
- **front-right**: the walk away and back at an angle; at 7.2 her hand and the bag are clear of her body.
- **low front**: the pair of them low, the bag on the seat visible under her arm at 1.9.
- Faults left: none I would call one. The learner views answer the plan's question: a child sees a woman put her bag
  on a bench, walk away, stop and shake her head, come back and carry the bag off — and she never puts it back (the
  loop ends with the bag in her arms, where it began).

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

`node scripts/inspect.mjs w1519210 --goals plans/qwen/qplans/140-wasureru/goals.json --loop 10
--times 1.3,1.9,3.4,4.6,7.2,8.6 --out plans/qwen/renders/140-wasureru`: **9 of 9 goals PASS**, `no measured faults at
any moment` (every 0.5 s over the loop), `Bodies passing into things: none` at every measured moment. The per-thing
rest verdicts, all correct:
- `grass`: "is ground: its top is on the ground line" — it is the park's ground strip.
- `bench`: "touches T1 mesh grass" — it stands on the grass.
- `bag` while she carries it (1.3): "carried or worn by T6 model gal2" — correct; the close-ups show it in her left
  arm against her hip.
- `bag` on the seat (3.4, 4.6): "touches T2 mesh bench" — the plan's `rests` requirement, and the goal
  `the bag stays on the bench while she turns and walks away` passes at t+3 to t+4.2.
- `model gal2`: "touches T1 mesh grass" — her feet are on the ground.

Nothing is left failing. Commits: the code and the renders as `Qwen: 140b-wasureru-build round 2`, then this report as
`Qwen report: 140b-wasureru-build.md`. Not pushed (the watcher pushes).