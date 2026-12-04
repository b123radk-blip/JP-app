# Report: 032-megane-glasses-qwen4-high

## What I changed

`src/effects/vignettes/q-glasses.js` (was an empty stub): the whole scene, as the plan's beat table — an 8 s loop where
a grandpa (`actor('grandpa', ADULT * u)` at x 0.55, facing the learner) holds the glasses by their hinges in front of his
chest while the kanji jiggles blurry, lifts them with both hands to his face, wears them (`who.onEyes` every frame),
gets a white glint, nods twice, then takes them off and the kanji wobbles again. Nothing else in the repo changed except
the catalog cost line.

Rounds, each one followed by `check_goals` (loop 8), then `inspect --quick` for the last one:

1. Built the scene from the plan: `lenses` (two `G.torus` rings + bridge + end pieces) and `arms` (two thin boxes back
   to his ears) as two `solidProp`s in a group named `glasses`, sized from `who.shape().eyes`; the chest place
   `(0.56, 0.465, 0.16)` blended to the `onEyes` place by `between(v, 1.4, 2.4)`; `who.grip` on both hinges; `stage.offset`
   wobble on every stroke; `bump(v, 3.0, 0.4)` on a `burst` glint; `who.nod` 3.4-5.2. The rings sit symmetrically about
   x 0 so the group's pivot *is* the middle between the lenses, which is what `onEyes` places at his eyes, and it is
   called every frame (`out: 0.03`).
2. The grips: with the plan's `toward` (pure inward along x) the fist sat beside the end piece instead of against the
   frame and the right hand's goals failed. Changed the grip point to the middle of the hinge
   (`W3.set(sx * (hx + lx + lr) / 2, 0, 0)`) and the approach direction to front-outside
   (`W.set(-sx, 0, -0.5).normalize()`), so each palm reaches the frame from front-outside and never inside it: both
   hands 0.01-0.03u from the lenses at every grip moment.
3. `held.jpg` and the seat tiles showed the frame as a thin dark line at the learner's distance. I measured the plan's
   own numbers (`0.25 * e.apart` rings at ±`0.27 * e.apart`, `0.006 * hu` wire) with `inspect --quick`: **12 of 13 PASS,
   `FAIL the glasses show big: fails at t+0 to t+7.5 of 17 moments; t+0: shows 1% as big as the kanji (needs ≥ 3)`**.
   So I thickened and widened the frame (first `0.29 / 0.31 / 0.018`, then, see round 4, `0.33 * e.apart` at
   ±`0.32 * e.apart`, `0.022 * hu` wire, `0.011 * hu` bridge/hinges): 3%, then 4%.
4. The plan's own inspect times (`--times 0.5,2.0,3.2,6.5`) showed a FAIL `check_goals`'s 0.5 s grid cannot see:
   at t+3.2 the glint star (0.1u across, dead centre of the lens) hid 20% of the frame's pixels
   (`the lenses (1 piece): 80% visible (20% behind other things (props, labels)); shows 2%`), which is under the 3%.
   Made the glint small (`s: 0.06`) and put it on the rim above and outside the lens instead of over its middle, and
   thickened the frame a little more. Now **13 of 13 PASS at every moment inspect measures, the lenses 4%** at t+3.2.

`src/effects/vcat-qw.js`: `q-glasses`' cost `pdc('grandpa') + 4` -> `+ 3`. The built scene is 15 dc (grandpa 12 + lenses,
arms, glint); the catalog said 16 and `check-piece-costs` reported a mismatch. (The plan names no cost; the built count
is what the check compares against.)

No other files changed (`git status`: only these two plus the renders).

## Where I left the plan, and why

Three numbers deviate from the plan's words, each to satisfy one of the plan's own goals:

- the frame is bigger and thicker than the plan's `0.25 * e.apart` ring at `0.006 * hu` wire (it is `0.33 * e.apart` at
  `0.022 * hu`): I measured the plan's sizes and they give `shows 1% as big as the kanji` against a goal of 3%, and this
  is a word about something you must *see* on the face (read-from-the-seat: size the prop so the seat can see it). The rings now touch each other
  slightly in the middle, so they read a little like goggles up close; from the seat they read as round glasses.
- the glint sits on the rim, above and outside the left lens, rather than over its middle: over the middle it hid 20% of
  the frame from the seat camera at t+3.2 and failed the same `big` goal.
- the grip's `toward` has a 0.5 z component (front-outside) instead of pure inward along x, and grips the middle of the
  hinge, not the ring's outer edge; with pure inward x the right hand did not reach the ≤ 0.05u of "his right hand
  holds them too" / "his right hand brings them up too" (I could not re-measure that exact variant after the frame
  changed size, so the number is from the earlier round, not the last run).

