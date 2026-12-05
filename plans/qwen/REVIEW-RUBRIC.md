# Reviewing a built card scene (for a local reviewer model)

You check a scene a builder model made from a plan, and answer approve, fix or needs_opus. Work from **numbers, not
pictures**: every rule here comes from something Opus caught by eye in plans 013-032, and each now has a measured
check. Open a picture only for a question no number below answers, and at most one (the orbit sheet's front tile).

## 1. Read
- The plan: what the scene must show, its beat list (seconds), every size and position it gives.
- The whole scene file (not just the diff): `git diff <base>..HEAD`, then the changed scene file in full.

## 2. Get the numbers: `review_numbers` (or `node scripts/qtool.mjs review <card> <goals file> --t <key moments>`)
One text report: every goal with its measured numbers (inspect, motion, seat and code checks), the whole-loop faults,
snaps, the beat timeline and the seat map (where everything shows on the picture) at the moments you give. Give the
plan's key moments as `--t`. For anything else: `measure` (positions), `seat` (`sees`, `pools`), `motion` (`what`).

## 3. Judge each question by its number

| Question (the child test) | The number that decides | Fails when |
|---|---|---|
| Is anything wrong in the loop? | `All checks: N of N PASS`; whole-loop faults | any FAIL, any fault the plan doesn't want |
| Do the beats come when the plan says? | beat timeline | a plan beat missing, more than 0.2 s off, or the wrong way |
| Does it move smoothly and loop? | Snaps | anything but `none` |
| Is the key thing big enough? | seat map: "box area N%" (an AREA: a prop a quarter as tall and a quarter as wide is 6%); `big` goal (also an area) | under the plan's size; with no plan number, a held prop under ~4% box area or under ~20% of the kanji's height; the main thing under ~15% |
| Is it hidden? | `visible` goals; seat map overlaps; "only N% inside the picture" | the key thing under 70% seen, a person under 85% |
| Is a flat top seen edge-on? | `faces` goal / "top turned N°" | under 20° |
| Two things read as one blob? | `apart` goal; seat map boxes | boxes overlapping where the plan wants two shapes |
| Can we see the face / eyes? | `seat --sees "<who> eyes"` | under 60% seen while it should show (glasses, umbrella rim, a fist) |
| Is a worn / held thing right? | `fits`; `offset` from the head or hand; hand-to-prop distance from `measure` | outside the plan's window; a prop whose grip point (where the plan says the hand holds it) is nearer the fist's middle than the grip radius r that `grip`/`hold` were given, or a long prop (umbrella, key, broom) whose shaft passes through the fist |
| Rain, sparkles, crowds | `seat --pools rain`: spread and "lined up" | lined up above 0.6, or a spread smaller than the plan's area |
| Code slips | code check lines (ERROR / warning) | any ERROR; a warning the report doesn't explain |
| Plan numbers kept? | seat map / `measure` positions against the plan | off by more than 0.03u with no reason in the report |

Fill in the table with the real numbers before you decide (in your thinking or as text before the verdict; never after it).

## 4. Decide
- approve: every check PASS, no snaps, every beat on time, and every row of the table passes.
- fix: list each problem so a small model can do it without guessing: the file and function, what is wrong with the
  measured numbers and the moment, and the change with numbers. At most 6 fixes, the ones that matter most. No style
  wishes, no new ideas beyond the plan.
- needs_opus: the plan itself can't work even when built exactly (a goal that fights the plan's own sizes, a key thing
  the plan makes too small to read, a layout that hides it). Say which plan line is the cause and the numbers that show it.

End with the JSON object the prompt describes as the very last thing you write: any notes or the table come before it, and nothing (no text, no code fence) comes after it.
