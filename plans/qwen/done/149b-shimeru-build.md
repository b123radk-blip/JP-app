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
her chest against the desk edge.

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
  fault or broke the hands-on-tail goals.