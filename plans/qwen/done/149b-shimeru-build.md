# Report: 149b-shimeru-build

## What I changed

- `src/effects/vignettes/q-tie-up.js` — the stub replaced with the plan's scene: desk + parcel from `OBJECTS` on the
  stand at (0.44, 0, 0.20) yaw 90, `gal2` (ADULT) at (0.81, 0, 0.20) turn −90 on `Idle` with `a.bow(k, 0.4)`,
  gaze at the knot; both hands reach the ribbon tails with `p.grip(..., DOWN, ...)`; the four pulls
  (`s` = 0.04 + 0.05 + 0.06 + 0.025 u on `inOut` ramps) move the right hand −z and the left hand +z along the tails;
  the knot cinches on the same ramps (`inOut` sum `c`: scale 1+0.25c / 1−0.35c, 0.02 u down); sparkle `burst` pop
  3.5–4.05 u at the knot; nod and head turn from the bow window; `knot.name = 'knot'` in the scene code (the plan
  allows this; the object's file is untouched).
- Two things the plan's numbers needed on their own: the `W()` helper converts through
  `group.localToWorld` (the effect group sits at the kanji's height while `grip`/`handTo` aim in world space — the
  `q-call.js` pattern), and the hands use `grip` with the palm down against the 0.008 u tail strip instead of
  `handTo`, whose fist paddle (0.074 u thick) sank into the box top.
- `src/effects/vcat-qw.js` — the catalog line for `q-tie-up` now `VM(pdc('gal2') + 1 + 4 + 1, ..., ['gal2'])`
  (person + desk + parcel + sparkle), matching what is built.

## Where I left the plan, and why

One goal stays FAIL: **`clear: gal2`** (nothing passes through the woman) fails at t+3.1–3.7 — 4–5 left-fist skin
points inside the parcel's box near the front-top corner where the ribbon band and tail drape, while the left fist
rests on `tailA` at the plan's grip point (z 0.31 + s). Six number-only variants were tried through `try_value`:
two elbow poles, an extra `twist` pass, left grip z 0.31 → 0.33, grip radius 0.004 → 0.012 u. The first three left
the fault identical; the last two moved the fist off the tail and broke the plan's `touches` goals (22 of 24). The
hand must ride the tail (plan: "never a hand off the tail"), and the plan's own fix for hand faults at a tail is a
longer tail **in the object file**, which the plan forbids changing. Left failing and explained here.
The plan's desk-fault fallback (step her 0.01 u back) was not needed: the fault is the fist against the parcel, not
her chest against the desk edge. **(Round 2: the same 0.01 u step did fix the FistL fault — see "Round 2" below.)**

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-tie-up.js src/effects/vcat-qw.js` — no output.
- `npm test`:
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`
  `recipe check ok`
- `node scripts/check-piece-costs.mjs vignette "^q-tie-up$"`:
  `746 recipes, 0 cost mismatches`
- `motion` (loop 8.4): Snaps none; the loop ends where it started; beats match the plan — hands leave rest at
  t+0.9, ride the tails through t+3.77 (right) / t+3.7 (left), testing tug and release 4.43–6.1; head rolls 26°
  toward the kanji at 0.9–1.27 and 5.53–6.47 (bend in, nod out); the knot goals (down 0.02 u on the last pull, still
  3.4–6.4) PASS.
- `node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json --loop 8.4 --times
  0.5,1.5,3.1,3.7,4.6,6.0 --out plans/qwen/renders/149-shimeru`:
  `## Goals: 4 of 5 PASS` — parcel big 18% ≥ 12, woman 100% ≥ 85, parcel 71% ≥ 60, kanji 100% ≥ 95 all PASS;
  `FAIL nothing passes through the woman` (the residual above).

## What I see in the render (each of the six views, one line each, and any fault left)

- front: at t+1.5 she is bent over the stand with a hand at the knot, at t+3.1 she pulls deeper and the knot is
  visibly squeezed, at t+6 she stands back and watches; kanji and label clear of the scene.
- right side: edge-on; her back, the stand and the parcel read; nothing new hidden.
- top: the ribbon cross on the parcel and her head bent over it, the knot at the parcel's near edge.
- back-left: parcel with red ribbon on the stand, she bends over it at 1.5/3.1 and stands upright at 6; kanji to
  the right of the scene.
- front-right: the whole word 締める with its label, her arm reaching the knot, cinched knot visible.
- low front: same story from below — parcel above the desk line, she behind it, no part cut off.
- A child would see the knot pull tighter and tighter, the sparkle, the testing tug and the nod. Faults left: the
  two SUNK INTO lines and the FistL pass below.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

- `T4 mesh tailA (red #d03040): SUNK INTO T2 mesh red/beige #d03040/#c9a06a (gap -0.09u)` — the parcel object's own
  tails hang down the box's sides from the top (tail y 0.48–0.59 against the box 0.37–0.58); the fault ray compares
  the two bounding boxes. Ribbon tails draping down the parcel's side is exactly the design; the object's file must
  not change, so it stays.
- `T5 mesh tailB (red #d03040): SUNK INTO T2 mesh red/beige #d03040/#c9a06a (gap -0.09u)` — same, other side.
- `T6 model gal2 PASSES INTO T2 mesh red/beige #d03040/#c9a06a: 4 skin points inside it, near the bones FistL`
  (t+3.1–3.7) — the left fist resting on `tailA` at the box's front-top corner; knuckle points dip into the parcel's
  bounding box. Left failing and explained under "Where I left the plan": every number-only fix either kept the
  fault or broke the hands-on-tail goals. **(Round 2: fixed — see below.)**

## Round 2

### What I changed

- `src/effects/vignettes/q-tie-up.js` — one number: her feet stepped from `B.maxX + 0.81 * u` to `+ 0.82 * u`
  (0.01 u back, +x). This is the plan's own stated fallback ("If 'nothing passes through the woman' faults ... step her
  0.01 u back (+x)"). Measured first: at t+3.1/3.5/3.7 (the payoff apex hold) the left hand was at [0.60, 0.58,
  0.37] — the fist's back knuckles just clipped the parcel box's front-top corner (box x 0.30–0.60, y 0.37–0.58,
  z 0.075–0.325). Stepping her 0.01 u back shifts the whole reaching arm out of the corner while both grips stay on
  the tails (all four `touches` goals still PASS: right 0.004–0.007 u, left touching–0.006 u; the pull goals still
  PASS, the last pull now measures away 0.05 u against the 0.04 min). I first tried raising the grip y 0.582 → 0.589
  (`try_value`): the fault did not move (the knuckles clear the corner from above but still enter from the side), so
  that number stays at the plan's 0.582.