The plan's `out: 0.02` for `onEyes` became `0.03`: the frame's tube is now thicker, and 0.03 keeps the rings' box clear
of his face ("nothing passes through him" passes at all 16 moments). The eyes goal still measures 0.02u (limit 0.035).

## Checks

- `node --check src/effects/vignettes/q-glasses.js && node --check src/effects/vcat-qw.js` — printed nothing.
- `npm test`: `ℹ tests 64 / ℹ pass 63 / ℹ fail 0 / ℹ skipped 1` (ffmpeg not installed),
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `deck n5: 855 recipes (573 words), 0 cards with no recipe yet`, `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-glasses$"`: `701 recipes, 0 cost mismatches`.
- `node scripts/orbit.mjs w1577670 --out plans/qwen/renders/032-megane-glasses-qwen4-high.jpg` — rendered.
- `node scripts/inspect.mjs w1577670 --goals plans/qwen/goals/032-megane-glasses-qwen4-high.json --loop 8 --times
  0.5,2.0,3.2,6.5 --out plans/qwen/renders/032-megane-glasses-qwen4-high` — 18 s, no fault close-ups, exit 0.
- `check_goals` (loop 8) after the last change — the Goals block below.

## Goals (last `check_goals`, loop 8)

## Goals: 13 of 13 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS he holds the glasses in front of his chest at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0.22u apart (needs ≤ 0.3)
  PASS both hands hold the glasses at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0.01u apart (needs ≤ 0.05)
  PASS his right hand holds them too (t+0 to t+1.3): 3 moments, e.g. t+0: 0.03u apart (needs ≤ 0.05)
  PASS both hands bring the glasses up (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0.01u apart (needs ≤ 0.05)
  PASS his right hand brings them up too (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0.03u apart (needs ≤ 0.05)
  PASS the lenses sit right in front of his eyes (t+2.6 to t+5.5): 6 moments, e.g. t+3: 0.02u apart (needs ≤ 0.035)
  PASS his hands are down while he wears them (t+3.2 to t+5): 4 moments, e.g. t+3.5: 0.35u apart (needs ≥ 0.15)
  PASS his right hand is down too (t+3.2 to t+5): 4 moments, e.g. t+3.5: 0.35u apart (needs ≥ 0.15)
  PASS both hands take the glasses off (t+6 to t+6.9): 2 moments, e.g. t+6: 0.01u apart (needs ≤ 0.05)
  PASS nothing passes through him (lenses and arms outside his face and head, hands never inside the glasses): 16 moments, e.g. t+0: nothing passes into it
  PASS the learner sees him: 16 moments, e.g. t+0: 90% visible (needs ≥ 85)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the glasses show big: 16 moments, e.g. t+0: shows 4% as big as the kanji (needs ≥ 3)

The last full inspect (`--times 0.5,2.0,3.2,6.5`) agrees: `## Goals: 13 of 13 PASS`, and `the glasses show big` at
t+0.5 / t+2 / t+3.2 / t+6.5 each `shows 4% as big as the kanji` (at t+3.2 the lenses are 97% visible, 3% behind the
glint).

## What I see in the render

- front (t+0.5, t+1.5): the grandpa right of the kanji, the black frame held in both hands in front of his chest, lenses
  toward the learner; at t+1.5 they are already up at his face with both hands on the hinges.
- right side: the frame edge-on (a short dark line) and his arms out; the glint's light behind him. Review angle, not a fault.
- top: the hat and the frame from above as a dark ring with his two hands either side — expected, nothing hidden.
- back-left: him from behind at the kanji, the glasses not visible from there (they are on the far side of his face) — fine.
- front-right: the clearest read: both hands, the frame and the kanji 眼鏡 all in one line.
- low front: him from below, the frame at chest height clearly a pair of round glasses.
- No fault I can see in any of the six. `held.jpg` (front, left, right at t+0.5): the palms rest against the outside of
  the two hinges, the temples point back, the fists are not round the frame; from the right the hands and frame line up
  behind his hand, which is just the side view. `overview.jpg` learner tiles t+0.5 / t+2 / t+3.2 / t+6.5: holding at the
  chest, lifting to the face, worn with a small white sparkle on his left lens's rim, and back in his hands. A child
  would read "old man puts on his glasses and sees better" — the kanji is the only thing that changes (it stops
  wobbling), which is the plan's point.

## Inspection

POSSIBLE FAULTS (last run): none — `The whole loop, every 0.5 s from t+0 to t+7.5` says `no measured faults at any
moment`, and no moment's section lists one. What it does report, and why it is fine:

- `T1 model grandpa: touches the ground line` — he stands on the ground.
- `T2 mesh lenses / T3 mesh arms: is on T1 model grandpa (worn or held)` — the glasses are his; `held.jpg` and the seat
  tiles show the contact is right in both phases.
- `T4 mesh white #ffffff: in the air on purpose (an effect: a star, a heart)` — the glint, a kit burst; the plan asks for
  it on his lens at t+3.0 to t+3.4.
- Bodies passing into things: `none` at every moment.
- Learner's seat: grandpa 90-93% visible (the rest behind the lenses and the glint), the kanji 100% visible, nobody
  partly out of the picture.
## Round 2

Opus's one fix (F1): the head jumped at the loop wrap. In `src/effects/vignettes/q-glasses.js`, `megane()`'s `step()`, the
squint stayed 0 from v 2.2 to the end of the loop, so at v 7.99 -> 0 the head snapped from straight ahead to `sq = 1`
(`pre`): about 0.3 rad toward the kanji plus 0.1 rad forward in one frame. Exactly the suggested edit:

```js
const sq = pre ? 1 : Math.max(1 - between(v, 1.4, 2.2), between(v, 7.0, 7.8));
```

so while he holds the glasses at his chest and the kanji wobbles again (the plan's 7.0-8.0 beat) the squint eases back in,
and at v -> 8 it equals `between(8, 7.0, 7.8) = 1`, the same as `pre`. I only reworded the comment above that line and the
header's `7.0-8.0` line to say the squint comes back; no other number changed, and no other file changed
(`git status`: only `src/effects/vignettes/q-glasses.js`; the renders came out byte-identical).

Checked, in this order:

- `node --check src/effects/vignettes/q-glasses.js` — printed nothing.
- The head at the wrap, before and after: `measure w1577670 --t 0.05,7.95 --what "grandpa head"` now gives
  `t+0.05  grandpa head (middle): [0.57, 0.74, -0.07]` and `t+7.95  grandpa head (middle): [0.57, 0.74, -0.07]` — the same
  point. `inspect --look T1 --from top --t 0.05` and `--t 7.95` (`look-T1-top-t0.05.jpg`, `look-T1-top-t7.95.jpg`) show the
  hat and head turned the same way in both, which is what Opus asked for.
- `npm test`: `tests 64 / pass 63 / fail 0 / skipped 1` (ffmpeg not installed), `content check ok: 855 cards`,
  `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-glasses$"`: `701 recipes, 0 cost mismatches`.
- `node scripts/orbit.mjs w1577670 --out plans/qwen/renders/032-megane-glasses-qwen4-high.jpg` — rendered; the six views
  are the same as round 1 (front: the frame in both hands at his chest, the head tipped toward the kanji; right side: the
  frame edge-on; top: the frame and his hands from above; back-left: him from behind, the glasses on the far side of his
  face; front-right: both hands, frame and 眼鏡 in one line; low front: the round frame at chest height). No fault.
- `node scripts/inspect.mjs w1577670 --goals plans/qwen/goals/032-megane-glasses-qwen4-high.json --loop 8 --times
  0.5,2.0,3.2,6.5 --out plans/qwen/renders/032-megane-glasses-qwen4-high` — exit 0, `no measured faults at any moment`,
  `no fault close-ups: no measured faults`.

Goals of that last run, real lines:

## Goals: 13 of 13 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS he holds the glasses in front of his chest at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0.22u apart (needs ≤ 0.3)
  PASS both hands hold the glasses at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0.01u apart (needs ≤ 0.05)
  PASS his right hand holds them too (t+0 to t+1.3): 3 moments, e.g. t+0: 0.03u apart (needs ≤ 0.05)
  PASS both hands bring the glasses up (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0.01u apart (needs ≤ 0.05)
  PASS his right hand brings them up too (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0.03u apart (needs ≤ 0.05)
  PASS the lenses sit right in front of his eyes (t+2.6 to t+5.5): 7 moments, e.g. t+3: 0.02u apart (needs ≤ 0.035)
  PASS his hands are down while he wears them (t+3.2 to t+5): 5 moments, e.g. t+3.5: 0.35u apart (needs ≥ 0.15)
  PASS his right hand is down too (t+3.2 to t+5): 5 moments, e.g. t+3.5: 0.35u apart (needs ≥ 0.15)
  PASS both hands take the glasses off (t+6 to t+6.9): 2 moments, e.g. t+6: 0.01u apart (needs ≤ 0.05)
  PASS nothing passes through him (lenses and arms outside his face and head, hands never inside the glasses): 17 moments, e.g. t+0: nothing passes into it
  PASS the learner sees him: 17 moments, e.g. t+0: 90% visible (needs ≥ 85)
  PASS the learner sees the kanji: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the glasses show big: 17 moments, e.g. t+0: shows 4% as big as the kanji (needs ≥ 3)

13 of 13 PASS (was 13 of 13 in round 1 as well; `check_goals` with loop 8 after the edit agrees, and its whole-loop list
says `no measured faults at any moment`).
