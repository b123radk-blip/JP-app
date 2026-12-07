# Report: 160-147b-noboru-build-basalt-high

Built plan 147 (登る, card w1352570, scene `q-climb`) from this plan alone; no earlier version, report or render of
this card was consulted.

## What I changed
- `src/effects/vignettes/q-climb.js`: replaced the stub with the scene, exactly as the plan's Code section gives it:
  the tree (trunk cylinder r 0.11 h 0.82 at x 0.62, named `tree`; three canopy balls `leaf1`/`leaf2`/`leaf3` at the
  plan's middles), the monkey (`createModel('monkey', { height: 0.42 * u })`, `userData.flies = true`, moved as a
  whole: one `inOut(v, 0.5, 3.0, 5.0, 2.3)` climb number driving feet y 0.06 → 0.38 → 0.06, the small side sway gated
  by `moving`, the 2-cycle idle sway `rotation.z`), and the leaves (`leaves`, four flat green boxes, `flies`, popped
  at the crown from 3.9 s to 5.2 s, scale 0 at both ends of the loop). Nothing else changed.
- `src/effects/vcat-qw.js`: **not changed.** The catalog line was already `VM(pdc('monkey') + 6, '登る (monkey): a
  monkey clings to a tall tree trunk and scrambles up to the leafy top; the leaves scatter as it tops out',
  ['monkey'])` with the plan's description and model list. Note: the plan's text says the total is
  `pdc('monkey') + 5`, but `pdc('monkey')` is 0 (monkey is not in `PERSON_DC`) and the built cost is monkey 1 dc +
  tree 4 dc + leaves 1 dc = 6, which is what the line (`+ 6`, with a comment saying so) and `check-piece-costs`
  want; at `+ 5` the cost check would fail.
- Two small deviations from the plan's import list, both because the plan's own code never uses them: `between` is
  not imported (the plan says from `./timeline.js`, but it lives in `./helpers.js` and no given line calls it), and
  `acts` **is** imported from `./timeline.js` (the code needs it for `pre`/`v`, as in q-pour.js).

## Where I left the plan, and why (or "Nowhere")
Nowhere. Every goal passes and the whole-loop fault list is empty; no repair round was needed.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-climb.js` → `CHECK-OK` (no output from node itself)
- `npm test` →
  ```
  content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
    0 pair(s) at or above 0.72
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-climb$"` → `746 recipes, 0 cost mismatches`
- `check_goals` (card w1352570, goals `plans/qwen/goals/160-147b-noboru-build-basalt-high.json`, loop 8) — the plan
  points at `plans/qwen/qplans/147-noboru/goals.json`; the two files have identical content (only line endings
  differ), so I used the one beside the plan name:
  ```
  ## All checks: 8 of 8 PASS (with motion, seat and code checks)
  ## Goals: 2 of 2 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
    PASS the tree shows big: 16 moments, e.g. t+0: shows 39% as big as the kanji (needs ≥ 12)
    PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  ## Motion goals: 6 of 6 PASS
    PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
    PASS nothing slides by itself: ... PASS the body works with the hands: ... PASS tools go and come back: ...
    PASS the monkey climbs up the trunk (t+0.6 to t+3.4): monkey moves up 0.32u (needs ≥ 0.25; all of it: up 0.32)
    PASS the leaves scatter up when it tops out (t+4 to t+4.9): leaves moves up 0.19u (needs ≥ 0.12; all of it: up 0.19, right 0.04)
  ## Code check: src/effects/vignettes/q-climb.js (scene q-climb): 0 errors, 0 warnings
  ```
  The whole loop: "no measured faults at any moment"; Snaps: "none: everything moves smoothly, through the wrap and
  the strokes finishing". The two probe goals are part of the 8/8 but the local watcher runs the vision model; the
  plan says `moves: monkey dir up` and `big: tree` are what prove the climb and the tree from here.
- `motion` (loop 8): Snaps `none`. Timeline: `tree, leaf1, leaf2, leaf3: still`; `monkey: t+0.83-1: moves back where
  it started | t+1.2-2.87: moves up 0.24 | t+5.3-6.93: moves down 0.28`. Against the plan's beats: the climb up (the
  visible middle of the eased 0.5–3.5 rise; the small "moves back" at 0.83–1 is the side sway starting), the hold at
  the top (3.5–5.0, monkey still apart from the sway), the leaves scatter (goal measured up 0.19 at 4.0–4.9, on top of
  the pop the timeline tracks as scale) and the climb down (5.3–6.93 inside the eased 5.0–7.3 fall). All within ±0.2 s.
- `seat` (t 0.3, 2.0, 3.6, 4.5): tree 95.9% of the kanji's height, box area 15% (goal ≥ 12); monkey box area
  12.7–13.4% of the kanji, 57–60% of its height, climbing (middle y 0.27 → 0.43 → 0.59); leaves appear at t+4.5
  (middle y 1.15, rising); kanji 100% visible; nothing hidden; monkey overlapping the trunk 44–50% on the picture is
  the cling, as designed.
- `node scripts/orbit.mjs w1352570 --times 1.0,3.0,4.2 --out plans/qwen/renders/147-noboru.jpg` → rendered; sheet
  committed.
- `node scripts/inspect.mjs w1352570 --goals ... --loop 8 --times 0.3,2.0,3.6,4.5 --out plans/qwen/renders/147-noboru`
  → exit 0, report saved; goals 2 of 2 PASS at 18 moments.

## What I see in the render (each of the six views, one line each, and any fault left)
- front: the monkey clings to the front face of the brown trunk at its foot (t+1), high on the trunk under the green
  crown at t+3 and t+4.2 — the climb reads straight on.
- right side: the trunk in profile with the canopy ball on top; the monkey is clearly in front of the trunk, at the
  foot at t+1 and near the leaves at t+3/4.2; nothing passes into the trunk.
- top: looking down, the monkey sits just in front of the trunk and the crown ball behind it; positions consistent.
- back-left: the trunk from behind with the monkey's grey back edge showing at its side; no body inside the trunk.
- front-right: the kanji 登る with the label under it, the tree to its right, the monkey mid-trunk at t+3 — a child
  reading this sees an animal on a tall tree going up.
- low front: from below, the monkey on the trunk with the crown above; at t+3/4.2 it is right under the leaves where
  the scatter pops.
No fault left in any view. Some tiles cut the scene at their edge (the orbit framing is only a review camera; not a
fault per the README).

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
The report lists no POSSIBLE FAULTS section at all; at every measured moment (t+0.3, 2, 3.6, 4.5 and the whole loop
every 0.5 s) it says "No measured faults at any moment" and "Bodies passing into things: none". The only notes are
intended: the trunk "touches the ground line", leaf2/leaf3 "touch" leaf1 (the plan's 0.01 u contact), leaf1 touches
the trunk, and `T5 model monkey: in the air on purpose (an effect: a star, a heart)` — the monkey is up on the tree,
which is exactly why the plan sets `userData.flies = true`; at t+4.5 `T6 mesh leaves: in the air on purpose` is the
scatter mid-pop. Seat view: tree 71–73% visible (the rest behind the monkey and crown, the cling), kanji 100%
visible. Nothing is left.