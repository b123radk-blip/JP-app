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

## Round 2: Qwen fixes
pi (qwen4, --thinking high): 0 after 1.0 min.
Watcher's checks: npm test passed; no goals to check
Opus reviews (call 2 of 2)
Opus: fix (list-price estimate $0.53: on a subscription it is not billed per call)

> Both round-1 fixes are in: the ask and take text now matches the layout, and both clear goals cover 0–8. The story reads as borrowing and plan-check passed with no faults. One grip call and two goal windows still disagree with the plan's own grip ramps, so a scene built exactly as written would fail its goals. (This is a plan task, so orbit, motion and inspect rendered the existing q-borrow scene, not this plan. That scene has no faults and no snaps.)
- F1 (plans/qwen/qplans/043-kariru/plan.md, Timing, the 4.5–4.9 beat ("his right palm joins its left face")): It says grip('R', MID, AX, r, k), but MID is the name of the book's 'held out' point in the path table (0.72, 0.46, 0.10). Over 4.5–4.9 the book is moving from MID to CHEST. Taken literally, his right palm aims at MID's left face (x 0.58). The plan itself says his right hand can only reach x ≈ 0.72, and the goal wants it at [0.72, 0.46, 0.08], which is CHEST's left face. -> Write grip('R', bookMid, AX, r, k), where bookMid is the book's current middle that frame (the lerp of MID → CHEST on the 4.3–4.9 beat). Add one line under 'Held, never inside a fist': every grip's middle argument is the book's current middle, never a fixed table point. Rename the variable in the 2.6–3.1 beat the same way: grip('L', bookMid, −AX, r, k).
- F2 (plans/qwen/qplans/043-kariru/goals.json, the goal 'her right palm is on it again when she takes it back', and plan.md's 5.9–6.4 beat): Her grip amount ramps 0 → 1 over 5.9–6.4, but the goal wants her palm within 0.06 of [0.58, 0.48, 0.10] from t 6.1. At 6.1 the ramp is at about 0.35 (eased), so her hand is still roughly 0.2u short and the goal fails once built. The blockout passes only because its hands jump straight to their targets. -> Set that goal's "t" to [6.4, 6.9]. Leave her ramp at 5.9–6.4, so she reaches while he brings the book out and has it before he lets go at 6.4.
- F3 (plans/qwen/qplans/043-kariru/goals.json, the goal 'he brings it back with his left hand still on it'): Its window is t [6.1, 6.5], but the plan has his left grip go 1 → 0 over 6.4–6.8. At 6.5 his hand is already about 0.05u or more on its way to his side, right at the 0.06 limit. -> Set that goal's "t" to [6.1, 6.4], so it ends when his letting go begins. Then re-run plan-check and put the new Goals line in the report.

## Round 3: Qwen fixes
pi (qwen4, --thinking high): 0 after 0.8 min.
Watcher's checks: npm test passed; no goals to check
## Outcome: NOT DONE: checks pass but the 2 review calls are used (14.8 min, 2 Opus calls)
