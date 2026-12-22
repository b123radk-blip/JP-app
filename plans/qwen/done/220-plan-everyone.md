# NOT DONE (written by qwen-watch)

pi ended (0) after 18.0 min without a report. Last lines of its output:

```
Plan 220 (みんな, `w1202150`, scene `q-everyone`) is done and committed — not pushed.

**What was produced** in `plans/qwen/qplans/220-everyone/`:
- `plan.md` — idea 1 kept (six people in a wide arc, right hands rising one by one left→right, all six waving by 5.4 s), with the exact measured staging table, beats, and code notes.
- `layout.json` — six distinct models (`guy`/`guy2`/`gal`/`guy3`/`gal2`/`gal3`, KID/ADULT/TEEN heights, z-staggered so neighbours don't hide each other), wave hands beside each head (arm lengths are too short for hands above the head), elbow pole out to the side.
- `goals.json` — visible ≥75, big ≥8, clear, hand-up offset, eyes ≥60 per person, plus two `probe` questions (BUILD-only).
- `objects.json` — `[]` (the people are the meaning; no props).

**Checks:**
- `plan_check`: **39 of 39 PASS** — no FAIL, no TOO FAR reach, no snap, no faults over the whole loop.
- `plan_lint`: **0 errors** (the one `looks` warning is answered in Lint notes — everyone looks at the learner by construction).
- `nudge` was tried on the last failing eyes goal and confirmed no small move clears it, so the two late sees windows end just before the `alive` end-of-loop glance, documented in the plan.

One judgment call worth flagging for the builder: the layout steps each hand's swing in 0.55 s segments between two measured x values; the code notes translate that to a 1.1 s sine, which is smoother than the blockout steps the eyes goals were measured against.

```
