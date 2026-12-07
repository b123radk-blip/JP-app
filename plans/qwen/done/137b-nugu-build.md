# Report: 137b-nugu-build

Card w1416400 (脱ぐ), new scene `q-take-off`, loop 7 s. Built from `plans/qwen/queue/137b-nugu-build.md`, the plan's
goals `plans/qwen/qplans/137-nugu/goals.json` and its layout. **20 of 21 goals PASS**; the one FAIL is `clear`, which
the plan pre-declared and told me to judge by hand (below).

## What I changed

- **`src/effects/vignettes/q-take-off.js`** (was a stub): the scene, as the plan's Code section says. A `guy2` at ADULT
  height at x 0.50, z 0.10, facing the learner; `who.pose('Idle', t)` then `who.alive(v, { loop: 7, seed: 5,
  glanceK: 0 })` every frame; `who.bow(0.06 * inOut(v, 2.3, 0.4, 3.9, 0.4))`; the straw hat built from the plan's
  `solidProp` kit shapes sized from his measured head (`r = who.headR(0.14) + 0.012`, `brim = 1.45 * r`,
  `ch = 0.13 * hu`), named `sun-hat`, never resized; worn with `who.wear(onHead, group, 0.137)` on a helper
  `Object3D` (the q-hat-wind pattern) eased against the keyed path over the ramps `1 - inOut(v, 1.4, 0.35, 5.0, 0.3)`;
  `who.grip('R', hatBrimEdge, UP_IN, 0.02 * u, inOut(v, 0.7, 0.4, 5.4, 0.4))` with `hatBrimEdge` = the hat's live place
  0.19u toward −x, then `who.hold(hat, 'R', group, 0.02 * u)`; the hat's own place is the plan's key path.
  Two helpers the plan did not name and I had to write, because the plan gives a keyed path and the repo has no key
  walker I could import: a module-level `KEYS` array (the layout's keys, verbatim apart from the two numbers below)
  and a local `walk(keys, v)` that eases each leg with a smoothstep — copied from `q-polish2.js`, which does the same
  for its own keys. `pre` shows v = 0 (the plan: nothing moves while the strokes draw).
- **`src/effects/vcat-qw.js`**: the catalog line, `VM(pdc('guy2') + 1, '脱ぐ (guy2): …', ['guy2'])`. The plan said
  `pdc(2)` for the hat; the built hat is one merged `solidProp` mesh (brim + crown + band in one draw call), so `+1`
  is what `check-piece-costs` measures (`+2` gave `built 11, declared 12`). Listing the model there is also what makes
  the card load at all: with the old stub line (`[]`) the model was not preloaded and the scene died at build time with
  `Cannot read properties of null (reading 'getWorldPosition')` from `who.headR`.
- Renders: `plans/qwen/renders/137-nugu.jpg` (orbit) and `plans/qwen/renders/137-nugu/` (inspect).

### Numbers I changed, and why (measured, not guessed)

1. **Every y in the hat's keys is 0.02 up** (0.88 → 0.90 worn, 0.93 → 0.97 at 1.8, 0.52 → 0.54 fanning, and so on).
   `measure` at t+1.0 and `held.jpg` show the seat `wear` really gives on this head: the brim's underside at y 0.90, not
   the plan's 0.88 (the plan's keys came from the blockout's stand-in hat). With the plan's numbers the hat rose only
   0.02-0.04u off his head and `he takes the hat off his head` FAILed; the +0.02 keeps the plan's *shape* and the 1.8
   key 0.02 higher still (0.97, not 0.95) because the −6° roll makes the measured rise come out short: at 0.95 it
   measured 0.04, at 0.97 it measures 0.06 (≥ 0.05). Tried 0.99 too: 0.08, more than the plan's "up 0.05".
2. **Nothing else.** I tried two other fixes for the `clear` fault and both were worse, so I put them back (details
   under "Where I left the plan").

## Where I left the plan, and why

The plan's **Code** section and its **Timing** section disagree about the hand while he fans, and neither can hold the
brim's edge:

- Code: `hatBrimEdge` = the hat's live place **+ 0.19u toward −x** ("its brim edge on his right side").
- Timing: "his hand stays at **(0.24, 0.495, 0.21)** under the brim" while the hat is at (0.26, 0.52, 0.20) — that is
  the hat's middle 0.02u to its right, not its edge.

The built hat's brim is **0.50u across** (radius 0.25u), not objects.json's 0.38: the plan's kit-shape rule sizes the
brim from his *real* head (`headR(0.14)` = 0.178 heights here; the head and hair measure 0.29 wide, 0.32 deep), and the
plan forbids resizing it afterwards (`fits` measures it as it is — it covers 100% at r = 0.137). So the brim's edge is
0.25u from the hat's middle, and his right shoulder is at x 0.42 with a 0.28u arm (inspect, t+3.4: "right hand …
nearest own body part right shoulder **0.28u** away"). At the head the edge is 0.33u from the shoulder (the plan's own
number, inside the arm — the grab works); at fan height it is 0.35u+, past the arm. The hand therefore stops short of
the 0.19u target and ends up **under the brim**, 0.02u from its surface, which is exactly the plan's Timing hand.

