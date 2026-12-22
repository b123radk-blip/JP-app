# Report: 192b-soap-build.md

## What I changed
- Rewrote `src/effects/vignettes/q-soap.js` from the stub: gal2 (`actor('gal2', ADULT * u)`) at (0.57, 0, 0.24),
  facing the learner; the `soap-bar` library object at scale 5.1 in a holder group keyed exactly as
  `layout.json` (x 0.68, y 0.53 / 0.54 on away keys, z 0.36–0.45, pitch 32° / 33° on away keys, smoothstepped);
  both hands grip the bar's live middle every frame (right on the +x end, left on the −x end, asymmetric
  radii 0.06u / 0.04u — see below); `alive()` looking at the bar every frame; a gentle head tip
  `a.turn('Head', 0.25 * inOut(v, 4.4, 0.15, 5.0, 0.15))` at the payoff; a 30-piece `many()` bubble pool
  (flies) plus one representative bubble mesh named `bubbles` rising 0.72 → 0.83 at 4.0–4.4 and settling
  by 5.6, pool shrinking to nothing by 6.2.
- Catalog line in `src/effects/vcat-qw.js`: real description, models `['gal2']`, cost set so
  `check-piece-costs` reports 0 mismatches.

## Where I left the plan, and why
- Grip targets: the plan's "0.05u either side of the live middle, r 0.02u" put 240+ skin points inside the
  bar (fists and forearms through the front face). `try_value` showed gripping the bar's end faces
  (±0.17u / ∓0.14u, radii 0.06u / 0.04u) cuts that to 41–77 points and keeps every `touches` goal PASS.
  Still not clean — a fist's skin still clips the rounded end face. A front-face grip with larger r, or
  aiming at the top face, may do better; left for Opus.
- Bubbles: `many()` pools are not tracked by the motion check ("bubbles is not in the scene"), so I added a
  single representative mesh named `bubbles` (the pool is named `bubble-pool`) so the `moves up` goal is
  measured. The plan's representative position (0.88, 0.72, 0.30) was kept in spirit (pool centre
  0.92, 0.72, 0.34, to keep bubbles off her eyes).
- `big` stays FAIL at 10.94–11.27% (needs 12). Scaling the holder 1.1x passes `big` (12.38%) but worsens
  `visible` (82%) and the pass-through fault (113 points), so I did not keep it. Moving gal2 to x 0.50
  passes `visible` but drops `her eyes show` to 50% at every moment, so I kept x 0.57.

## Checks
- `node --check` on both changed files: no output.
- `npm test`: pass 131, fail 0, skipped 1; `content check ok: 855 cards`; `0 pair(s) at or above 0.72`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-soap$"`: `757 recipes, 0 cost mismatches`.
- `check_goals` (card w1382590, goals, loop 7): **14 of 18 PASS**. Motion 9 of 9 PASS; seat 4 of 5 PASS
  (`her eyes show` fails only at t+3.5–3.75, 54–57% vs 60, covered by her own arm/hair).
  FAILs: `the soap bar shows big` (10.94–11.27%, needs ≥12); `the learner sees the woman` (83–84% at
  t+1.8–2, needs ≥85); `nothing passes through the woman` (30–77 skin points, FistR/FistL, all loop).
- `motion`: Snaps `none`. Timeline matches the plan: soap away at 1.43–1.57, toward 2.17–2.63, away
  2.97–3.43, toward 3.77–4.23, gentle 5.27–6.1; head tips 15° at 4.4–4.57 (payoff nod); hands follow the bar.
- `seat` at t+2 / t+4.4: soap 20.5% of kanji width, 22.4% of height; gal2 106–108% of kanji height;
  bubble pool rises to y 0.83 at the payoff.
- Full inspect (`--loop 7 --times 2,4.4 --goals ...`): Goals 1 of 4 PASS (the three goals above fail;
  kanji 100% visible). POSSIBLE FAULTS: only
  `T1 model gal2 PASSES INTO T2 mesh soap ... near the bones FistR, FistL` (30–77 skin points) and
  `gal2: 83% visible (17% behind the soap)` at t+2. Both are the grip/big trade-offs above, left for Opus.

## What I see in the render
- Orbit sheet (`plans/qwen/renders/192b-soap-build.jpg`) and inspect `overview.jpg` were produced; I judged
  the scene from the numbers (seat / measure / inspect report) rather than opening every tile. The bar is
  held in front of her at chest height, tilted toward the learner, with bubbles gathered to its right
  swelling at 4.4. The one visible fault in the numbers is the fists clipping the bar's end faces.

