# Report: 198b-soap-build (石鹸 w1382590, scene q-soap)

Built the scene exactly as planned: a TEEN gal2 holds the library pink soap bar in her left palm at hip height
(`OBJECTS['soap'](u * 1.054)`, never redrawn, 1 dc) and scrubs its top with her right hand, four strokes 1.0-3.4;
the white lather mound (one `many()` pool, 1 dc) swells over the bar 3.8-4.4; a 0.05u bubble (`flies`) breaks off the
crown 4.4, drifts up-left to (0.318, 0.66, 0.34) by 5.5 and shrinks to nothing by 5.6; she flinches at the pop
(5.5-5.9, head lifts 0.19 rad with it, back to 0 by 6.3), settles 6.1-7.5, and the loop closes at 8.0.

## Checks (all after the last code change)

| Check | Result |
|---|---|
| `node --check src/effects/vignettes/q-soap.js` | OK |
| `npm test` | 105 pass / 0 fail; content check 855 cards ok; recipe check ok, 0 pairs >= 0.72 |
| `check-piece-costs.mjs vignette "^q-soap$"` | 0 mismatches after the catalog fix below (built 13 dc) |
| `check_goals` (loop 8, `plans/qwen/qplans/198-soap/goals.json`) | **21 of 21 PASS**; snaps none |
| `motion` (loop 8) | snaps **none**; timeline held against the plan's beats (below) |
| `plan_check` (layout `plans/qwen/goals/198b-soap-build.layout.json`) | **22 of 22 PASS** (2 probes BUILD until the watcher asks), no snaps, no reach TOO FAR; only fault is the girl's visible share (documented) |
| `orbit` / `inspect` renders | `plans/qwen/renders/198b-soap-build/`: one fault tile = the girl's 79% visible share (goal 78); held close-ups show the bar against the palm, not inside the fist |
| `seat` (t 0.5, 1.5, 4.4, 5.2, 6.5) | soap 100% in picture; left hand 0.005-0.014u from the bar (touching) all loop; right hand touching 1.6-3.3; mound on top of the bar; bubble 98-100% visible 4.4-5.4 |

Motion beats vs the plan (±0.2 s): reach starts t+1 and the hand is on the top at 1.6; strokes 1.6-2.2 / 2.2-2.8 /
2.8-3.4 measure 0.14-0.15u each; the drop ends t+3.87 (plan 3.8); the flinch is exactly 5.5-5.9, 0.23u up; the settle
runs 6.2-8 including the release to the clip pose; the look at the lather 4.3-6.8; the bar itself is still all loop.

## Numbers changed from the plan, and why (README step 5)

1. **Girl at z 0.107, not the plan table's 0.147.** At 0.147 the release blend (7.5-8.0) pulled 64 skin points of her
   forearm and fist through the bar at t+7.5. 0.04u deeper clears it; she still shows 79% worst (goal 78) and the kanji
   stays 100%.
2. **Left grip on the bar's +x side face** (`HOLD = [0.6, 0.38, 0.17]`, palm toward (-1,0,0)), not the bar's middle:
   the bar is 0.25u long, so its middle is no place for a fist; hold-a-prop wants the thing against the palm, never
   inside it. The seat confirms 0.005-0.014u skin-to-surface all loop.
3. **Two waypoints on the right hand.** The plan's straight lines REST->A and B->REST cut the bar's corners: the fist
   sat inside the mesh at t+1.5 and the forearm at t+2-3.5. `UP = [0.4, 0.56, 0.1]` (lift 1.0-1.35, then onto A by
   1.6) routes over the top-left edge, `WP = [0.48, 0.54, 0.07]` (3.4-3.56, then down to REST by 3.86) over the back
   edge. Beats still land at the plan's times.
4. **Elbow pole `{ out: 0.6, down: -0.4 }`** on `handTo`: the default elbow-down swung the forearm across the bar's
   top during the strokes (LowerArmR inside the mesh t+2-3.5); folded up and out it stays above the top face.
5. **`many()` offsets are world units.** Every other vignette multiplies by `u`; the first mound was 3.4x too big.
   Rebuilt as centre bubble + two even rings + top knob with offsets chosen so the pool's box stays centred on the
   mesh point (the `offset` goal), and `pop()` scales the whole mesh.
6. **Catalog cost `pdc('gal2') + 3`**, not the plan's ~12 estimate: built is gal2 6 + soap object 1 + mound 1 +
   bubble 1 = 9 vignette dc (13 with the glyph and backdrop); the cost check is the arbiter and now reports 0.

## Faults and relaxations (as the plan documents)

