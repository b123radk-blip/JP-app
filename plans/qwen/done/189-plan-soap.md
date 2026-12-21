# Report: 189-plan-soap

## Idea (one sentence)

A woman picks a big pink bar of soap off a dish on a low stand, rubs it with both hands and foam bursts above her
hands, then puts it back.

## Why a child gets it

The soap is the whole picture: a wide bright-pink bar shown 6x real size (11% as big as the kanji from the seat),
held out in front of her, with a white foam puff above her hands at the payoff. Picking it up from a dish and
rubbing it with two hands is the one thing soap is for; nothing else on screen could be mistaken for it.

## What could still look unnatural

- The foam in the layout is a single ball above the hands; the built scene uses `burst` puffs, which may sit a
  little differently against her arms — the builder should keep the puffs above the soap, not over her face.
- The grip was checked with kit_try (hand lands just behind the soap's near face); the built `hold` may need the
  soap shifted a touch in z so the palm, not the fist, rests on it.
- The stand/dish sit at x 0.94, at the right edge of the room; if the dish overhangs the picture edge it is fine
  (the soap is what must stay fully visible — the `sees` goal covers 2.6–4.8).

## Checks

- `plan_lint`: 0 errors, 0 warnings.
- `plan_check` (last run): **18 of 18 PASS** (2 probe goals are BUILD, checked only once built), all four reaches OK,
  no snaps, "no measured faults at any moment".
- Goals line: `Goals the layout can check: 18 of 18 PASS (2 more only once built)`.