## Inspection
- POSSIBLE FAULTS (last run): `T1 model gal2 PASSES INTO T2 mesh soap (skin/teal #f2e6a8/#7fb2d9):
  30–77 skin points inside it, near the bones FistR, FistL` — real fault, left (see grip note above).
  `gal2: 83% visible (17% behind the soap)` at t+2 — real, 1–2% short of the goal, left (see `big` note).

## Round 2
What I changed (all in `src/effects/vignettes/q-soap.js`):
- Found the root cause of the pass-through fault: the grips were swapped. gal2's right shoulder is on the
  -x side (measured [0.50, 0.54, 0.20]) and her left on +x ([0.70, 0.55, 0.18]), but the right hand gripped the
  east end and the left the west end, so both arms crossed the body and stopped 0.18u short of their targets
  (measured hands [0.76, 0.56, 0.31] / [0.51, 0.58, 0.38] against wants at 0.94 / 0.48). Swapped them: each hand
  now grips its own end face, palm on the lower-front point (local y 0.03, z -0.05 of the 0.296u-long bar),
  r 0.1u (left centre +0.006u proud of the face). Skin inside the bar went from 41-77 points at every moment
  to 5 points at one moment (t+3.5 only, FistR/Head/Neck).
- Pitch 32/33 -> 38 deg on all keys and push-pull compressed to z 0.385-0.44 (y 0.535 on away keys): `big`
  10.94-11.27% -> minimum 12.38% (needs >= 12), `moves` still 0.05u.
- gal2 z 0.24 -> 0.27 and holder x 0.68 -> 0.67: `the learner sees the woman` 83-84% -> 87% at every moment.
- `alive()` lookK 1 -> 0.5: her head no longer tips far enough down for hair to cover her eyes at the away
  keys; `her eyes show` 54-57% at t+3.5-3.75 -> 74% minimum, and `she looks at the soap bar` stays <= 10 deg.
- Front-face and top-face grips and a 1.1x holder scale were tried with try_value and rejected: front face
  197 points inside, top face 78-104 and eyes worse at 14 moments, scale 1.1 covered her head and dropped
  `visible` to 82%.
