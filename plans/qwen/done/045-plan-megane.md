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