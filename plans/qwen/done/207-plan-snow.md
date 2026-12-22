# Report: 207-plan-snow

## Idea (one sentence)
A girl holds a shallow tray out flat with both hands and white flakes fall into it until the tray is heaped high
with snow, held up for all to see.

## Why a child gets it
The tray is the whole story: flakes visibly fall from above into it (spread over it, not in a line), a white heap
grows in it through the loop, and the last thing held up is the full tray. No words or labels needed; the
`sky:snow` backdrop already on the card supports it.

## What I changed from the first draft
- Nudge moved the girl from x 0.7, z 0.1 to x 0.604, z 0.142 (she was 80–82% visible behind the tray; now 84%+,
  within the 3% tolerance). The tray stayed at x 0.7, so she holds it out to the side.
- Tray shown at 1.3× real size and tilted 40° toward the learner (first draft: real size, 25° — the tray measured
  2% as big as the kanji and its top only 15°; now 10.75% and 29°).
- Hands hold to 7.6 (not 8.0) so they ease back by the loop end — the first version snapped 0.42u at the wrap;
  the heap now shrinks 6.0–7.6 while she still holds it.
- One word in the settled Ideas list, "hat" → "scarf", because plan-lint's worn-hat rule fired on the Ideas text
  (no hat exists in this scene). Scores and the pick are unchanged.

## Checks
- `plan_lint`: **0 errors**, 1 warning (`idle`: the static layout pool vs the falling flakes in the built scene —
  answered in plan.md's `## Lint notes`).
- `plan_check` (last run): **Goals the layout can check: 20 of 20 PASS** (2 more only once built: the two probes).
  No snaps, no TOO FAR reach, no faults except the girl at 84% visible at t+6.25 (within the 3% tolerance).

## What could still look unnatural
- Her right arm is nearly straight at the grip point (0.32u from the shoulder, arm 0.28u; the layout reports it
  "stops 0.04u short"). It passes, but the builder should grip the rim exactly at [0.81, 0.54, 0.27] and not move
  the tray right or forward.
- The heap dome's half-width must stay inside the rim edges (±0.11u) at full scale or the fists will show through
  it in the built scene; plan_check's `clear` skips fists inside a thing the hand is on, so this is on the builder.
- The `snow-tray` object does not exist yet; it is described in `objects.json` for its own object task. The
  layout used a grey box placeholder of the planned size, so the built tray's real shape (walls, rim) is
  untested until then.
