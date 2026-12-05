# Report: 045-plan-megane (plan task, card 眼鏡 w1577670)

I was the planner this time: `plans/qwen/qplans/045-megane/plan.md`, `goals.json` and `layout.json`, checked with
plan-check. No scene code written.

## The idea in one sentence

An old man stands beside the big 眼鏡 holding round spectacles in both hands, squinting at the wobbling kanji; he raises
them in front of his face, puts them on — the lenses over his eyes, the arms back to his ears — the kanji goes still and
the lenses flash, he turns to look at it, and then takes them off again and the writing wobbles: that is the loop.

## Why a child gets it

- The glasses are the biggest, clearest thing in the action: he holds two round rings up in front of his own face and
  turns them to the learner (`big` ≥ 3%, the blockout measured 5%), and then wears them.
- The proof they are *for the eyes* is two goals, not a picture: `sees "grandpa eyes"` ≥ 60 while worn (the eyes really
  show through the rings) and `apart lensL lensR` ≥ 2 (two lenses, not a dark patch).
- Before and after: the kanji wobbles while the glasses are off and stands still while they are on.

## What could still look unnatural

- **The wobble of the kanji is the one thing no tool can check.** `scripts/lib/motion-page.mjs` tracks the vignette's
  holder, not the glyph, so `motion` and the goals cannot see `stage.glyph.rotation.z`. The plan's formula
  (`0.055 * (1 - clear) * Math.sin(Math.PI * v / 2)`) is 0 at both ends of the 8 s loop, so it cannot snap at the wrap,
  but a builder must look at it: too much and the kanji looks broken rather than unseen.
- **Grandpa's arm is only 0.24u** (plan-check: "arm 0.24 (hand reaches up to about 0.71)"). Every reach in the plan is
  0.19–0.22u from a shoulder, which the blockout makes exactly, but a builder who moves him, or who grips the frame's
  ends from the wrong side, will get an arm that will not arrive. The plan says to `measure` the temple ends against his
  ears for the same reason.
