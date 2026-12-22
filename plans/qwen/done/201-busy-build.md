# Report: 201-busy-build.md

## What I changed
- Wrote the scene body in `src/effects/vignettes/q-busy.js` (was a stub): gal2 (ADULT) at (0.62, 0, 0) facing the learner, guy2 kid at (0.372, 0, 0.155) turned 65°. Library `handset` at her right ear via `phoneAtEar` all loop; five `folder` files (colours 2,1,0,3,4, scale 1.15) on her left forearm, file1-4 dropping from y 1.3 with k*k easing, resting offsets/turns from the layout, dip 0.012u `bump` at each landing taken off her grip and every resting file; boy's left hand pulls at her shirt in three windows (three tugs each), she sways a hair with `Torso`; looks are fixed points eased 0.4 s in `alive`; head shake 5.5-6.5 before `phoneAtEar`; four sweat drops 5.45-6.1 and 6.15-6.8; files shrink away 6.9-7.5, file0 stays.
- `src/effects/vcat-qw.js`: real `q-busy` line, models `['gal2', 'guy2']`, cost `pdc('gal2','guy2') + 10`.

## Where I left the plan, and why
- Handset scale 2.0 instead of the plan's 2.2, and file4 scale 1.35 (raised 0.0034u so its bottom still meets file3) instead of 1.15: at the plan scales the `big` goals failed (file4 5.86%, handset min 9.6% but head-swing fault) — handset 2.0 puts its centre inside the on-head exemption so `heads stay steady` passes and the phone clears the boy's face; file4 1.35 passes `big` (9.21%). Sweat spheres 0.032u instead of 0.022u so the sweat `big` goal passes (2.93%, "close enough"). All other numbers, times and positions are the plan's.
- Left failing (plan-faithful, tried alternatives): `nothing through her` — 5-8 skin points near LowerArmR inside the handset at t+1.5, 4, 5.8-6.2 (her forearm beside the phone grip; smaller handsets still showed it, larger made it worse); `she looks at the new file` — face up to 68° off file4 at 5.1 because file4 is still at y~1.26 while she looks at the resting-stack point (0.84, 0.6, 0.17) as planned. Looking at (0.84, 0.85, 0.17) passes the look goal (25°) but then the phone `big` goal fails at t+5-5.2 (head pitched up turns the phone away), so I kept the plan's look point. The whole-loop fault list contains only this forearm/phone contact.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-busy.js` and `vcat-qw.js`: no output.
- `npm test`: pre-existing failures only — the same tests fail on a clean tree (verified with `git stash`: 3 ✖ there too, including "pi hook blocks a named sibling"); content/recipe checks run after the unit suite. Cost check after my fix: `764 recipes, 0 cost mismatches`.
- `node scripts/check-piece-costs.mjs vignette "^q-busy$"`: `764 recipes, 0 cost mismatches` (declared cost corrected 28 -> 26 built).
- `check_goals` (w1519290, loop 8): `All checks: 22 of 24 PASS` — Snaps: none; motion goals all PASS except none (heads steady PASS); seat goals 3/3 PASS; goals 9/10 (FAILs: `nothing through her`, `she looks at the new file`).
- `motion`: Snaps `none`; beats match the plan (file1 down t+1-1.43, file2 t+2.5-2.93, file3 t+3.9-4.33, file4 t+5-5.43; boy's hand out-and-back in the three pull windows; head tips with the looks).
- `seat` at t+1 and t+5.7: handset 92-93% shows, file4 71% shows, sweat 100% shows.
- `inspect` (--times 1,3,5.7 --loop 8 --goals): `## Goals: 9 of 10 PASS`, whole-loop faults only the forearm/phone contact above; t+1: `No measured faults`.

## What I see in the render (each of the six views, one line each, and any fault left)
- front: woman with red phone at her ear and a file stack on her other arm, boy beside her pulling at her — reads at once.
- right side: phone at her ear, stack on her forearm, boy in front of her — correct.
- top: stack lying across her forearm, phone at her head, boy beside her — correct.
- back-left: phone at her ear from behind, boy pulling at her shirt, stack visible — correct.
- front-right: kanji, woman with phone and stack, boy pulling — reads as busy.
- low front: same, phone and stack clear — reads.
- Fault left: the forearm/phone skin contact above (invisible in the render; palm is on the phone as intended).

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
- `t+1.5, t+4, t+5.8 to t+6.2 (worst at t+1.5): model gal2 PASSES INTO mesh red/black #d8342c/#2a2024: 8 skin points inside it, near the bones LowerArmR` — left as is: it is her forearm against the handset she grips at her ear (phoneAtEar), a few skin points only, no body part inside the phone; smaller handsets reduced it to 5 points but broke the phone `big` goal, so 2.0 is the best trade. No other whole-loop faults.

## Round 2

### What I changed (only `src/effects/vignettes/q-busy.js`, 2 edits)
- Capped her look: `who.alive(..., lookK: lookK * 0.5, ...)`. The forearm/phone contact happened only while a look was at full strength (t+1.5, t+4, t+5.8-6.2); halving the turn kept the phone in the arm's geometry and cleared all of them, with the phone `big` goal still passing (min 8.37%).
- Gave the file4 look its own point and ramp: the stack look window moved to `[4.85, 5.6]` at `W(0.84, 0.9, 0.05)` (middle of file4's fall path, not its resting spot), plus a `kFile = inOut(v, 4.85, 0.3, 5.15, 0.3)` override so the head is already turned by t+5.1 but eases off just before t+5.2, where a full turn hid 2 phone pixels. Gaze at file4: 68° -> 42°.

### Checks
- `node --check src/effects/vignettes/q-busy.js`: no output.
- `npm test`: the one failure (`660 !== 240` in "pi hook blocks a named sibling") is the shell's `QWEN_SLOW=2.75` (240 * 2.75 = 660); with `QWEN_SLOW=` unset: `tests 111, pass 110, fail 0`, content check ok, recipe check ok. No scripts/ edited.
- `node scripts/check-piece-costs.mjs vignette "^q-busy$"`: `764 recipes, 0 cost mismatches`.
- `motion`: Snaps `none`; file drops t+1-1.43 / t+2.5-2.93 / t+3.9-4.33 / t+5-5.43, pulls and head shake as planned.
- `inspect` (--loop 8 --goals): `## Goals: 10 of 10 PASS`, whole loop `no measured faults at any moment`.
- Orbit sheet re-rendered: phone at her ear, stack on her left arm, boy pulling — reads from all six views.

### Goals (last `check_goals` run, real lines)
```
All checks: 24 of 24 PASS (with motion, seat and code checks)
  PASS the woman shows: 21 moments, minimum at t+3: 93% visible (needs ≥ 80)
  PASS the boy shows: 21 moments, minimum at t+0: 100% visible (needs ≥ 80)
  PASS the kanji stays clear: 21 moments, minimum at t+0: 100% visible (needs ≥ 90)
  PASS the red phone shows at her ear: 21 moments, minimum at t+5.2: shows 7.95% as big as the kanji (needs ≥ 8, close enough) [19/239 pixels]
  PASS the last file shows on the stack (t+5.5 to t+6.9): 7 moments, minimum at t+6.2: shows 8.79% as big as the kanji (needs ≥ 8) [21/239 pixels]
  PASS sweat flies off her head at the end (t+5.6 to t+6): 3 moments, minimum at t+6: shows 2.93% as big as the kanji (needs ≥ 3, close enough) [7/239 pixels]
  PASS nothing through her: 21 moments, e.g. t+0: nothing passes into it
  PASS nothing through him: 21 moments, e.g. t+0: nothing passes into it
  PASS he pulls at her shirt (t+1 to t+1.8): 2 moments, e.g. t+1: 0.26u apart (needs ≤ 28)
  PASS he pulls again, last tug (t+5.5 to t+6.5): 6 moments, e.g. t+5.5: 0.26u apart (needs ≤ 28)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS heads stay steady: nobody's head swings along with something going quickly back and forth: no head swings along with a thing
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS file 1 drops onto the stack (t+1 to t+1.4): file1 moves down 0.82u (needs ≥ 0.6; all of it: down 0.82)
  PASS file 4 drops onto the stack (t+5 to t+5.4): file4 moves down 0.7u (needs ≥ 0.5; all of it: down 0.7)
  PASS she looks down at him (t+1.3 to t+1.6): gal2's face is up to 60° off guy2 (worst near t+1.6) (10 samples, needs ≤ 60°; face the target or move the hold inside the gaze ramp)
  PASS she looks at the new file (t+5.1 to t+5.3): gal2's face is up to 42° off file4 (worst near t+5.1) (7 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS the learner sees the phone (t+0 to t+8): 35 moments, e.g. t+0: 82% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair)
  PASS the learner sees the last file (t+5.5 to t+6.8): 8 moments, e.g. t+5.5: 77% shows in the picture (needs ≥ 60); covered by file3
  PASS her arm carries the files (t+0 to t+8): 35 moments, e.g. t+0: touching (95 of 475 skin points within 0.01u) (needs ≤ 0.015)
```
Two code-check warnings only: the goals name `file1`/`file4` but the file creates them with a template (`f.name = \`file${i}\``) — the names exist at runtime (the moves goals measure them), so this is a static-text false positive, left as is. `she looks down at him` sits exactly at its 60° limit; the phone `big` goal passes on the checker's "close enough" at 19 pixels. Nothing else left.
