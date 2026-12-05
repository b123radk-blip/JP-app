# Loop: 043-plan-kariru.md

Model: qwen4 (Qwen 4 35B A3B (qwen4-local)): pi --provider qwen4-local --model qwen4-35b-a3b --thinking high; repair rounds --thinking high.

Started 2026-12-05T17:15:15.508Z at 91b96d0.

## Round 1: Qwen builds
pi (qwen4): 0 after 10.1 min.
Watcher's checks: npm test passed; no goals to check
Opus reviews (call 1 of 2)
Opus: fix (list-price estimate $0.64: on a subscription it is not billed per call)

> The plan works as a story: the book leaves the girl, the boy holds it at his chest, then it goes back to her hand, and that loop reads as borrowing from the learner's seat. plan-check passes 18 of 18 checkable goals and finds no fault over the whole loop. Two places where the text and goals would mislead a builder need fixing. The plan is also not blind: Qwen says it opened q-borrow.js, so its story copies the scene already built (the render matches it), and brad/Opus should decide whether it still counts as a blind trial.
- F1 (plans/qwen/qplans/043-kariru/plan.md, Timing, the 1.0–1.8 'he asks' beat and the 3.0–3.4 take beat): The ask amount is inOut(v, 1.0, 0.8, 2.6, 0.4), which says both hands are back at his sides by 3.0. The next beat then raises his left hand to grip the book from 3.0 to 3.4. Built as written, his left hand drops and comes straight back up. layout.json instead moves it directly from the ask point (0.86, 0.44, 0.18) to the book's right face (0.86, 0.47, 0.10) at 2.7. -> Make the text match the layout. Only his right hand returns to his side, over 2.6–3.0. His left hand stays forward and moves from the ask point to [0.86, 0.47, 0.10] over 2.6–3.0 (lerp), and its grip amount goes 0 → 1 over 2.7–3.1 so it never drops. Change the left-grip line in 'Grip amounts' to match, and keep the goal 'his left palm takes the book's right face' at t [3.3, 4.3].
- F2 (plans/qwen/qplans/043-kariru/goals.json, the two 'clear' goals): 'nothing passes into the girl' only covers t [4.4, 8] and 'nothing passes into the boy' only [0, 3.2]. Each one skips exactly the stretch when that person holds the book (her 0–4.3, his 3.0–6.8), which is when a fist inside the book is most likely. In plan 038's layout, gal2 at t+0–0.5 and guy2 at t+4.5–7 both PASSED INTO the book. The blockout for this plan shows no fault over the whole loop, so the full window costs nothing. -> Set "t": [0, 8] on both clear goals and run plan-check again. It should still report 18 of 26 PASS and no measured faults; if not, move the palm points 0.01–0.02u further out along the book's ±x until it does.

