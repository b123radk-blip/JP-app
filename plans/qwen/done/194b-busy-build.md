# Report: 194b-busy-build.md

## What I changed
- Replaced the `q-busy` stub in `src/effects/vignettes/q-busy.js` with the scene from the plan: gal2 (Idle, `alive`)
  grips the library phone (`OBJECTS['phone'](u*3, {on:1})`) at her ear and the bag (`OBJECTS['bag3'](u*1)`) by its
  strap the whole loop; guy2 (Idle, `alive`) moves the library parcel (`OBJECTS['parcel'](u*1)`, already built with
  merged tails in one `parcel` mesh) through the layout's 13 keys, dips and slides it out 2.2–3.4, holds it out
  3.4–4.6 while gal2 shakes her head and looks at it, takes it back, bows and sets it on the ground 4.6–5.6 (she
  nods), and bows and lifts it back to his side 6.5–7.8. Loop 8 s, pure functions of `v`.
- Wrote the real catalog line in `src/effects/vcat-qw.js`:
  `VM(pdc('gal2', 'guy2') + 6, '忙しい (gal2, guy2): ...', ['gal2', 'guy2'])` (phone 2 + bag3 3 + parcel 1 draw calls).

## Where I left the plan, and why
- Parcel grip: the plan's `grip(..., 0.03u)` put the fist inside the box (180 skin points inside, touches FAIL).
  I used `handTo` to a point 0.23u from the parcel centre toward guy2's shoulder, with each hand's grip easing
  in/out over 0.4 s (hard on/off switches snapped 0.38u at the hand changes). Contact is still touching at
  3.4–4.4, and penetration dropped to 10 skin points at one moment only (see below). I did not use `hold()` for
  phone/bag/parcel, as `hold()` repositions the prop from the palm and would have moved the keyed phone/bag;
  `grip` alone brings the hand to the fixed keyed props (both touches PASS).
- Phone key x 0.40 → 0.37 (grip centre likewise): gal2 visible rose from 83% to 86% (goal ≥85); phone still
  sits at [-0.13, 0.01, 0.18] from her head middle, inside the goal window.
- Parcel key at 3.1 s: x 0.86 → 1.15: at t+3 the parcel previously sat almost exactly over guy2's torso
  (68% visible, goal ≥70); now all 18 moments PASS.
- Head shake uses `turn('Head', 0, 0.21 * sh, 0)` (yaw, side to side) rather than the plan note's third
  argument; the nod uses `0.25 * bump(v, 4.8, 0.6)` as planned.

## Checks (paste the real last lines of each)
- `node --check` on both changed files: OK (no output).
- `npm test`: `content check ok: 855 cards ... recipe check ok` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-busy$"`: `757 recipes, 0 cost mismatches`.
- `motion` (loop 8): `Snaps: none`. Beats match the plan: parcel left 0.52u t+2.2–3.4, right 0.58/down 0.44
  t+4.6–5.6, up 0.4 t+6.9–7.8; guy2 right hand moves t+2.2–3.4 and t+4.6–6.07, left hand t+6.3–7.9;
  gal2 head t+3–5.6 (look/shake). Motion goals 6 of 6 PASS.
- `check_goals` / full `inspect --loop 8 --times 1,4,5.5 --goals ...`: **Goals: 9 of 10 PASS**. The one FAIL:
  `nothing passes through guy2: fails at t+2.5 of 18 moments; t+2.5: model guy2 PASSES INTO mesh parcel:
  10 skin points inside it, near the bones FistL` — during the left→right hand change while the parcel dips.
  All other goals PASS (big/sees/visible gal2 86, guy2, kanji; all three touches; phone at ear; parcel rests;
  moves/still; both looks). Probe goals are blockout-only and were not run by check_goals.
- `seat` at t+1, 4, 5.5: phone 100%, bag 96–97%, parcel 99–100% shown; phone/bag hands touching; guy2 right
  hand touching the parcel at t+4. Gal2's face is partly covered by her own hair/hand (37–59% of face rays)
  but her `visible` goal passes at 86%.

## What I see in the render (each of the six views, one line each, and any fault left)
Orbit sheet `plans/qwen/renders/194b-busy-build.jpg` (t+0.5 / t+1.5, parcel still at guy2's side):
- front: woman with phone at ear and bag in hand, man holding the parcel at his side — reads as planned.
- right side: parcel held clear of guy2's body, bag hanging from her hand; no floating or sinking.
- top: both people and props on the ground line, parcel to the man's left; nothing cut off wrongly.
- back-left: phone and bag clearly against her back/side, parcel in his left hand; fine.
- front-right: kanji, woman, man and parcel all framed; parcel's red ribbon edge visible.
- low front: same read from below; phone screen lit, bag and parcel both legible.
Fault left: the single t+2.5 fist penetration (10 skin points) noted above; not visible as a gross fault in
the orbit moments.

## Inspection (POSSIBLE FAULTS lines of the last run, and why each is fine or what is left)
- Whole-loop: `T2 model guy2 PASSES INTO T8 mesh parcel (red/beige #d03040/#c9a06a): 10 skin points inside it,
  near the bones FistL` at t+2.5 only. Left as-is: it is the hand-change/dip moment; pushing the hand point
  further out (0.25u) cleared t+2.5 but broke the guy2-right-hand touches goal (0.017u) and re-introduced a
  t+0 penetration. 10 skin points at one 0.5 s sample is the least-bad trade found in two tries.
- t+4: `T2 model guy2: 79% visible (21% behind the parcel)` — fine: the plan holds guy2 to min 70, and the
  visible goal passes at every moment (worst 79% here); the parcel covering his arm/shoulder edge is intended.
- t+1 and t+5.5: no POSSIBLE FAULTS lines.