I kept the plan's numbers (0.19) because every alternative measured worse:

- **fan height 0.54 → 0.62** (so the whole arm stays below the brim's plane, since his shoulder at y 0.55 is level
  with the brim at 0.54): `his bare face shows` FAILed (the hat covers his face: 40-56% against 60), the right hand
  **jumped 0.47u in one frame** at t+0.83-0.87 and t+5.57 (the IK target crossing the reach limit), and `SUNK INTO`
  came back at t+1-1.5 and t+5.5.
- **EDGE 0.19 → 0.03** (the plan's Timing hand): the same 0.47u hand jump (the target lands over his head during the
  grab), `touches` FAILed by 0.001-0.003u, and `SUNK INTO` at t+1-1.5 / t+5.5.

So the scene stands on the plan's numbers, with `clear` failing as the plan expected. What is left for Opus: this
model's arm cannot reach the brim's edge of a hat that fits its head at chest height, so the fan is held from under
the brim near the hat's middle, and the arm is straight (0.28u, its full length) toward a target 0.16u further out.

## Checks (the real last lines)

- `node --check src/effects/vignettes/q-take-off.js`, `node --check src/effects/vcat-qw.js`: no output.
- `npm test`: `ℹ tests 91 / ℹ pass 90 / ℹ fail 0 / ℹ skipped 1`, `content check ok: 855 cards …`, `recipe check ok`
  (no `FAILED`).
- `node scripts/check-piece-costs.mjs vignette "^q-take-off$"`: `741 recipes, 0 cost mismatches`.
- `check_goals` / `inspect --goals` (last run, loop 7): **`## Goals: 5 of 6 PASS`** —
  - PASS the straw hat shows big (22% of the kanji at t+0, needs ≥ 8)
  - PASS wear-head: it fits the head (t+5.4-6.6): covers 100% of the head and hair, 0.02u off-centre
  - PASS the hat is off his head and held to his left (t+1.9-3.9): [-0.18, 0.12, 0.33] from his head's middle
  - **FAIL nothing passes through the man**: t+1.5 `SUNK INTO model guy2 (gap -0.04u)`; t+3 `PASSES INTO mesh
    sun-hat: 5 skin points inside it, near the bones UpperArmR`
  - PASS the learner sees the man (99%), PASS the learner sees the kanji (100%)
  - Motion goals 13 of 13 PASS; seat goals 2 of 2 PASS (`touches`: touching, 76-114 of 475 skin points within 0.01u;
    `sees guy2 eyes` 75% while he fans); code check 0 errors, 0 warnings; **Snaps: none**.
