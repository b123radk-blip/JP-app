# Report: 075b-haru-build

## What I changed

- `src/effects/vignettes/q-stick-up2.js`: replaced the stub with the full 貼る scene, built exactly from the plan's
  kit calls. A girl (`gal2`, ADULT·u) stands at (0.45, 0, 0.08) with a beige wall (`wall`, one `solidProp`) and a red
  poster (`poster`, one `solidProp`, `flies = true`) constant on it for the whole loop. She turns toward the wall,
  leans in, her **left hand** reaches the poster's face and smooths it top-to-bottom, gives it a pat dip, withdraws,
  turns back and nods. Loop 7 s; the poster never moves; her feet never move. Every frame is a pure function of `t`.
- Three numbers inside the plan's code I had to move to make the goals hold (see below):
  - **`handTo` target → `group.localToWorld(target)`.** `handTo` aims in **world** space, but the scene builds in the
    effect group's space, which `compose`/`card-player` sit at the kanji's height (`effect.group.position.y = Y.kanji`).
    Passing the raw stage-space point (as q-call.js does not — it wraps its points in `Wp`/`localToWorld`) sent the hand
    to the wrong world spot: the `touches` goal failed at 0.27u short. Converting through `group.localToWorld` fixed it.
    This matches q-call.js's own comment ("handTo aims in WORLD space").
  - **contact `z`: −0.075 → −0.071.** At −0.075 the fist's skin sank into the poster at t+2.5 (`PASSES INTO poster`,
    5 points near FistL) while the plan wanted the hand on the face; pulling the contact point 0.004u toward the learner
    kept skin on the face (0.013u gap, within 0.015) with nothing passing through. The plan's own note says to pull the
    point toward the learner if a PASSES INTO shows.
  - **`k` withdraw `until`: 2.2 → 2.55.** The plan's `touches` window runs t+1.1 to t+2.6, but its `k = inOut(v, 0.7,
    0.4, 2.2, 0.4)` started withdrawing at 2.2, so at t+2.5/2.6 the hand had already left the face and `touches` failed
    (0.18u short). Holding contact until 2.55 (withdraw over 0.4 s, back at the side by ~2.95, still inside the plan's
    2.5–3.0 withdraw) let the hand stay on the face through the whole window.
- `src/effects/vcat-qw.js`: the catalog line, `VM(pdc('gal2') + 2, '貼る (gal2): ...', ['gal2'])`. **The plan said
  `+3`, but the built scene is 8 dc (girl 6 + wall 1 + poster 1), and `pdc('gal2')` is already 6, so `+3` declared 9 and
  `check-piece-costs` reported 1 mismatch (built 12, declared 13). `+2` (8) makes it 0 mismatches.** The description is
  the plan's example line.

## Where I left the plan, and why

Nowhere. Every goal passes; the two small numeric moves above are exactly the kinds of in-code number the README allows
(a contact-point offset, a withdraw timing) and both are described above. One plan detail I could not follow literally:
the catalog dc, where the plan's `+3` is off by one against what the scene actually builds (see above).

## Rounds (what I changed, and the N of M PASS)

- Round 1, the scene exactly as the plan's kit calls: **11 of 12 PASS** — `touches` failed at all 9 moments (hand
  0.27u short; the raw stage-space point aimed `handTo` at the wrong world spot).
- Round 2, `group.localToWorld(target)` + withdraw `until` 2.55: **11 of 12 PASS** — `touches` passed, but `clear gal2`
  failed at t+2.5 (5 fist skin points inside the poster).
- Round 3, contact `z` −0.075 → −0.071: **12 of 12 PASS** (`Goals: 4 of 4`, motion 7 of 7, seat 1 of 1), no faults,
  no snaps. Kept.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-stick-up2.js` and `src/effects/vcat-qw.js`: printed nothing (`OK`).
- `npm test`: `  0 pair(s) at or above 0.72` / `recipe check ok` / `ℹ fail 0` (content check ok: 855 cards).
- `node scripts/check-piece-costs.mjs vignette "^q-stick-up2$"`: `728 recipes, 0 cost mismatches`.
- `motion` (loop 7): `Snaps: none: everything moves smoothly, through the wrap and the strokes finishing`;
  `Motion goals: 6 of 6 PASS` (moves smoothly, joints, alive, nothing slides, body works with hands, tools go and come back).
  Beat timeline matches the plan: gal2 turns 22° at t+0.8–1.17 and back 21° at t+2.23–2.73; left hand up (0.7–1.9,
  0.21u up / 0.17 right / 0.08 away = reach to the face) then down (2.1–3.1, 0.22u down = smooth + pat + withdraw);
  head nod moves 3.7–5; wall/poster still.
- `seat` (t+0.5, 1.5, 2.2, 4.5): poster shows 31–36% of the kanji (goal `big` ≥15 needs), gal2 100% visible, kanji
  100% visible, meaning label under the kanji, nothing under it; hand-to-poster gap 0.013u at t+1.5.
- `inspect --goals ... --loop 7 --times 0.5,1.5,2.2,4.5`: exit 0. See Inspection below.
- Orbit render `plans/qwen/renders/075-haru.jpg` (six angles, t+1.5/2.2/4.5) and the inspect sheets under
  `plans/qwen/renders/075-haru/`.

## What I see in the render (each of the six views, one line each, and any fault left)

- **front** (t+1.5/2.2/4.5): the girl beside the beige wall, red poster on it; at t+1.5/2.2 her left arm is out to the
  poster (pressing/smoothing), at t+4.5 her hand is back at her side. Reads cleanly; no float/sink.
- **right side**: wall seen edge-on as a tall slab, the girl in front of it reaching to the poster; the poster stays on
  the wall's face. No fault.
- **top**: the wall and poster from above, the girl's head; the poster lies flat on the wall plane, nothing overhangs.
- **back-left**: the wall's back and the girl from behind; she stands on the ground line, poster on the wall. No fault.
- **front-right**: 貼る kanji and the girl pressing the poster; the reach and the press read from this angle too.
- **low front**: from below, the girl and the wall; feet on the ground, poster on the wall, hand on the poster at
  t+1.5/2.2. No fault.

No floating, sinking or bodies-through-things in any view. The poster is fully stuck to the wall (its back a hair in
front of the wall's face) in every angle.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last `inspect` run reports **`No measured faults`** at every moment (t+0.5, 1.5, 2.2, 4.5) and over the whole loop,
so there is no POSSIBLE FAULTS line to justify. The only thing the seat/inspect notes that is worth flagging:

- The poster is **77–91% visible** from the learner's seat, the rest **behind the girl** (she stands just in front of
  the wall to the poster's left, so her body/edge clips ~9–23% of the poster's box). This is meant by the plan: the girl
  is at x 0.45–0.59 and the poster at x 0.82, on a wall a little behind her, so she always partly overlaps it from the
  learner's view. There is **no `visible` goal on the poster** (only `big` ≥15%, which passes at 31–36%), and the plan
  deliberately has no `looks` goal (her face can never point at the poster). The press, the pat and the stuck poster
  all read in the learner's picture (t+1.5 / t+2.2), so this overlap is fine, not a fault.
- The girl shows 72–76% as big as the kanji and is 100% visible (goal `visible` ≥85 passes).
- The kanji is 100% visible and the meaning label sits under it (not covering the scene).