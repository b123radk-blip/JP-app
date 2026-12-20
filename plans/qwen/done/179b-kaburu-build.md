# Report: 179b-kaburu-build.md

## What I changed
- `src/effects/vignettes/q-put-on-head.js`: replaced the stub with the `q-put-on-head` scene. gal2 (`ADULT`)
  holds the library `straw-hat` (named `sun-hat`) with both hands via `grip` from below, lifts it over her head,
  sets it on with `wear(..., 0.16)` eased in/out 0.4 s, bounces once (4.2–4.6), nods (5.2–5.6), then lifts it
  off and brings it back to the hold place. `alive(..., glanceK: 0)`, `bow` 0.15 into the set-down.
- `src/effects/vcat-qw.js`: catalog line `VM(pdc('gal2') + 1, ...)` with `['gal2']`.
- Renders in `plans/qwen/renders/179-kaburu/` (inspect + orbit `179-kaburu.jpg`).

## Where I left the plan, and why
- Lift reaches the 0.96 peak at 1.3 s (plan: 1.8 s via a 1.4 s intermediate at 0.72). With the plan's timing the
  hat's disc cut through her head at t+1.5 (205 skin points, `clear` FAIL); at 1.3 s the head faults are gone.
  The 0.92 plateau at 2.0–2.2 and the 1.8–3.2 descent are kept as planned.
- Descent on the return stays at 0.95 until 6.6, then drops to the hold place by 7.0 (plan: down through
  0.72 at 6.5). The 6.5 intermediate put the hat through her head (134 points).
- Hold grip points moved from (0.33, 0.31, 0.18) to (0.29, 0.28, 0.12) (left mirrored), and the same for the
  6.6–7.0 return. The plan's points left the right forearm clipping the brim (13 points); the moved points
  reduce it but do not remove it (see below).
- `wear` rim radius 0.16 instead of 0.137. Measured: 0.137 and 0.16 both leave the `fits` gate failing at
  t+4–5 (hat bottom measured 0.88 vs head top 0.93 at t+4, so it is seated by eye; the checker finds fewer
  than 8 head points above the brim plane at those moments). 0.19 was tried and is worse (hat sinks too low,
  covers 69%, `sees` drops below 60%). Kept 0.16.
- Catalog cost: plan said `pdc('gal2') + pdc(2)`; `pdc(2)` is not a model name and evaluates to 0, so the
  built cost (11) did not match. Used `pdc('gal2') + 1` (gal2 = 10 draw calls, hat = 1 merged draw call).
- `git add -A` for the code commit also swept in three already-modified files I did not touch
  (`plans/qwen/loop/179-plan-kaburu.md`, `plans/qwen/queue/179b-kaburu-build.md`, `plans/qwen/results.md`).
  Flagging it rather than rewriting history.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-put-on-head.js && node --check src/effects/vcat-qw.js`: no output.
- `npm test`: `ℹ pass 117 / fail 0`, `content check ok: 855 cards`, `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-put-on-head$"`: `754 recipes, 0 cost mismatches`.
- `motion`: `Snaps: none`; timeline: hat up 0.61 at t+1–1.3, down 0.04 at t+1.8–2.17, bounce t+4.2–4.6,
  nod t+5.2–5.47, hat down 0.6 at t+6.6–7. Motion goals 6 of 6 PASS.
- `check_goals` (loop 7): `All checks: 15 of 17 PASS`; `Goals: 3 of 5 PASS`. Motion goals 9 of 9 PASS,
  seat goals 3 of 3 PASS, code check 0 errors.
  - PASS big (15.12% ≥ 8), visible gal2 (82% ≥ 80), visible kanji (100% ≥ 95)
  - FAIL fits (t+4 to t+5): "sun-hat is not on gal2's head (its bottom is not below the top of a head, near it)"
  - FAIL clear (t+0.5 to t+1): "model gal2 PASSES INTO mesh straw-hat: 12 skin points inside it, near the bones LowerArmR"
- `inspect` (last run): `## Goals: 3 of 5 PASS` (same two FAILs); whole-loop faults: gal2 82% visible
  t+0–1 (the hold itself, per plan lint notes), the LowerArmR clip t+0.5–1, and at t+3 (blend moment)
  "covers 75% of the head and hair above its bottom; its middle is 0.08u from the head's middle".

## What I see in the render
- Front t+0.6: hat held low in front of her, both hands under the brim — reads clearly.
- Right t+0.6: hat in front of her torso, arms forward under the brim.
- Learner's seat t+0.6: girl small at right of the word, hat visible, eyes show.
- Front t+1.6: hat above her head, arms raised — the lift reads.
- Right t+1.6: hat above head, clear of it.
- Learner's seat t+1.6: hat over her head.
- Front t+2.6: hat on her head, arms down at her sides.
- Right t+2.6: hat seated on her head.
- Learner's seat t+2.6: hat worn, head turned slightly (bow easing out).
- Front t+3.6: hat worn, hair at the sides, face clear.
- Right t+3.6: hat worn, seated on the head.
- Learner's seat t+3.6: hat worn on her head.
- Front/right/learner t+5.4: hat still worn, bounce over, nod next.
- Orbit sheet (`179-kaburu.jpg`): same story from six angles; no floating or sunk props seen.

## Inspection (POSSIBLE FAULTS of the last run, and what is left)
- gal2 82% visible t+0–1, 18% behind the sun-hat: fine — the hold itself, per the plan's lint notes.
- LowerArmR: 12 skin points inside the straw-hat at t+0.6 (11 at t+1.0): LEFT. The fist rests under the
  brim edge and the grip's inward offset puts a few forearm points into the brim mesh. Tried hand points
  outward/down/closer, grip `out/down` 0.3/0.4, and grip radius 0.05 — the count barely moves (12–13).
  The `touches` goal passes, so the hand is on the hat; this looks like a kit-grip offset limit, not a
  placement error. Opus may want the grip target pushed further under the brim, or the clear goal excepted
  for the holding hand.
- `fits` FITS BADLY at t+3 (blend moment, covers 75%, off 0.08u): transient while the wear blend ramps;
  at t+3.6+ the checker instead finds the hat "not on" the head at all (see Checks). The hat is visibly
  seated on her head in every worn render. The rim radius was measured (0.137, 0.16, 0.19) and 0.19 is
  worse; I could not get the checker's ≥8-points-above-the-brim gate to fire at t+4–5 — likely a hair
  sampling issue at the brim height rather than a real mis-seat. Left failing, honestly.