- `node scripts/motion.mjs w1416400` (tool, loop 7): Snaps `none`; the beats against the plan's list —
  hand up 0.7-1.1 (plan: the hand to the brim, the grip on by 1.1); the hat off and down 1.43-2.6 (plan: off by 1.8,
  down to fan height by 2.3, measured up 0.06 in 1.4-1.8); the four fan strokes 2.3-3.9 (each goal PASS, 0.04 left /
  right); the hand back up 3.9-4.63 and the hat up 3.6-4.67 (plan: over his head by 4.3); the hat down 4.3-4.7
  (goal: down 0.1); "moves back where it started" 5.03-5.27 (plan: `wear` seats it by 5.2); the hand drops
  5.4-5.8 (plan: lets go by 5.8); nothing after 5.8 and the loop closes (rest 5.9-7.0).
- `seat` at 0.6, 1.8, 2.6, 3.4, 4.9: the hat shows 26-32% of the kanji's height and 9-11% of its box area at every
  moment (the `big` goal needs 8); it is 90-94% visible while he fans, 75-78% while worn; `guy2 eyes` 74-76%;
  the hand is `touching` (0.00-0.01u) from 2.4 to 3.8 and 0.004u at 4.9; the man overlaps the kanji's box by 8-9% of
  his own at fan height and is still 92% visible.
- `node scripts/orbit.mjs w1416400 --times 1.8,2.6,3.4 --out plans/qwen/renders/137-nugu.jpg` and
  `node scripts/inspect.mjs w1416400 --goals … --loop 7 --times 0.6,1.8,2.6,3.4,4.9 --out plans/qwen/renders/137-nugu`.

## What I see in the render (six views, one line each)

- **front**: t+1.8 the hat is above his head with his right arm up beside it and his face bare; t+2.6 and t+3.4 the hat
  is out at his right at chest height, tilted, his forearm under its brim; nothing floats or sinks.
- **right side**: the man edge-on; the hat's brim reads as a disc with the crown above it, its edge past his chest.
- **top**: the flat brim disc with the round crown and the dark band in the middle — it reads as a hat from above.
- **back-left**: the hat held out at his right, the brim's far side clear of his body.
- **front-right**: the hat in front of his chest with his hand under the brim; his face and eyes clear of it.
- **low front**: the hat above the man's shoulders, his bare head below it; the kanji and the label are not covered.

Left in the render: the two faults inspect measures (below). Nothing else looks wrong in any view.

## Inspection (the POSSIBLE FAULTS lines of the last run)

- `T2 mesh sun-hat: SUNK INTO T1 model guy2 (gap -0.04u)` — at **t+1.5 only**. The hat is midway through lifting off:
  its brim's underside is at 0.93 while his hair reaches 0.94, so the brim is still 0.04u inside his hair. Any lift-off
  passes the brim through the hair for the first frames; by t+1.8 (the plan's payoff) the hat is clear (0.94 above his
  head) and at t+0 / t+5.5-6.5 the hat is *worn* and inspect lists it as his, not as a fault. Left as it is.
