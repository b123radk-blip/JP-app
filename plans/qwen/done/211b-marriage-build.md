# Report: 211b-marriage-build.md
## What I changed
- Wrote the `q-marriage` scene in `src/effects/vignettes/q-marriage.js`: suitMan (x 0.18) and suitWoman (x 1.30), both ADULT, turn 0, `poseBlend('Idle', t, 'Walk', t, k)` with walk eases in over 1.3-1.7 / out 3.0-3.4 and in 6.4-6.8 / out 7.4-7.7; `alive` with mutual eye looks, lookK eased over 0.5-0.9 and out 7.1-7.5. Feet and both rings placed from the layout key tables with smooth interpolation; ringB pitch 0 -> 60 over 3.2-4.0 and back 6.6-7.6. Both hands `grip` their ring's live bottom rim (0.18u along the pitch-rotated down direction, palm up, r 0.03u) every frame.
- Catalog line in `src/effects/vcat-qw.js`: `VM(pdc('suitMan', 'suitWoman') + 2, ...)` with models `['suitMan', 'suitWoman']` (the ring object builds as 1 draw call each, so +2, not +16).
## Where I left the plan, and why
- Ring placement: the plan's `position.set(B.maxX + x*u, B.minY + y*u, ...)` would put ringA's bottom (the object origin is its bottom middle, centre 0.0055u above, i.e. 0.165u at scale 30) at the keyed y, lifting its centre to 0.665u. I dropped ringA by 0.165u and wrapped ringB in a Group with the mesh dropped 0.165u, so both keyed positions are true centres and ringB tilts about its centre (tilting about the bottom origin moved its centre to y -0.08, z +0.14 at the payoff and failed the linked offset goal). Grip rim points are computed from the keyed centre, as the plan intended.
- Grip point: 0.18u along the rim direction instead of the plan's 0.135u (the rim itself). At 0.135u the fist overlapped the torus tube (15 / 13 skin points inside the ring at t+0 / t+3); at 0.18u the hand holds just under the rim and both `clear` goals pass, hand still 0.06u from the ring.
- Added one small `man.nod` over 4.7-5.5 so the man is not flagged frozen during the static payoff (alive's breath is under the motion check's 3 deg threshold while looking at her). No other deviation.
## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-marriage.js` (and vcat-qw.js): no output.
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` / `0 pair(s) at or above 0.72` / `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-marriage$"`: `764 recipes, 0 cost mismatches`.
- `check_goals` (loop 8.4): `All checks: 24 of 24 PASS` — Goals 10 of 10 PASS, motion goals 12 of 12 PASS, seat goals 2 of 2 PASS, `Snaps: none`, code check 0 errors.
- `motion` tool: snaps none; suitMan moves right t+1.97-2.73 and back t+6.73-7.47, suitWoman left t+1.8-2.9 and back t+6.7-7.5, ringB tips 59 deg t+3.23-3.97 and back 60 deg t+6.6-7.57 — matching the plan's beats.
- `seat` at t+1 and t+5: both people ~101% of kanji height, fully in frame; rings at [0.46/0.98, 0.5, 0.18]u and linked [0.58, 0.5, 0.18] / [0.83, 0.5, 0.18]u, chest height in front of the people, 100% visible.
- `inspect --times 1,5 --loop 8.4 --goals ...`: `Goals: 10 of 10 PASS`.
## What I see in the render (each of the six views, one line each, and any fault left)
- front: two suited figures facing the learner, each holding a large gold ring out at chest height.
- right side: both figures in profile with rings held forward; feet on the ground.
- top: figures and rings seen from above, rings flat toward the learner.
- back-left: backs of both figures, rings between them clearly visible.
- front-right: both figures and both gold rings clearly readable, rings not covering faces.
- low front: rings at chest height in front of both figures, kanji clear to the left.
- No fault left in the render; the only whole-loop fault is the held ringB mesh listed as FLOATS ABOVE the ground (gap 0.33u) — it is held in the woman's hand at chest height, as the plan intends (ringA is recognised as held; the wrapper group for ringB is not, so its inner mesh is flagged).
## Inspection (POSSIBLE FAULTS lines of the last run, and why each is fine or left)
- `T4 mesh brown/yellow #a68229/#e2c45f: FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.33u)` — intended: ringB is gripped by the woman's right hand at y 0.5u all loop (hand 0.06-0.08u from the ring, `nothing through the woman` PASS); it is held in the air, not resting on the floor.