- **The glasses are small on the picture** (5% of the kanji). They read as *spectacles* only if the two rings are thin
  and clearly separate; the plan therefore forbids panes (plan 034's pane cost 40% of the eyes) and names the two rings
  so `apart` can catch a blob. If a reviewer still finds them too small, the fix is a bigger lens radius (0.05–0.055
  heights) with the centres pushed out with it, not a bigger actor.
- The hands let go at 3.0–3.5 and come back at 4.6–5.0: those are the two moments where a builder can forget the
  envelope and snap a hand, or leave a hand inside the frame.
- `sees` and `apart` were not measured (the blockout has no eyes and no separate rings); they are the plan's risk.

## The last plan-check

```
## Goals the layout can check: 6 of 14 PASS

  PASS the learner sees grandpa: 37 moments, e.g. t+0: 88% visible (needs ≥ 80)
  PASS the learner sees the kanji: 37 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he holds the glasses in front of his chest at the start (t+0 to t+1.3): 6 moments, e.g. t+0: at [-0.03, 0.04, 0.18] from grandpa chest
  PASS the glasses show big while he holds them in front of his face (t+2.2 to t+3): 5 moments, e.g. t+2.25: shows 5% as big as the kanji (needs ≥ 3)
  PASS the glasses are right over his eyes while he wears them (t+3 to t+4.5): 9 moments, e.g. t+3: 0.02u apart (needs ≤ 0.09)
  PASS nothing passes into grandpa (the glasses on his face are his): 37 moments, e.g. t+0: nothing passes into it
```

The other 8 goals are motion (`moves` ×2, `still`) and seat (`touches` ×3, `sees`, `apart`) goals: plan-check runs only
inspect, so they can first be answered by the built scene. Note for whoever reads a plan-check report: its goal lines are
matched to the goals file by position, so a goals file that mixes inspect, seat and motion goals lines them up wrongly —
the inspect goals are kept first in this file, and `.cache/plan-check/w1577670/inspect/report.txt` has the real lines.

The faults plan-check lists are all the blockout's solid glasses box, and the plan says so: `grandpa PASSES INTO glasses`
near `FistR`/`FistL` while he holds them (the blockout's hand reaches the box's middle; the built scene grips the ends
outside the frame), near `Head` while they are on (a solid box over his face), and `grandpa 84% visible (16% behind the
glasses)` at t+2 for the same reason. The built glasses are three thin wires with air between them.

## What I changed from the first draft, and why

- **No table.** The first layout had the glasses resting on a little table beside him (the catalog's old description
  said so). plan-check showed grandpa's arm is 0.24u and his body 0.32u wide: a table wide enough for a 0.23u-wide pair
  of spectacles could not be reached without either crossing his own body box (a `PASSES INTO` fault) or an arm pulled
  to 0.27u. He now starts and ends holding them at his chest, which every reach makes with room to spare (0.19–0.21u),
  and the plan says to rewrite the catalog description to match.
- **Numbers from the model, not from ratios.** The plan's eye height, `onEyes` pivot, shoulder positions, `apart`,
  `half` and temple reach come from measuring the real `grandpa` in the app (eyes at (0.468, 0.632, 0.102), the `onEyes`
  pivot at (0.441, 0.627, 0.12), `shape().eyes` = apart 0.158 / half 0.142 / z 0.142 heights), so the builder's `onEyes`
  call and the goals agree.
- **One continuous path for the glasses**: `grip`+`hold` up to the face, then `onEyes` with `out` easing 0.22 → 0 →
  0.22, then `grip`+`hold` back down, with the beats' ends meeting the next driver's start, so nothing snaps at a switch.

## Checks I ran

- `node scripts/plan-check.mjs w1577670 plans/qwen/qplans/045-megane/layout.json --goals .../goals.json --times 0.5,1.8,2.6,3.2,3.9,5,6.6`
  (four rounds; the numbers above are the last one), and I looked at its `seat.jpg` at those moments: grandpa stands to
  the right of the kanji, fully in the picture, and the glasses' box sits on his face from 2.6 on.
- I did not run `npm test` or the cost check: nothing in `src/` changed (the catalog line is the builder's job).
## Round 2

The Opus reviewer asked for three fixes; all three are in, in the plan's own files (`plan.md`, `goals.json`,
`layout.json` — the outputs of this plan task). No scene code, so no `npm test` / cost check (nothing in `src/` changed).

- **F1 — no `hold`.** The *His hands* section now forbids `grandpa.hold` in this scene and says why: `hold` copies the
  palm point into `prop.position`, so a second call drags the glasses' pivot (their middle) into the left hand,
  overwrites the lerp and the glasses jump off-centre. The glasses are now placed directly every frame —
  `onEyes(glasses, group, { out: 0.22 })` first, copied into scratch pose **F**, then `glasses.position` /
  `.quaternion` set to the lerp / slerp of the chest pivot (0.441, 0.42, 0.17, identity quaternion) and **F** by
  `T.up` on the way up and by `1 - T.down` on the way down; between 2.2 and 5.4 the existing `onEyes(out)` drive takes
  over, and at both switches (2.2, 5.4) the drivers agree (both give **F**), so nothing snaps. Only after that do the
  hands act: `grip(side, end, toward, 0.01 * u, hk)` on `end = glasses.localToWorld(±0.128 * u, 0, 0)` — the plan now
  says in words that **the hands follow the glasses, never the other way round**. The beats "1.4 to 2.2 up" and
  "5.4 to 6.2 down", the chest row of the three-places table and the frame order at the end of Timing were rewritten
  to match; the q-pour example line is marked "this plan uses `grip` only".
- **F2 — `look` and `nod`.** The Timing block now reads
  `look = clamp01(1 - between(v,1.5,1.8) + between(v,3.7,4.0) - between(v,4.45,4.6) + between(v,6.2,6.6))` and adds
  `nod = 0.5 * inOut(v, 4.0, 0.12, 4.3, 0.12)`, with a paragraph saying why: with the old `look` (still 1 through the
  off beat) `onEyes` carried the glasses off turned ~17° away from the learner, and the 5.4 s switch would have snapped
  unless the builder re-read the live pose. He now faces the kanji and nods **while wearing** the glasses (nod is done
  by 4.42, before the hands come back at 4.6), faces the learner again by 4.6, and turns back to the kanji by 6.6;
  `look` is 1 at t 0 and t 8, so the loop still closes. The beats "3.6 to 4.5" were rewritten to match.
- **F3 — the rings read.** Rings are now `G.torus(0.05 * gu, 0.013 * gu)` and the bridge and temple tubes
  `0.011 * gu`, with the plan saying why (grandpa renders at ~31% of the kanji: a 0.007·`gu` wire is ~2 px and the
  rings do not read as spectacles). Centres stay at ±`e.apart / 2 * gu` ≈ ±0.071u: inner edges ±0.014u, 0.028u of air
  between the rings, so `apart` still holds — and the ring's outer edge is now exactly the temples' x ±0.128u
  (0.071 + 0.05·0.9 + 0.013·0.9 ≈ 0.128), so the grip ends and the `e.half` reach agree without change. `goals.json`:
  `big` raised 3 → 5; the plan's `big` bullet and `sees` bullet updated (`sees` ≥ 60 stays as the check that the
  fatter rings do not hide his eyes). I also grew the blockout's glasses box 0.23×0.1 → 0.26×0.12 so the blockout is
  not smaller than the rings it stands in for; that is why the measured `big` is 6% and the PASSES INTO point counts
  grew a little — the same known solid-box faults, slightly bigger.