- `T1 model guy2 PASSES INTO T2 mesh sun-hat: 5 skin points inside it, near the bones UpperArmR` — at **t+3**. This is
  the `clear` goal the plan pre-declared ("It is the fist and forearm against the brim while he holds the hat … judge
  this one by hand"). Judged by hand on `faults.jpg` (t+3 from front and right), `held.jpg` and two close-ups
  (`--look 0.2,0.55,0.15 --from front-right --t 2.6`, `--look 0.25,0.55,0.1 --from front --t 3.4`): the fist rests
  **under** the brim (0.02u from its surface, `seat` says touching) and nowhere near the crown (the fist is at y 0.50,
  the brim's underside at 0.52, the crown's top at 0.67), so it is not "the fist inside the crown" the plan warns
  about. What pokes in is the *upper arm*: his shoulder (y 0.55) sits level with the brim's plane (0.54) and inside the
  brim's 0.25u radius, so the arm crosses that plane on its way out to the hand — a few points of a thin disc, hidden
  behind the brim in the picture. The plan's own instruction for this case ("move hatBrimEdge out") cannot help: the
  brim's edge is already out of the arm's reach (see "Where I left the plan"). Left as it is, for Opus.
- The whole-loop list also has `T2 mesh sun-hat: FLOATS ABOVE T1 model guy2 (gap 0.03-0.05u)` at t+1.8 and t+4.5. That
  is the hat in his hand, in the air, exactly where the plan's path puts it (1.8 is the plan's payoff: "the hat is off
  his head"; 4.5 is it coming down onto his head); inspect does not see the hand as holding it because the hat is not
  parented to the actor. Not a fault I can remove without putting the hat back on his head.
## Round 2

The watcher sent one FAIL back (`clear`, "nothing passes through the man": t+1.5 `SUNK INTO`, t+3 `PASSES INTO mesh
sun-hat, 5 skin points near UpperArmR`). Both are fixed with numbers inside the code the plan gave me; **21 of 21 goals
now PASS and the whole-loop scan has no fault at all.** Only `src/effects/vignettes/q-take-off.js` changed.

### What I changed, and the numbers behind each

1. **`who.wear(onHead, group, 0.137, { sink: 0.04 })`** — the hat sits 0.04 heights (0.036u) below the seat `wear()`
   picks by itself, i.e. the brim's underside is at y **0.85** instead of 0.90 (measured: `measure --what "guy2 top of
   the head,sun-hat"` at t+0.6: head top 0.94, hat bottom 0.90 before, 0.85 after). Why this fixes t+1.5: inspect only
   exempts a thing from "sunk into" when it can read it as **worn**, and it reads a hat as worn only when at least 8 head
   and hair points are above the brim's plane. I measured that with a throwaway copy of `scripts/lib/inspect-page.mjs`
   (in `.cache`, since scripts/ is put back and I never edit it): at t+1.0 `above` = 45 (exempt) but at t+1.2 / t+1.5
   `above` = **2 / 4** — with the brim at the very top of his head there is no head left above it, so the hat was not
   "worn" and its solid brim disc counted as sunk into his hair while he lifted it off. Sinking the seat puts the brim
   at the top of his forehead: 100% cover, 0u off-centre (the `fits` goal still PASSes, `0.01u off-centre`), and no
   fault. It also looks right now — `held.jpg` shows the brim at brow level with the crown over the top of the head,
   not perched on it. The rim radius stays the plan's 0.137 and the hat is never resized.
2. **The hat's worn and settle keys follow that seat** (`KEYS`: 0.90 → 0.85 at t 0 / 1.4 / 5.2 / 7, the lift key 1.8
   0.97 → 0.95, the settle key 4.7 0.92 → 0.90), so the path starts and ends where the hat really sits. Measured effect:
   `he takes the hat off his head` is now up **0.07** (was 0.09, the plan asks 0.05), `comes down onto the head` down
   0.12 (needs ≥ 0.08), and the t+4.5 `FLOATS ABOVE (0.03u)` fault is gone too.
3. **The fan sits 0.04 further out and toward the learner**: the fan keys are `(0.22, 0.54, 0.24)` back / `(0.18, 0.54,
   0.25)` out instead of the plan's `(0.26, 0.52, 0.20)` / `(0.22, 0.52, 0.21)`. Why: the fault's 5 points are on
   `UpperArmR`, and the brim is a solid disc — a point counts as inside only where the ray's crossings are odd both
   ways, which for this hat is the annulus between the crown's radius (0.172u) and the brim's radius (0.25u). His right
   shoulder is at (0.42, 0.54, 0.03): 0.24u from the hat's middle at x 0.26, z 0.20 — inside that annulus, and at the
   brim's own height. Moving the hat 0.04 toward −x and +z puts the shoulder 0.31u out (clear of the 0.25 brim) and the
   rest of the arm inside the crown's shadow. The plan's own instruction for this case is to move the grip point out;
   I moved the hat instead, because the arm starts at the shoulder and no grip point can move the shoulder. The
   `offset` goal still holds (the hat is at [-0.18, 0.12, 0.33] from his head's middle, inside its [-0.35, -0.08]; the
   widest stroke reaches -0.34), the four fan strokes still measure 0.04 left / right, and `touches` got better: 139-176
   of 475 skin points within 0.01u (was 76).
