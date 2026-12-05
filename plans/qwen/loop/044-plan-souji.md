# Loop: 044-plan-souji.md

Model: qwen4 (Qwen 4 35B A3B (qwen4-local)): pi --provider qwen4-local --model qwen4-35b-a3b --thinking high; repair rounds --thinking high.

Started 2026-12-05T17:30:07.121Z at bfbcf6e.

## Round 1: Qwen builds
pi (qwen4): 0 after 29.9 min.
Watcher's checks: npm test passed; no goals to check
Opus reviews (call 1 of 2)
Opus: needs_opus (list-price estimate $0.58: on a subscription it is not billed per call)

> This round was a plan task, so there is no new scene code. The orbit, motion and inspect pictures show the older q-sweep build. The plan itself is checked and consistent (9 of 11 PASS, no faults), but its design is too weak for a card meaning 'cleaning; sweeping': it drops the dust on a wrong premise, leaves half the loop idle, uses a flat blue slab as the dustpan, and uses the hand goal PLANNING.md warns against for this very card. Fixing the dust and the stroke layout is a redesign, not a fix.
- F1 (plans/qwen/qplans/044-souji/plan.md, section 'Why there is no dust'; goals.json (the verb's 'in' goal is left out)): The plan drops the dust because 'a heap can only be pushed one way, so it can never come back before the loop ends'. That is not true: the dust can shrink to nothing on the pan (a vanish beat) and grow back on the floor during the idle. Without dust nothing on screen gets cleaner, so 'cleaning' depends on a broom wiggling beside a blue tile. plans/qwen/verbs/sweep.json requires `in: dust of dustpan`, min 80. -> Put the dust back and add the verb's third goal. Because every stroke ends at the same x (head front edge 0.765), only the first stroke could ever touch the dust. So step the strokes toward the pan (for example, head out-ends at 0.62 / 0.70 / 0.78, each 0.18 long, the hips stepping with them). Each stroke then pushes the pile from behind by the contact length, and the third one leaves it on the pan. The pile then shrinks to 0 on the pan, and the broom and the pile return during the idle. This changes the stroke layout, so Opus should re-plan it.
- F2 (plan.md, beats table (4.17 to 8.0 Idle)): The action takes 0.9–4.17 s and the man stands still for the remaining 3.8 s, almost half of the 8 s loop. A learner who looks during that half sees a man holding a broom, not sweeping. -> Spread the sweeping over about 0.9–6.5 s (more or slower strokes plus the dust-on-pan beat). Keep the return to the start pose at about 1–1.5 s. Move the verb goals' `t` window to match.
- F3 (plan.md, the dustpan row; layout.json, 'dustpan'): The dustpan is a 0.36 × 0.016 × 0.24 flat box tilted 22° toward the learner. It has no walls and no handle, and its 'mouth' faces the learner while the strokes come at it from the side (−x). From the seat it reads as a blue tile at 9% of the kanji's size. -> Make it a dustpan: a floor plate with a back wall and two low side walls, open toward −x (the broom), plus a short handle. Keep its front lip on the floor at x 0.75. Set the `big` goal to 8 or more.
- F4 (goals.json, the two hand goals ('point' … 'near': 'handle', within 0.12)): plans/haiku/PLANNING.md (table, 'a hand holds a prop') names 掃除 as the example where a `near` check on the fist's centre passes even though the hand misses a slanted handle. 0.12u is also looser than the handle's own radius by a factor of six. -> Replace both with `{ "touches": "handle", "by": "guy2 right hand", "within": 0.015 }`, and the same for the left hand. Show them as BUILD in the plan if the blockout cannot measure them.

## Outcome: NEEDS OPUS: the plan itself needs work (see the summary) (31.8 min, 1 Opus call)