### The last plan-check (the goals lines, unchanged 6 of 14)

```
## Goals the layout can check: 6 of 14 PASS

  PASS the learner sees grandpa: 37 moments, e.g. t+0: 86% visible (needs ≥ 80)
  PASS the learner sees the kanji: 37 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he holds the glasses in front of his chest at the start (t+0 to t+1.3): 6 moments, e.g. t+0: at [-0.03, 0.05, 0.18] from grandpa chest
  PASS the glasses show big while he holds them in front of his face (t+2.2 to t+3): 5 moments, e.g. t+2.25: shows 6% as big as the kanji (needs ≥ 5)
  PASS the glasses are right over his eyes while he wears them (t+3 to t+4.5): 9 moments, e.g. t+3: 0.02u apart (needs ≤ 0.09)
  PASS nothing passes into grandpa (the glasses on his face are his): 37 moments, e.g. t+0: nothing passes into it
```

The faults it lists are the same blockout ones as round 1 (the solid glasses box: `grandpa PASSES INTO mesh glasses`
near `FistR`/`FistL` while held and near `Head` while worn, and grandpa 80% visible with the box over his face) —
the plan already says the built glasses are three thin wires with air between them. I looked at `seat.jpg` at the
plan's times again: grandpa stands to the right of the word, fully in the picture at all seven moments.

## Round 3

The Opus reviewer asked for three more fixes; all three are in `plan.md`, `goals.json` and `layout.json` (this plan
task's own outputs). No scene code, so `node --check` had nothing to check; I ran `npm test` and the cost check anyway.

- **F1 — the off beat now starts after the grip is complete.** The Timing block reads
  `T = timeline(v, { up: [1.4, 0.8, 'out'], on: [2.2, 0.7], off: [5.0, 0.6], down: [5.6, 0.7] })`,
  `clear = inOut(v, 2.9, 0.4, 6.3, 0.4)` and `look`'s last term `between(v, 6.3, 6.7)`. `hk` is unchanged
  (back over 4.6–5.0), so with `off` at 5.0 `out` is still 0 while the hands arrive: the beat list is now
  **hands back 4.6–5.0 → off 5.0–5.6 → down 5.6–6.3 → back to the start 6.3–8**, and no part of the glasses ever moves
  on its own with the hands away. `onEyes(out)` drives them from 2.2 to 5.6, so the three-places table's
  "just in front of his face" row is t 2.2 and t 5.6 and the "worn" row is t 2.9 to t 5.0; *His hands* says "between 2.2
  and 5.6". The down lerp runs 5.6–6.3 and `clear` falls 6.3–6.7 (the *down* and *back to the start* bullets, the
  `look` paragraph and the frame-order line were rewritten to match). `goals.json`: `goes back down` t **[5.6, 6.3]**,
  right-hand `touches` t **[5.1, 6.3]**. `layout.json`: the glasses keys 4.6→**5.0**, 5.4→**5.6**, 6.2→**6.3**, and both
  hands' t ranges to **[5.0, 5.6]**, **[5.6, 6.3]**, **[6.3, 8]**. The plan's two goal bullets (`touches` 5.1–6.3,
  `moves down` 5.6–6.3) say the same.