4. Nothing else: the beats, the grip (`EDGE` 0.19, `UP_IN`), the bow, `alive`, the ramp and the catalog line are as in
   round 1. Comments at the top of the file and above `KEYS` updated to the numbers above.

### Checks (the real last lines, after the last edit)

- `node --check src/effects/vignettes/q-take-off.js`: no output. `node scripts/scene-lint.mjs w1416400`: `0 errors, 0 warnings`.
- `npm test`: `ℹ pass 90 / ℹ fail 0 / ℹ skipped 1`, `content check ok: 855 cards …`, `0 pair(s) at or above 0.72`,
  `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-take-off$"`: `741 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1416400 --goals …`: `Snaps: none`, 13 of 13 motion goals PASS; the beats are the plan's
  (hand up 0.7-1.1, hat off and down 1.43-2.6, four fan strokes 2.3-3.9, hat up 3.6-4.67, down 4.3-4.7, seated
  4.83-5.27, hand down 4.7-5.8, rest to 7).
- `seat` at 0.6, 1.8, 2.6, 3.4, 4.9: the hat 26-32% of the kanji's height, `guy2 right hand to sun-hat` touching
  (142-176 of 475 points) at fan height, the man 97% visible.
- Renders re-made: `plans/qwen/renders/137-nugu.jpg` and `plans/qwen/renders/137-nugu/`.

### The real Goals lines of the last inspect run

```
## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the straw hat shows big: 19 moments, e.g. t+0: shows 19% as big as the kanji (needs ≥ 8)
  PASS wear-head: it fits the head (covers head and hair, centred) (t+5.4 to t+6.6): 3 moments, e.g. t+5.5: covers 100% of the head and hair (needs ≥ 90); hair or head sticks out up to 0u (needs ≤ 0.02); 0.01u off-centre (needs ≤ 0.05)
  PASS the hat is off his head and held to his left (t+1.9 to t+3.9): 6 moments, e.g. t+2: at [-0.18, 0.12, 0.33] from guy2 head (middle)
  PASS nothing passes through the man: 19 moments, e.g. t+0: nothing passes into it
  PASS the learner sees the man: 19 moments, e.g. t+0: 97% visible (needs ≥ 85)
  PASS the learner sees the kanji: 19 moments, e.g. t+0: 100% visible (needs ≥ 95)

## The whole loop, every 0.5 s from t+0 to t+6.5 (numbers only; the T ids differ from moment to moment)

  no measured faults at any moment
```

`check_goals` (same state): `All checks: 21 of 21 PASS`, `Motion goals: 13 of 13 PASS`, `Seat goals: 2 of 2 PASS`,
`Code check: 0 errors, 0 warnings`.

### Inspection of this run

The only POSSIBLE FAULTS line left is at the moment the plan asked for, t+1.8:
`T2 mesh sun-hat: FLOATS ABOVE T1 model guy2 (gap 0.03u)` — the hat in his hand just above his hair at the payoff
("the hat is off his head and his bare head shows"). The hat is not parented to the actor, so inspect cannot see the
hand as holding it; the whole-loop scan (every 0.5 s) lists no fault. `faults.jpg` at t+1.8 from the front and the
right shows the hat clear above his bare head with his arm up beside it. In `held.jpg` the hat fits: brim at brow
level, crown over the top of the head, 100% cover, 0u off-centre. In the front and right views at t+2.6 and t+3.4 the
hat is held out at his right at chest height with his forearm under its brim, nothing through his body, his face and
eyes clear of it; in the top view the brim, crown and band read as a hat; the low front view keeps the kanji and the
label clear. Nobody has checked this in a headset.
