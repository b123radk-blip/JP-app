# Report: 212b-everyone-build.md

## What I changed
- Wrote the `q-everyone` scene in `src/effects/vignettes/q-everyone.js` (replacing the stub): five real
  models (suitWoman, guy2, gal2, guy3, gal3) at ADULT height, 0.42u apart at z 0.2, facing the learner.
  Every frame: `pose('Idle', t)` then `alive` (look easing in/out over 0.4 s in each look window, toward
  the next person's head, the girl toward the woman), `updateWorldMatrix`, then each right hand via
  `handTo('R', W(...), inOut(v, rise, 0.4, 7.0, 0.4))` with a 2.2 Hz side sway scaled by k. Rises at
  0.5 / 1.5 / 2.5 / 3.5 / 4.5; all hands down by 7.4. No props, no particles.
- Catalog line in `src/effects/vcat-qw.js`: `VM(pdc('suitWoman', 'guy2', 'gal2', 'guy3', 'gal3'), ...)`
  with the five models.
- Two hand targets moved from the plan's table (see below): woman2's hand 1.00 -> 0.94, man2's hand
  [1.42, 0.76, 0.34] -> [1.37, 0.76, 0.45].

## Where I left the plan, and why
- The two hand targets above, and nothing else. As written, man2's hand sat at [0.26, 0.16, -0.01] from
  his shoulder (goal needs x <= 0.25, failing t+4.5-5.5 and t+6.8) and at t+4.5 woman2's raised hand
  grazed man2's upper arm (0.03u, failing both `clear` goals). Moving woman2's hand 0.06u left and man2's
  hand 0.05u left and 0.11u toward the learner cleared all three with every other goal intact
  (verified with `try_value` first: 28 -> 31 of 31).

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-everyone.js` / `vcat-qw.js`: no output.
- `node scripts/check-piece-costs.mjs vignette "^q-everyone$"`: `764 recipes, 0 cost mismatches`
- `npm test`: `content check ok: 855 cards ...`, `0 pair(s) at or above 0.72`, `recipe check ok`
- `check_goals` (card w1202150, goals plans/qwen/qplans/212-everyone/goals.json, loop 8):
  `All checks: 31 of 31 PASS`, `Goals: 21 of 21 PASS`, whole loop `no measured faults at any moment`,
  `Snaps: none`, motion 9 of 9, seat 1 of 1, code check 0 errors.
- `motion`: Snaps `none`; right hands move t+0.5-7.4, t+1.5-7.4, t+2.5-7.4, t+3.5-7.4, t+4.5-7.4 (matching
  the plan's rises and the 7.4 return); head looks turn at t+1.0, t+2.0, t+3.0, t+4.0 and t+5.3.
- `seat` (t 1, 3, 5.5, 6.5): all five people 142-160% of the kanji's height, x 63.6-98.4 (right of the
  kanji); woman's eyes 77-79% showing.
- `inspect` (times 1, 3, 5.5, 6.5, loop 8, goals): `No measured faults.`; all five 98-100% visible,
  kanji 100% visible.
- `orbit` render: `plans/qwen/renders/212b-everyone-build.jpg`.

## What I see in the render (each of the six views, one line each, and any fault left)
- front t+0.5: five people standing in a line beside the みんな kanji; t+1.5 the woman's right arm is up.
- right side: the line seen edge-on, people standing on the ground line (tops cropped by the review camera).
- top: the five heads in one row, spaced evenly; the woman's raised arm visible at t+1.5.
- back-left: backs of the five in a row, all facing the learner; no props anywhere.
- front-right: the line from an angle, woman's arm up at t+1.5, everyone else still down.
- low front: five people in a row at ground level, woman waving at t+1.5, kanji to the left.
- No fault left in any view.

## Inspection (POSSIBLE FAULTS lines of the last run)
- None: the report says `No measured faults.` (and `(no fault close-ups: no measured faults)`).
  The only close-proximity notes were hand-to-neighbour gaps of 0.04-0.09u between neighbouring people's
  down hands, which is the 0.42u spacing the plan calls for, not contact.
