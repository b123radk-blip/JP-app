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

## Round 2

What I changed (only `src/effects/vignettes/q-busy.js`): the t+2.5 fault was guy2's left hand fading out
of the parcel with `handTo('L', pHand, kL1)` — at k≈0.25 `handTo` slerps the arm back toward the Idle rest
hand, which during the dip sits at the parcel's lower-left corner. Measured at t+2.5: hand [1.24, 0.30, 0.02]
against parcel centre [1.40, 0.43, 0.15], size 0.33 x 0.24 x 0.26 — the fist centre was on the corner.
Fix: route the hand on a full-IK path instead of fading it home — `pHand` (2.2–2.6) lerps to a rest point
behind the parcel (1.20, 0.30, -0.12), then (2.6–3.0) to the Idle rest hand position (1.22, 0.27, -0.03),
so the hand lands exactly where the pose already has it and nothing snaps. The `kL1` fade is gone.
Measured after: left hand [1.19, 0.33, -0.07] at t+2.5, [1.20, 0.29, -0.10] at t+2.7, [1.21, 0.28, -0.05]
at t+2.9 — behind the parcel (z-min 0.02) at every moment, not just the 0.5 s scan sample. A first try
that stopped the handTo at 2.6 cleared the fault but snapped 0.1u in one frame at 2.6→2.63; the two-leg
path fixes that too. Orbit re-rendered (unchanged: it samples t+0.5/1.5, before the hand-change).

Checks: `node --check` clean; `npm test` — content check ok (855 cards), recipe check ok, 0 pairs ≥ 0.72;
`check-piece-costs vignette "^q-busy$"` — 757 recipes, 0 cost mismatches; `motion.mjs` — 10 of 10 motion
goals PASS, Snaps: none; full `inspect.mjs --loop 8 --goals ...` — Goals: 10 of 10 PASS, "Bodies passing
into things: none", "No measured faults" (the t+3–5 guy2 76%-visible note is the plan-allowed parcel
cover, min 70).

Goals lines of the last inspect run (26 of 26 overall, incl. motion/seat/code checks in `check_goals`):
  PASS the parcel shows big while held out (t+3.4 to t+4.6): 5 moments, minimum at t+3.4: shows 56.49% as big as the kanji (needs ≥ 8) [135/239 pixels]
  PASS the bag shows big: 18 moments, minimum at t+0: shows 14.23% as big as the kanji (needs ≥ 8) [34/239 pixels]
  PASS the phone shows big at her ear: 18 moments, minimum at t+7.5: shows 15.06% as big as the kanji (needs ≥ 8) [36/239 pixels]
  PASS the learner sees gal2: 18 moments, e.g. t+0: 86% visible (needs ≥ 85)
  PASS the learner sees guy2: 18 moments, e.g. t+0: 100% visible (needs ≥ 70)
  PASS the learner sees the kanji: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through gal2: 18 moments, e.g. t+0: nothing passes into it
  PASS nothing passes through guy2: 18 moments, e.g. t+0: nothing passes into it
  PASS the phone sits at her ear: 18 moments, e.g. t+0: at [-0.13, 0.01, 0.18] from gal2 head (middle)
  PASS the parcel rests on the ground (t+6.1 to t+6.5): 1 moments, e.g. t+6.5: parcel (red/beige #d03040/#c9a06a): touches the ground line (bottom of the kanji)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS the parcel comes toward her (t+2.2 to t+3.4): parcel moves left 0.52u (needs ≥ 0.12; all of it: left (toward the kanji) 0.52, toward you 0.07, up 0.04)
  PASS the parcel waits still while held out (t+3.4 to t+4.6): parcel drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°; worst near t+3.4)
  PASS gal2 looks at the parcel (t+3.4 to t+5.2): gal2's face is up to 14° off parcel (worst near t+4.17) (55 samples, needs ≤ 30°; face the target or move the hold inside the gaze ramp)
  PASS guy2 looks at the parcel on the ground (t+5.8 to t+6.6): guy2's face is up to 40° off parcel (worst near t+5.8) (25 samples, needs ≤ 50°; face the target or move the hold inside the gaze ramp)
  PASS the learner sees the parcel (t+3.4 to t+4.6): 9 moments, e.g. t+3.4: 99% shows in the picture (needs ≥ 60); covered by bag
  PASS the learner sees the bag: 36 moments, e.g. t+0: 97% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair)
  PASS the learner sees the phone: 36 moments, e.g. t+0: 100% shows in the picture (needs ≥ 60)
  PASS gal2 right hand touches the phone: 36 moments, e.g. t+0: touching (70 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS gal2 left hand touches the bag: 36 moments, e.g. t+0: touching (12 of 475 skin points within 0.01u) (needs ≤ 0.015)
  PASS guy2 right hand touches the parcel (t+3.4 to t+4.4): 7 moments, e.g. t+3.4: touching (38 of 475 skin points within 0.01u) (needs ≤ 0.015)
