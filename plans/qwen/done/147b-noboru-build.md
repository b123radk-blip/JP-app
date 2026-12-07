# Report: 147b-noboru-build.md

## What I changed

- `src/effects/vignettes/q-climb.js` — replaced the stub with the scene, exactly as the plan's Code section says:
  the trunk (`tree`, one brown cylinder 0.11 r × 0.82 h at `B.maxX + 0.62 u`), the three canopy balls (`leaf1` r 0.22
  at (0.62, 1.02, 0), `leaf2`/`leaf3` r 0.14 at (0.50, 1.33, 0.04) / (0.74, 1.33, −0.04) resting on `leaf1`), the
  static monkey model (`createModel('monkey', { height: 0.42 * u })`, `userData.flies = true`, moved as a whole at
  z 0.33 u, feet y 0.06 → 0.38 via `inOut(v, 0.5, 3.0, 5.0, 2.3)`, the 0.015 u hand-over-hand sway gated by
  `moving`, the 0.03 u idle sway at two cycles per loop), and the four-box `leaves` mesh popped at the crown from
  3.9 s to 5.2 s (`flies = true`, scale 0 at both ends of the loop). Loop 8 s; `pre` shows the v = 0 pose.
- `src/effects/vcat-qw.js` — the `q-climb` catalog line: `VM(pdc('monkey') + 6, '登る (monkey): a monkey clings to a
  tall tree trunk and scrambles up to the leafy top; the leaves scatter as it tops out', ['monkey'])`, with a comment.
  Deviation from the plan's literal `pdc('monkey') + 5`: `pdc('monkey')` is 0 (monkey is not in `PERSON_DC`), and the
  built monkey model is 1 dc, so the built vignette is monkey 1 + tree 4 + leaves 1 = 6 dc. With `+ 5` the cost check
  reported `MISMATCH … built drawCalls 10, declared 9`; with `+ 6` it reports 0 mismatches. The plan's own requirement
  was "set the cost so `check-piece-costs` passes", so I set 6 and documented it in a comment.
- Imports: the plan's list also named `between` from `./timeline.js`, but no beat in the plan's code uses it, so I
  left it out (the file imports `acts, inOut` from timeline.js, `pop`, `createModel`, `solidProp`, `G`, `THREE`).
  `node --check` and `scene-lint` are clean either way.

## Where I left the plan, and why (or "Nowhere")

Nowhere, except the catalog cost number above (+6 instead of +5, for the reason given). Everything else is the plan
as written: positions, sizes, timings, sway formulas and the leaves pop are the plan's numbers verbatim.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-climb.js` and `node --check src/effects/vcat-qw.js`: `CHECKS OK` (no output).
- `node scripts/scene-lint.mjs w1352570`: `## Code check: src/effects/vignettes/q-climb.js (scene q-climb): 0 errors, 0 warnings` / `nothing found`.
- `npm test`: `ℹ tests 91 / ℹ pass 90 / ℹ fail 0 / ℹ skipped 1` (the skip is the ffmpeg mp3 test, ffmpeg not installed),
  then `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `0 pair(s) at or above 0.72`, `recipe check ok`. Exit 0.
- `node scripts/check-piece-costs.mjs vignette "^q-climb$"`: `746 recipes, 0 cost mismatches`. Exit 0.
- `check_goals` (goals `plans/qwen/qplans/147-noboru/goals.json`, loop 8): `## All checks: 8 of 8 PASS (with motion,
  seat and code checks)`; `## Goals: 2 of 2 PASS` — `PASS the tree shows big … shows 39% as big as the kanji (needs ≥ 12)`,
  `PASS the learner sees the kanji … 100% visible (needs ≥ 95)`; `## Motion goals: 6 of 6 PASS`, including
  `PASS the monkey climbs up the trunk (t+0.6 to t+3.4): monkey moves up 0.32u (needs ≥ 0.25; all of it: up 0.32)` and
  `PASS the leaves scatter up when it tops out (t+4 to t+4.9): leaves moves up 0.19u (needs ≥ 0.12; all of it: up 0.19, right 0.04)`;
  whole loop: `no measured faults at any moment`; snaps: `none`. The two `probe` goals are not measured by the checkers
  (they need the vision-model watcher); the plan says they are what proves the monkey reads and goes up.