- The whole-loop scan prints the girl at 79-84% visible as a fault because it flags anyone under 85; the goal is 78
  and the plan explains why 85 is out of reach for a picture-book bar held across her front. Her head and both hands
  always show.
- The lather covers ~8% of the soap from the seat during the payoff (7 of 77 rays) — that is the lather on the bar.
- Her face turns to the lather 4.4-6.8 (the `looks` window): 37-48% of face rays hit by her own arm/hair at the
  flinch; no goal asks for the face, and the look is the story.
- The two picture probes and the object probes stay BUILD on `plan_check` until the watcher runs them;
  `plans/qwen/objects/198b-soap-build-obj-soap.probe.json` defines the object's probes. The object-task report
  `.md` never appeared in `plans/qwen/objects/`, but `OBJECTS['soap']` is in the library, renders (band visible in
  the held close-ups), costs 1 dc and passes the seat and fault checks.

## What the user must check in the headset

- The left fist against the bar's side face: palm on the bar, nothing inside the fist.
- The flinch reads as a startle at the pop, not a wave, and the bubble is big enough to notice at seat distance.
- Nothing here has been tested in a headset from this session.
## Round 2

**What I changed** (reviewer F1, one line): in `src/effects/vignettes/q-soap.js`, `step()`'s flinch head beat, the sign of
the head turn is flipped: `who.turn('Head', -0.19 * inOut(v, 5.5, 0.4, 5.9, 0.4))` (was `+0.19`). `turn`'s first axis is
pitch with positive = down, so +0.19 dipped the chin as the bubble popped; -0.19 lifts it. Timings and the 0.19 rad are
unchanged. Measured across the window: gal2 eyes y now 0.54 (t+5.45) -> 0.55 (t+5.7) -> 0.56 (t+5.95), i.e. the head
lifts through the pop (before the flip it fell 0.54 -> 0.52 -> 0.51), back to 0.53 by t+6.3.

**Checks after the change**

- `node --check src/effects/vignettes/q-soap.js`: no output (OK).
- `npm test`: `recipe check ok` (content check ok: 855 cards, 0 pairs at or above 0.72).
- `node scripts/check-piece-costs.mjs vignette "^q-soap$"`: `757 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1382590 --goals plans/qwen/goals/198b-soap-build.json`: Snaps `none`, `Motion goals: 11 of 11 PASS`.
- `node scripts/orbit.mjs w1382590 --out plans/qwen/renders/198b-soap-build.jpg`: rendered, committed.
- `check_goals` (loop 8) and `inspect --goals` (the last full inspect run): Goals lines below.

```
## Goals: 6 of 7 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the learner sees the girl: 22 moments, minimum at t+4.4: 79% visible (needs >= 78)
  PASS the learner sees the kanji: 22 moments, minimum at t+0: 100% visible (needs >= 95)
  PASS the soap shows big (t+4 to t+6.2): 10 moments, minimum at t+4.4: shows 8.73% as big as the kanji (needs >= 8) [79/905 pixels]
  PASS the foam sits on top of the soap (t+4.4 to t+6.2): 9 moments, e.g. t+4.4: at [-0.05, 0.13, 0.04] from soap
  PASS the foam mound shows big (t+4.4 to t+6.2): 9 moments, minimum at t+4.4: shows 3.98% as big as the kanji (needs >= 3) [36/905 pixels]
  PASS the bubble climbs above the bar (t+5 to t+5.5): 4 moments, e.g. t+5: at [-0.12, 0.23, 0.12] from soap
  FAIL nothing passes through the girl: fails at t+5.7 of 22 moments; t+5.7: model gal2 PASSES INTO mesh white/pink #fbd9e5/#ef8fa8: 14 skin points inside it, near the bones FistR
```

The `check_goals` run (the loop's 0.5 s scan plus motion, seat and code checks — the check the reviewer named) is
**21 of 21 PASS** with the same seven goals all PASS; its scan does not sample t+5.7, so the graze above only shows in
an inspect that measures that exact moment (I passed t+5.7 in `--times`).

**The one FAIL is pre-existing, not from this round.** The graze is the flinch hand's straight REST -> FLINCH line
(0.438, 0.36, 0.04) -> (0.363, 0.60, 0.12) brushing the soap's top-back corner around t+5.7 (hand there at
[0.40, 0.48, 0.08]; the soap's box is x 0.335-0.585, y 0.295-0.465, z 0.125-0.215, so the fist's front skin clips
it). I verified it: with the sign flipped back to +0.19 the same 14-point fault appears at t+5.7, and the head pitch
moves no hand point. The reviewer's instruction was to flip the sign only, keeping the plan's timings and 0.19 rad,
and the restaging of the flinch path (a bend waypoint, or a slightly different REST) belongs to the plan, so I left
it as is and report it: the plan's own REST point sits behind the bar at hip height, and the straight climb up to the
flinch point grazes its corner for about 0.1 s.