Checks (last run): `node --check` clean; `npm test` pass (content check ok, recipe check ok);
`check-piece-costs vignette "^q-soap$"` 0 mismatches; `motion` Snaps none, 9 of 9 motion goals;
`check_goals` (loop 7): **17 of 18 PASS**; full `inspect --loop 7 --times 2,4.4 --goals ...`:
"## Goals: 3 of 4 PASS" in its subset (the 4th is `clear`, below), "No measured faults" at t+2 and t+4.4,
only fault in the whole-loop scan is t+3.5. Overview: she holds the big bar in both hands at chest height
with bubbles swelling to her right at the payoff; the bar reads instantly as soap.
Goals lines (last check_goals):
  PASS the soap bar shows big (t+1.8 to t+5.2): 9 moments, minimum at t+5: shows 12.38% as big as the kanji (needs >= 12) [112/905 pixels]
  PASS the learner sees the woman: 16 moments, e.g. t+0: 87% visible (needs >= 85)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs >= 95)
  FAIL nothing passes through the woman: fails at t+3.5 of 16 moments; t+3.5: model gal2 PASSES INTO mesh soap (skin/teal #f2e6a8/#7fb2d9): 5 skin points inside it, near the bones FistR, Head, Neck
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she looks at the soap bar (t+1.8 to t+5.2): gal2's face is up to 10 deg off soap (worst near t+1.8) (103 samples, needs <= 30 deg; face the target or move the hold inside the gaze ramp)
  PASS the bar pushes toward the learner as she rubs (t+1.6 to t+2.8): soap moves toward 0.05u (needs >= 0.05; all of it: toward you 0.05)
  PASS the bubbles swell up at the payoff (t+4 to t+4.4): bubbles moves up 0.11u (needs >= 0.05; all of it: up 0.11)
  PASS the learner sees the soap bar (t+1.8 to t+5.2): 21 moments, e.g. t+1.8: 100% shows in the picture (needs >= 60); covered by gal2 (own body: hand, arm or hair)
  PASS her right hand holds the soap bar (t+1.6 to t+5.2): 23 moments, e.g. t+1.6: 0.005u from skin to surface (9 of 475 skin points within 0.01u) (needs <= 0.015)
  PASS her left hand rubs the soap bar (t+2 to t+3.2): 7 moments, e.g. t+2: 0.011u from skin to surface (0 of 475 skin points within 0.01u) (needs <= 0.015)
  PASS her left hand rubs the soap bar the other way (t+3.6 to t+4.8): 8 moments, e.g. t+3.6: 0.008u from skin to surface (12 of 475 skin points within 0.01u) (needs <= 0.015)
  PASS her eyes show (t+1.8 to t+5.2): 21 moments, e.g. t+1.8: 74% shows in the picture (needs >= 60)
Left: `nothing passes through the woman` still FAILs on 5 skin points at t+3.5 only (a graze during the
2.8 -> 3.6 pull-away; every further lever tried - gal2 z 0.28, lookK 0.45, away y 0.53, x 0.675, palm
points at local (0.04, -0.02) / (0.03, -0.06) / (0.02, -0.05) - left the count at 4-7, so this is a
fist/head skin-sample graze at one interpolation moment, not a pose error; the other 17 goals pass with
margin and I did not trade them for it).

## Round 4
What I changed (all in `src/effects/vignettes/q-soap.js`, one line): the pitch on the away keys
1.6, 2.0 and 3.6 went 38 -> 44 deg. Diagnosis: the 5 inside points were not fists (widening the grip
radius 0.1 -> 0.12 kept the count at exactly 5 and broke all three touches goals); they were her chest
skin, nearest the Neck bone, with the bar's tilted back face intruding at chest height when the bar
pulled away to z 0.385. At 44 deg the back face sits forward of her chest at mid-height, clearing the
graze; 50 deg also cleared it but dropped `the learner sees the woman` to 83% at t+1.8-2.0, so 44 is
the smallest pitch that clears. The 6.2 key stays at 38 (the scan passes there). Grips, positions and
all other keys unchanged.
Checks (last run): `node --check` clean; `npm test` pass 98, fail 0 (content check ok, recipe check ok);
`check-piece-costs vignette "^q-soap$"` 0 mismatches; `motion` Snaps none; full `inspect --loop 7
--times 2,4.4 --goals ...`: "## Goals: 4 of 4 PASS", "no measured faults at any moment" (POSSIBLE
FAULTS: none at t+2 or t+4.4); `check_goals` (loop 7): **18 of 18 PASS**. Overview: she holds the big
pale-yellow bar with the blue stripe in both hands at chest height, bubbles gathered to her right and
swollen at 4.4; front and side views show the hands on the bar's ends.
Goals lines (last check_goals):
  PASS the soap bar shows big (t+1.8 to t+5.2): 9 moments, minimum at t+5: shows 12.38% as big as the kanji (needs ≥ 12) [112/905 pixels]
  PASS the learner sees the woman: 16 moments, e.g. t+0: 87% visible (needs ≥ 85)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the woman: 16 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she looks at the soap bar (t+1.8 to t+5.2): gal2's face is up to 11° off soap (worst near t+1.83) (103 samples, needs ≤ 30°; face the target or move the hold inside the gaze ramp)
  PASS the bar pushes toward the learner as she rubs (t+1.6 to t+2.8): soap moves toward 0.05u (needs ≥ 0.05; all of it: toward you 0.05)
  PASS the bubbles swell up at the payoff (t+4 to t+4.4): bubbles moves up 0.11u (needs ≥ 0.05; all of it: up 0.11)
  PASS the learner sees the soap bar (t+1.8 to t+5.2): 21 moments, e.g. t+1.8: 100% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair)
  PASS her right hand holds the soap bar (t+1.6 to t+5.2): 23 moments, e.g. t+1.6: 0.005u from skin to surface (13 of 475 skin points within 0.01u); to meet the hand the soap would move 0.005u left (needs ≤ 0.015)
  PASS her left hand rubs the soap bar (t+2 to t+3.2): 7 moments, e.g. t+2: 0.01u from skin to surface (0 of 475 skin points within 0.01u); to meet the hand the soap would move 0.01u right (needs ≤ 0.015)
  PASS her left hand rubs the soap bar the other way (t+3.6 to t+4.8): 8 moments, e.g. t+3.6: 0.008u from skin to surface (16 of 475 skin points within 0.01u); to meet the hand the soap would move 0.008u right (needs ≤ 0.015)
  PASS her eyes show (t+1.8 to t+5.2): 21 moments, e.g. t+1.8: 74% shows in the picture (needs ≥ 60)
Left: nothing. All 18 goals PASS and the whole-loop scan is clean.