- **F2 — the nod.** `nod = inOut(v, 4.0, 0.15, 4.15, 0.15)` (no 0.5 factor) and the head is turned with
  `grandpa.turn('Head', 0.25 * nod)` — about 14°, one dip and back by 4.3, before `look` falls at 4.45 — called after
  the look turn and before the glasses are placed, so `onEyes` carries the glasses with it. The beat says **do not use
  `grandpa.nod`** and why (`turn('Head', 0.28·k·max(0, sin(7t)))`: at v ≥ 4.0, 7v is past 28 rad, so the sine is
  negative and the dip is about 0.003 rad). The frame-order line now names both head calls in order.
- **F3 — the flash and the frame.** The flash is `burst(u, { s: 0.035, color: 0xffffff })` (about 0.035u; the plan says
  why `burst(0.04 * u)` would be 0.2·0.04u ≈ 0.008u and invisible) popped at the **upper-outer rim of each ring** with
  `group.worldToLocal(glasses.localToWorld(v.set(±0.10 * u, 0.035 * u, 0.015 * u)))`, −x for `lensL`, +x for `lensR`,
  with the reason (a flash at the lens centres would cover his eyes inside the `sees` window 3.0–3.7). The frame is now
  **one mesh**: `const frame = mesh(merge([bridge, templeL, templeR]), solid(0x20242c, 0.25))`, `merge` imported from
  `../pieces/shape-kit.js`, the plan noting that `G.poly` takes `[x, y, z]` points so the temples really go back in z.
  The imports line gained `smooth` (used by `hk`) and `merge`.

### Checks I ran (the last ones, real output)

- `node scripts/plan-check.mjs w1577670 plans/qwen/qplans/045-megane/layout.json --goals plans/qwen/qplans/045-megane/goals.json --times 0.5,1.8,2.6,3.2,3.9,5.2,6.6`
  (I added t 5.2 for the new off beat):

```
## Goals the layout can check: 5 of 14 PASS

  FAIL the learner sees grandpa: fails at t+5.75 of 38 moments; t+5.75: 79% visible (needs ≥ 80)
  PASS the learner sees the kanji: 38 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he holds the glasses in front of his chest at the start (t+0 to t+1.3): 6 moments, e.g. t+0: at [-0.03, 0.05, 0.18] from grandpa chest
  PASS the glasses show big while he holds them in front of his face (t+2.2 to t+3): 5 moments, e.g. t+2.25: shows 6% as big as the kanji (needs ≥ 5)
  PASS the glasses are right over his eyes while he wears them (t+3 to t+4.5): 9 moments, e.g. t+3: 0.02u apart (needs ≤ 0.09)
  PASS nothing passes into grandpa (the glasses on his face are his): 38 moments, e.g. t+0: nothing passes into it
```

- `npm test`: `tests 75 / pass 74 / fail 0 / skipped 1`, `content check ok: 855 cards`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-glasses$"`: `704 recipes, 0 cost mismatches`.
- I looked at `.cache/plan-check/w1577670/seat.jpg` at those seven moments: grandpa stands to the right of the word and
  is fully inside the picture at all of them, and the glasses' box is on his face from t 2.6 until it comes down.

### The one FAIL, and what I did about it

`the learner sees grandpa` fails at **t+5.75 only**, 79% against ≥ 80 — one percent. It is the blockout's stand-in: the
glasses are one **solid** 0.26 × 0.12 box, and with the new timing it is still in front of his face at 5.6–5.75 on its
way down, so the blockout hides 21% of him there (`faults`: "79% visible (21% behind the glasses)"). The built glasses
are three thin wires with air between them, so they cannot cost him a fifth; I did **not** move a number to hide it
(the reviewer's keys are what the timing now requires) and I did not touch `goals.json` to make it pass. I added two
sentences to the plan's *Known blockout faults* paragraph saying that this is the blockout's box, that the real check is
the built scene, and that the builder should measure it there and report it if the real wires do cost him that much.
Everything else plan-check lists is the same solid-box fault as rounds 1 and 2 (`grandpa PASSES INTO mesh glasses` near
`FistR`/`FistL` while held and near `Head` while worn), which the plan already documents.