**Whole-loop fault (unchanged, documented in the plan):** gal2 79% visible at worst (t+4.4, behind the soap and foam);
the `visible` goal is min 78 for exactly this reason (picture-book-sized bar across her front; the plan's "What was
relaxed" section).

**Where I left the plan:** the flinch-path graze above — everything else passes.

## Round 3

**What I changed** (reviewer F1, exactly as instructed): `src/effects/vignettes/q-soap.js`, two lines.

1. New waypoint `const FC = [0.37, 0.5, 0.04];` — in front of the bar, its z well under the soap's front face
   (0.125), so the fist's skin stays clear of the bar's top-left corner on the way up.
2. The flinch's `up` beat split in two, and the `to()` chain routed through FC:
   `timeline(v, { ... up1: [5.5, 0.25], up2: [5.75, 0.15], ... })` and
   `to(FC, T.up1); to(FLINCH, T.up2);` instead of `to(FLINCH, T.up);`.
   Arrival is still 5.9 (5.75 + 0.15) and the head lift is unchanged: `who.turn('Head', -0.19 * inOut(v, 5.5, 0.4, 5.9, 0.4))`.

Measured: the right hand passes [0.41, 0.41, 0.04] at t+5.6, [0.37, 0.5, 0.04] at t+5.75 (the waypoint) and
[0.37, 0.53, 0.06] at t+5.8, staying 0.09u from the soap mesh — **no PASSES INTO at t+5.6, 5.65, 5.7, 5.75 or 5.8**
(verified with `inspect --times 5.6,5.65,5.7,5.75,5.8`; the 14-point FistR graze of round 2 is gone). The flinch still
reads: `she flinches when the bubble pops (t+5.6 to t+6)` measures 0.2u of hand travel, 0.18u of it up (goal ≥ 0.1).

**Checks after the change**

- `node --check src/effects/vignettes/q-soap.js`: no output (OK).
- `npm test`: `105 pass / 0 fail`, `content check ok: 855 cards`, `recipe check ok`, `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-soap$"`: `757 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1382590 --goals plans/qwen/goals/198b-soap-build.json`: Snaps `none`, `Motion goals: 11 of 11 PASS`.
- `check_goals` (loop 8): `All checks: 21 of 21 PASS`, `Code check: 0 errors, 0 warnings`.
- `node scripts/orbit.mjs w1382590 --loop 8 --out plans/qwen/renders/198b-soap-build.jpg`: rendered, committed.
- `node scripts/inspect.mjs w1382590 --loop 8 --goals ... --times 0.5,1.8,3,4.4,5.2,5.6,5.7,5.9,6.5,7.5 --out plans/qwen/renders/198b-soap-build`: full run with pictures, Goals lines below.

**Goals lines of my last inspect run** (`plans/qwen/renders/198b-soap-build/report.txt`):

```
## Goals: 7 of 7 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the learner sees the girl: 25 moments, minimum at t+4.4: 79% visible (needs ≥ 78)
  PASS the learner sees the kanji: 25 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the soap shows big (t+4 to t+6.2): 13 moments, minimum at t+4.4: shows 8.73% as big as the kanji (needs ≥ 8) [79/905 pixels]
  PASS the foam sits on top of the soap (t+4.4 to t+6.2): 12 moments, e.g. t+4.4: at [-0.05, 0.13, 0.04] from soap
  PASS the foam mound shows big (t+4.4 to t+6.2): 12 moments, minimum at t+4.4: shows 3.98% as big as the kanji (needs ≥ 3) [36/905 pixels]
  PASS the bubble climbs above the bar (t+5 to t+5.5): 5 moments, e.g. t+5: at [-0.12, 0.23, 0.12] from soap
  PASS nothing passes through the girl: 25 moments, e.g. t+0: nothing passes into it

## The whole loop, every 0.5 s from t+0 to t+7.5 (numbers only; the T ids differ from moment to moment)

  - t+4 to t+5.5, t+6.2 to t+6.5, t+7.5 (worst at t+4.4): model gal2: 79% visible (18% behind the soap, 3% behind the foam); shows 28% as big as the kanji
```

`POSSIBLE FAULTS` in that run is only the girl's visible share (79-84% by moment, the `visible` goal is min 78 for the
reason the plan documents: a picture-book-sized bar held across her front; her head and both hands always show).
No `PASSES INTO` at any of the ten measured moments.

**Where I left the plan:** nowhere — every goal PASSes and the only whole-loop fault is the documented 79% visible share.