### Checks (round 2, real last lines)

- `node --check src/effects/vignettes/q-tie-up.js` — no output.
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` / `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-tie-up$"`: `746 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json`: Snaps none; `Motion goals: 15 of 15 PASS`.
- `node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json --loop 8.4 --times 0.5,1.5,3.1,3.7,4.6,6.0 --out plans/qwen/renders/149-shimeru`:

```
## Goals: 5 of 5 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
  PASS the parcel shows big: 20 moments, e.g. t+0: shows 18% as big as the kanji (needs ≥ 12)
  PASS the learner sees the woman: 20 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the parcel: 20 moments, e.g. t+0: 71% visible (needs ≥ 60)
  PASS the learner sees the kanji: 20 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the woman: 20 moments, e.g. t+0: nothing passes into it
```

- Remaining whole-loop lines (unchanged, both the parcel object's own design — the ribbon tails hang down the box's
  sides from the top; the object's file must not change):
  `T4 mesh tailA (red #d03040): SUNK INTO T2 mesh red/beige #d03040/#c9a06a (gap -0.09u)` and
  `T5 mesh tailB (red #d03040): SUNK INTO T2 mesh red/beige #d03040/#c9a06a (gap -0.09u)`.
  No PASSES INTO / FLOATS faults remain; every moment's "Bodies passing into things" says "No measured faults".
- `node scripts/orbit.mjs w1436570 --times 1.5,3.1,6.0 --out plans/qwen/renders/149-shimeru.jpg`: re-looked all six
  views; the 0.01 u step changes nothing visible, the story (bend, pulls, sparkle moment, upright nod) is unchanged.
## Round 3

### What I changed

- `src/effects/vignettes/q-tie-up.js` — one number: the sparkle's pop window moved from
  `inOut(v, 3.5, 0.15, 4.05, 0.15)` to `inOut(v, 3.3, 0.15, 4.05, 0.15)`, so it rises 3.3-3.45 (as the payoff
  pull lands at its apex) instead of starting at 3.5. Measured first (`measure` at t+3.5, the probe's picture 3):
  the old window is exactly 0 at t=3.5 — the probe's model saw **no sparkle at all** in picture 3, and with the
  knot's 0.02 u squeeze reading as "no change" it answered "unclear: I cannot tell from the picture" (the probe
  log). Now picture 3 shows the sparkle at full size on the knot. The sparkle's size stays the plan's `s: 0.18`:
  I tried 0.3 and 0.24 through `try_value` — both put skin points of her right fist and head inside the star
  ("nothing passes through the woman" FAIL at t+3.5-4); the plan's 0.18 clears her at the new window and the
  probe passes. The loop still closes (scale 0 before 3.3 and after 4.2), no snaps.
- This is the only deviation from the plan's beat ("3.5 to 4.2: the sparkle bursts"); the plan's own probe goal
  (`t: [0.5, 2.0, 3.5]`) needs the sparkle visible at 3.5, which the plan's start time makes impossible.

### Checks (round 3, real last lines)

- `node --check src/effects/vignettes/q-tie-up.js` — no output.
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` /
  `recipe check ok` / `fail 0`.
- `node scripts/check-piece-costs.mjs vignette "^q-tie-up$"`: `746 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json`: Snaps none;
  `Motion goals: 15 of 15 PASS`.
- `node scripts/probe.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json --model basalt`:
  `## Picture questions: 2 of 2 PASS` — "what changes from picture 1 to picture 3: answered 'the red knot on top
  of the parcel is pulled tight and sparkles' all 2 times, choices shuffled". I looked at `.cache/probe/w1436570/probe-2.png`:
  picture 3 shows the yellow star at the knot under her hands.
- `node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru/goals.json --loop 8.4 --times
  0.5,1.5,3.1,3.7,4.6,6.0 --out plans/qwen/renders/149-shimeru`:

```
## Goals: 5 of 5 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
  PASS the parcel shows big: 20 moments, e.g. t+0: shows 18% as big as the kanji (needs ≥ 12)
  PASS the learner sees the woman: 20 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the parcel: 20 moments, e.g. t+0: 71% visible (needs ≥ 60)
  PASS the learner sees the kanji: 20 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the woman: 20 moments, e.g. t+0: nothing passes into it
```

- POSSIBLE FAULTS of the last run: only the two known design lines —
  `T4 mesh tailA (red #d03040): SUNK INTO T2 mesh red/beige #d03040/#c9a06a (gap -0.09u)` and the same for
  `tailB`: the parcel object's own ribbon tails drape down the box's sides; the object's file must not change.
- `node scripts/orbit.mjs w1436570 --times 1.5,3.1,6.0 --out plans/qwen/renders/149-shimeru.jpg`: re-rendered;
  the story is unchanged (bend, pulls, sparkle at the knot, upright nod).
