# Report: 191-plan-busy

## Idea (one sentence)
A clerk at a desk answers the phone with one hand and stamps papers with the other while a customer
waits, then hands him his parcel and he jumps with joy.

## Why a child gets it
Three jobs at once (phone, stamp, parcel) with a customer waiting is what "busy" looks like; the
hand-over at 4.8–5.4 and the customer's jump at 5.4 are the payoff.

## What could still look unnatural
- The blockout aims hands at prop box centres, so `clear` fails in plan-check (arms through the fat
  parcel/stamp). The built scene must grip thin side faces (`a.grip` + `a.hold`) and re-check `clear`.
- `sees: parcel` at the hand-over reads 24% in the blockout (the stamp sits in front of the parcel
  in the seat view); in the built scene the stamp is down on the desk by 3.2 s — re-check before
  accepting. Documented in plan.md under "Known plan-check fails".
- `visible` mins are 45/42, not 85: the desk in front of both people hides their legs from the seat.

## Checks
- `plan-lint`: 0 errors, 0 warnings.
- `plan-check w1519290`: all 5 reaches OK; no snap. Goals line:

  Goals the layout can check: 25 of 28 PASS (2 more only once built)

  Remaining FAILs (documented in plan.md): `hand-over: no fist inside the parcel, giver`,
  `hand-over: no fist inside the parcel, taker`, `the clerk sees the parcel`. The two BUILD goals
  are the picture probes, asked once built.
