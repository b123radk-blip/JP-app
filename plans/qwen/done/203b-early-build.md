# Report: 203b-early-build.md

## What I changed
- Replaced the `q-early` stub in `src/effects/vignettes/q-early.js` with the full scene from the plan: guy2 (KID) walking left through the `school-gate` object (1.0–3.3), turning to face the learner (3.3–3.9), bell/clapper keyed swing (3.9–4.7), full `Victory` blend (4.2–6.1), turning back and walking out (6.1–8.8), `school-bag` on the layout's keys, `path` ground. Clips are blended (`poseBlend` over `Idle`), never hard-switched; `a.alive()` runs every frame with the plan's looks, eased in and out so the head does not snap at look changes.
- Catalog line in `src/effects/vcat-qw.js`: `VM(11, 'a boy carries his school bag alone through a school gate; the bell rings only after he is inside, and he cheers', ['guy2'])` — VM dc 11 plus material/backdrop overhead gives the built 15 dc.
- Render: `plans/qwen/renders/203-early.jpg` (orbit), inspection sheets in `plans/qwen/renders/203-early/`.

## Where I left the plan, and why
1. **Bag grip instead of `grip` + `hold`.** The plan's `a.hold()` re-seats the bag from the palm every frame and jumped 0.19u in one frame at the 3.9 turn (and at 6.93/8.93), and left up to 132 fist skin points inside the bag. I kept the bag on its keyed positions and use `grip` only, with the grip radius interpolated from the bag's half-depth along +z (0.095u when turned −90°, 0.045u facing front). `touches` still passes all 42 moments. I tried `hold` with the interpolated radius, a thin-axis `toward`, and linear bag-key interpolation; each traded the snap for worse contact or more fist-in-bag points, so I kept the grip-only version.
2. **Remaining fails (21 of 24 checks pass; 6 of 7 inspect goals):**
   - `clear` FAIL: 35 skin points of the left fist inside the schoolBag at t+0 (10 at t+1.5, 22 at t+2, 56 at t+9). The fist rests against the bag's near face but its corners still clip the bag's edge; the grip cannot pull it further without breaking `touches`.
   - `moves smoothly` FAIL: 2 snaps, both at t+3.77→t+3.8 (left hand 0.08u, schoolBag 0.10u in one frame) — the plan's bag keys move x 0.26→0.02 and z 0.40→0.14 over 3.75–3.85 (0.1 s), which is faster than one frame's smoothstep step. Linear interpolation removed the snaps but broke `touches` and `visible`, so the keys were left as planned.
   - Seat `eyes` goal FAIL at one moment: t+4.0, 56% of the eyes show (needs 60). The seat map shows the bag is not the cover (bag x 71.4–75.4, eyes at the boy's face x≈66–74); his own raised left arm/hand crosses the face. Shifting the bag keys right (0.42→0.48, 0.40→0.46) did not change the 56%.
   The bell is not shown in the seat map (NaN box) because its merged geometry reports no bounding box in that tool; it renders in the orbit sheet and the clapper moves correctly (motion: clapper t+3.9–4.5, out and back 0.04u).

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-early.js` — printed nothing.
- `npm test` — `recipe check ok`, `content check ok: 855 cards`, `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-early$"` — `764 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1404975 --goals plans/qwen/qplans/203-early/goals.json` — `Motion goals: 10 of 11 PASS`; guy2 moves left t+1.1–3.9 (1.26u) and right t+6.13–8.73 (1.26u), turns 90° each way; school-gate, bell, path still; clapper t+3.9–4.5 out and back 0.04u. Snaps: 2 (above).
- `node scripts/inspect.mjs w1404975 --loop 9.2 --times 0.5,2,4.3,5 --goals ...` — `## Goals: 6 of 7 PASS` (only `nothing passes through the boy` fails, as above).

## What I see in the render (each of the six views, one line each, and any fault left)
- front: gate and boy with bag at t+0.5; at t+1.5 he is walking left toward the opening, bag trailing beside him.
- right side: boy and bag clearly beside him on the path, gate post in front; no floating.
- top: boy on the path plate, bag beside him, gate across the path; all on the plate.
- back-left: boy behind the gate post at t+0.5, walking through the opening at t+1.5.
- front-right: kanji, gate, boy and bag all in frame at both moments; bag stays beside him.
- low front: boy with bag beside him in front of the gate at both moments.
Fault left: the fist clips the bag's edge (35 skin points at t+0, measured, not obvious at this size); the bell dome is small/high and reads mainly as the gold clapper dot — the swing itself is measured, not obvious in two stills.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
- `T1 model guy2 PASSES INTO T4 mesh schoolBag: 35 skin points inside it, near the bones FistL` (t+0.5; whole loop: t+0 to t+3.5, t+7.5 to t+8.5, worst 35 at t+0; 56 at t+9). Left unfixed after the three grip/hold variants tried above — the fist rests on the bag's face and its corners clip the edge. This is the one remaining fault.
- Clapper "high in the air above path (gap 0.79u)" is the bell hanging from its hook at y=0.92 — intended, per plan; not a fault.

## Round 2

All three round-1 fails fixed in `src/effects/vignettes/q-early.js` only:

- **Fist/arm through the bag (`clear`)**: the grip radius was a flat 0.045–0.095u, so the fist sat inside the bag's near face (35 skin points at t+0). It is now the bag's half-extent along +z for its current turn — `0.09·|sin θ| + 0.035·|cos θ| + 0.02` (half width 0.09u, half depth 0.035u) — backing the fist off the face while `touches` stays ≤ 0.012u. The hang-out keys moved +0.06u toward the learner (z 0.40 → 0.46, and 0.37/0.39 → 0.43/0.45 on the 8.87/8.94 keys): `measure` showed the forearm itself crossed the bag's face plane (shoulder z 0.31 vs face z 0.296 at t+9), not just the fist.
- **Snaps at t+3.77→3.8**: the plan's sweep went through 0.1 s segments (x 0.26 → 0.02 → 0.30, z 0.40 → 0.14). Re-keyed the sweep to 0.2–0.3 s segments — 3.6 (0.32, 0.22, 0.47, −60°), 3.9 (0.30, 0.21, 0.35, −15°), 4.1 (0.44, 0.26, 0.22, 0°), raised by 4.2 — and pushed the sweep out in z so the arm no longer crosses the turned bag (59 → 6 → 0 points at t+3.5). No linear interpolation needed.
- **Eyes 56% at t+4**: not the bag or arm — moving the bag keys did not change the 56%. The `alive` look at the bell (3.9–4.2) turned his head up-right and his hair covered the eyes in the rendered picture (rays still 100%). A gentler look point (1.0, 0.7, 0.15) still gave 57%, so the bell look is dropped for 3.9–4.2; he faces the learner straight through the bell swing. This leaves the plan's "look at the bell" note — the eyes goal and the payoff read (bell swings, he cheers facing the learner) are kept.

Checks (round 2): `node --check` clean; `npm test` — 110 pass, 1 skipped, `recipe check ok`, 0 pairs ≥ 0.72; `check-piece-costs vignette "^q-early$"` — 0 cost mismatches; `motion` — 11 of 11 PASS, Snaps: none; `inspect --loop 9.2 --times 0.5,2,4.3,5` — Goals 7 of 7 PASS, no measured faults except the held bag "FLOATS ABOVE path (gap 0.24u)" at t+3.5–4, which is the bag held at hip height in his left hand (hand 0.01u from it), intended. Orbit re-rendered (`plans/qwen/renders/203-early.jpg`): boy with bag beside him walks through the gate in front, right-side and low-front views.

Last `check_goals` (w1404975, goals file, loop 9.2): **All checks: 24 of 24 PASS** — Goals 7 of 7 (gate big 151.21%, bag big 9.71%, boy 91% visible, gate 83%, kanji 99%, `nothing passes through the boy` PASS at all 19 moments, gate rests on path), Snaps: none, Motion goals 11 of 11, Seat goals 6 of 6 (eyes PASS, e.g. t+3.9: 75% shows; left hand holds the bag, 42 moments, ≤ 0.012u), code check 0 errors / 0 warnings. The only whole-loop note is the held-bag float above.