- `motion` (loop 8): `Snaps … none: everything moves smoothly, through the wrap and the strokes finishing`. Beat
  timeline vs the plan's beats: monkey `t+1.2-2.87: moves up 0.24` and `t+5.3-6.93: moves down 0.28` are the middle
  segments of the eased climb (the ease ends add the rest; `measure` confirms feet 0.06 → 0.38 → 0.06, total 0.32 up,
  matching the plan's 0.5-3.5 up / 5.0-7.3 down windows); `t+0.83-1: moves back where it started` is the 0.015 u
  hand-over-hand sway switching on as the climb starts. The leaves do not appear in the timeline because they are
  scale-0 (invisible) outside 3.9-5.2 s; `measure` at t+4.5 shows them visible at centre (0.65, 1.15, 0.17) rising,
  and at t+0.3 / t+6 they are absent (invisible), exactly the plan's payoff window.
- `seat` (t 0.3, 2.0, 3.6, 4.5): tree shows 38-39% of the kanji's height (box area 15%), monkey overlaps the tree
  44-50% on the picture (it clings to its front face), kanji 100% visible, meaning label under the kanji and clear of
  the tree; `leaves` listed only at t+4.5 (8% of the kanji's height, rising at the crown) and nowhere else.
- `node scripts/orbit.mjs w1352570 --times 1.0,3.0,4.2 --out plans/qwen/renders/147-noboru.jpg`: exit 0.
- `node scripts/inspect.mjs w1352570 --goals … --loop 8 --times 0.3,2.0,3.6,4.5 --out plans/qwen/renders/147-noboru`: exit 0.

## What I see in the render (each of the six views, one line each, and any fault left)

- front: the monkey clings to the front face of the brown trunk at the foot (t+1), mid-trunk (t+3) and just under the
  green crown (t+4.2); the crown reads as one leafy cluster above the trunk.
- right side: the monkey sits a hair in front of the trunk's front face (the designed z gap), never inside it; the
  crown balls rest on each other as one cluster.
- top: trunk, crown and monkey all in place over the ground line; nothing offset.
- back-left: the trunk and the monkey's back edge against it; the monkey does not pass into the trunk from behind.
- front-right: the clearest read — monkey on the trunk's front, climbing; kanji beside it.
- low front: the monkey on the trunk with the crown above; at t+4.2 the scattered leaves are a small green puff at the
  crown (they are deliberately small: 8% of the kanji's height, per the plan's leaf boxes).
- Fault left: none from the checker. The only thing I noticed by eye is that from a pure side view the monkey's body
  silhouette sits a little forward of the trunk (the bounding-box back is at z 0.125 vs the trunk face at z 0.11, a
  0.015 u hair, per the plan; the model's thin rear points reach closer but the body mass reads slightly forward in
  side profile). From the learner's seat the monkey overlaps the trunk 44-50% and reads as clinging, which is the view
  that matters; inspect reports no pass-through and no float fault. I did not change z: the plan fixed 0.33 to keep
  the monkey out of the trunk, and moving it back would risk a real pass-through.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last `inspect` run has no POSSIBLE FAULTS section at all: `## The whole loop, every 0.5 s from t+0 to t+7.5`
says `no measured faults at any moment`, and every moment section ends `No measured faults.` What it does report, and
why each is fine:

- `T1 mesh tree …: touches the ground line (bottom of the kanji)` — the trunk stands on the ground, as built.
- `T2 mesh leaf1 …: touches T1 mesh tree` / `T3 mesh leaf2 …: touches T2 mesh leaf1` / `T4 mesh leaf3 …: touches T2
  mesh leaf1` — the crown reads as one cluster; the two small balls touch `leaf1` within the 0.02 u tolerance (the
  plan's "a hundredth of a unit into the surface"), reported as touches, not sunk.
- `T5 model monkey: in the air on purpose (an effect: a star, a heart)` — the plan's Lint notes: the monkey is on the
  tree, not on the ground, and `userData.flies = true` makes inspect report it in the air on purpose instead of
  FLOATS ABOVE. Meant, and exactly what the plan asked for.
- `T6 mesh leaves …: in the air on purpose` (at t+4.5) — the leaves are a scatter flying off the crown, `flies = true`;
  at t = 0 and t = 8 they are at scale 0. Meant.
- `Bodies passing into things …: none` at every moment; `the tree … 71-73% visible`, `the kanji: 100% visible`.

Goals lines from the last run: `## Goals: 2 of 2 PASS` — `PASS the tree shows big: 18 moments, e.g. t+0: shows 39% as
big as the kanji (needs ≥ 12)`; `PASS the learner sees the kanji: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)`.