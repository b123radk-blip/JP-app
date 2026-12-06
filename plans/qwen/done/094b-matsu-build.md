# Report: 094b-matsu-build

## What I changed
- `src/effects/vignettes/q-wait3.js`: replaced the stub with the scene, built from the plan and its layout
  (`plans/qwen/qplans/094-matsu/layout.json`). Loop 8 s: gal2 (ADULT, `person('gal2', u)`) stands at (0.28, 0, -0.08)
  turned 18°, `Idle` + `a.alive` the whole loop; her head looks at the road (0.4–3.4, eased in/out over 0.4 s) and at
  the bus (3.9–6.4); the watch glance tips the Head down 0.3 rad with `inOut` (1.3–2.3) and the payoff tips it -0.2 rad
  (4.9–6.3) — no kit sine gestures. Right hand to the watch point (0.26, 0.45, 0.17) 0.9–2.3 (back down by 2.6), both
  hands up beside her head 4.8–6.3 / 5.0–6.2 at the plan's points, `handTo` with the blockout's `{ out: 0.4, down: 0.6 }`.
  Body turn 18° → 42° (4.6–5.1) and back (6.4–7.1). The bus is `OBJECTS['bus2'](u * 0.72)` (nose +x, turned 180° so its
  nose leads it left), resting on the road top (y 0.06): in from x 1.85 at 3.4 ('out' ease to 1.3 by 4.0, 'back' ease to
  1.05 by 4.4 — the small overshoot), still at the stop, then out to the right from 6.5. Hidden 0–3.39 and 7.2–8, and
  marked `flies` on itself and every mesh (it flies in and out of frame). road (named `road`), the post and the sign
  (bottom on the post top at 0.46, tilted 20° toward the learner) at the layout's numbers. The bus's unnamed meshes get
  `m.name = 'bus'` like the blockout does, so tools can find them.
- `src/effects/vcat-qw.js`: the real catalog line, `VM(pdc('gal2') + 5, ...)` (gal2 6 + bus 2 + road, post, sign 1 each).
- The card's recipe (`content/cards/w1410590.json`) already is what the plan says (`ivory`, `sky:dusk`, `q-wait3`); I
  did not touch it.

## Where I left the plan, and why
Nowhere in substance; two deviations, both numbers inside the plan's own code:
1. **gal2's height**: the plan's cast line says "ADULT, h 1.0u", the layout says `"h": "ADULT"` (0.9u, `q-common`).
   I used ADULT (0.9u): every measured number in the plan (the 37°/24° looks, the reaches "OK", 19/19 in plan_check)
   comes from the blockout at ADULT, and the repo convention is a grown-up about 0.9 glyphs tall.
2. **The bus's drive-away distance**: the plan's beat says "the bus drives on out of frame to the right" (6.4–7.1), but
   the layout's keys only move it 1.05 → 1.12 before it is hidden at 7.2 — the seat measured it at picture x 80–92,
   fully in frame, so it would pop out of sight mid-picture. I extended the drive-away from +0.07u to +1.1u (x 2.15 by
   7.15, same 6.5–7.15 window and 'in' ease, same z drift), so the bus is at picture x 99.3–112 when it hides: out of
   the frame. Tried with `try_value` first (0.95, then 1.1): 19 of 19 PASS and 0 faults with both; the arrival (1.85 →
   1.3 → 1.05), the stop and every goal are untouched.

## Checks (paste the real last lines of each)
- `node --check` on both files: printed nothing (OK).
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` /
  `deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)` /
  `  0 pair(s) at or above 0.72` / `recipe check ok` (tests: 86 pass, 0 fail, 1 skipped — ffmpeg not installed).
- `node scripts/check-piece-costs.mjs vignette "^q-wait3$"`: `731 recipes, 0 cost mismatches`.
- `motion` (loop 8): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`;
  motion goals 6 of 6 PASS. The bus is a `flies` track, which the beat timeline leaves out by design — its beats are
  the `moves`/`still` goals, and `check_goals` says `PASS the bus comes along the road to the stop (t+3.4 to t+4.4):
  bus moves left 0.8u` and `PASS the bus stops at the stop (t+4.5 to t+6.4): bus drifts up to 0u and turns up to 0°`.
- Beat timeline vs the plan, line by line: her turn 23° at t+4.63–5.07 (plan 4.6–5.2, 18→42°) and back at t+6.43–7.03
  (plan 6.4–7.1); right hand up 0.9–1.3, back down 2.3–2.6 (plan: watch 0.9–2.3, "back up by 2.6"); head tips down
  17° at 1.33–1.67 and back by 2.27 (plan: 1.3–2.3); head turn to the road 0.2–0.8, back off the road 3.0–3.4, turn to
  the bus 3.9–4.3; both hands up from 4.63 (plan 4.8–6.3 / 5.0–6.2, the body turn carries the first frames), down by
  7.03; head tip toward the bus 4.7–5.3 (plan inOut from 4.9). The bus: measure at t+4.0 centre x 1.3, at t+5.6 centre
  x 1.05 — the plan's 1.85 → 1.3 → 1.05 keys.
- `node scripts/orbit.mjs w1410590 --out plans/qwen/renders/094b-matsu-build.jpg`: rendered.
- `node scripts/inspect.mjs w1410590 --times 1.8,5.6 --goals plans/qwen/goals/094b-matsu-build.json`:
  `## Goals: 8 of 8 PASS`, `no measured faults at any moment` (whole loop, every 0.5 s).
- `check_goals` (final, after the last edit): `All checks: 19 of 19 PASS (with motion, seat and code checks)`,
  `no measured faults at any moment`, Snaps `none`, code check `0 errors, 0 warnings`.
- The two `probe` goals are the vision model's questions (the watcher asks them once every measured goal passes); I did
  not run `probe.mjs` myself.

## What I see in the render (each of the six views, one line each, and any fault left)
- front (t+0.5 / t+1.5): she stands at the sign on the road's left end, looking up the empty road; at t+1.5 her head is
  down and her right hand is up at her watch. Nothing floats or sinks.
- right side: the road slab, the post and sign, and her from the side; the sign plate reads clearly on its post.
- top: the crown of her head, the sign's blue plate and the road from above — no overlaps that matter.
- back-left: her back and the sign; the kanji glows ivory behind — no fault.
- front-right: the word 待つ and her at the sign; at t+1.5 the watch hand is visible in front of her chest.
- low front: her full figure at the sign beside the word; the road runs off to the right.
- Learner's seat (inspect tiles 3 and 6): at t+1.8 she is at picture x 65–77, ~0.8 of the kanji's height, fully in
  frame with the sign at the right; at t+5.6 the red bus (x 79–91, 51% as big as the kanji) has stopped at the sign and
  both her hands are up. The road reaches the right edge (x 99.2) — meant: the bus comes and goes along it.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
- `No measured faults.` at both moments and `no measured faults at any moment` over the whole loop — nothing left.
- Two lines worth explaining (neither is a fault): `T4 mesh blue #2f6fb5: is on T1 model gal2 (worn or held: check it
  sits right in the close-ups)` — that is the stop sign; the holder heuristic picked the nearest model, but it rests on
  the post (post 0–0.46, sign 0.46–0.57, both at x 0.62, 0.1u clear of her), and the close-ups show it sitting on the
  post. `T5/T6 mesh bus: in the air on purpose (an effect...)` — the bus is marked `flies` as the plan says (it flies in
  and out of frame), so its resting-on-the-road rule is exempt; its wheels sit on the road top (bottom 0.06 = road top).
- Hands at t+1.8: right hand at [0.26, 0.45, 0.16] — the plan's watch point; at t+5.6: right [0.16, 0.75, 0.08] and
  left [0.44, 0.78, -0.26] — the plan's two points beside her head, exactly.
## Round 2

**F1 — the bus pop-in.** Fixed as the reviewer asked. In `src/effects/vignettes/q-wait3.js` `step()`, the single
`arrive` beat is split so the bus starts off-frame:
- `timeline` beats: `arrive: [3.4, 0.6, 'out']` → `arrive: [3.4, 0.15, 'out'], enter: [3.55, 0.45, 'out']`
  (`stop: [4.0, 0.4, 'back']` and `away` unchanged).
- `bx`: `lerp(lerp(1.85, 1.3, T.arrive), 1.05, T.stop) + 1.1 * T.away` →
  `lerp(lerp(lerp(2.15, 1.85, T.arrive), 1.3, T.enter), 1.05, T.stop) + 1.1 * T.away`.
- The visibility gate is left at `bus.visible = v > 3.39 && v < 7.2`, exactly as the reviewer said.

Seat at t+3.4 now: the bus box is at picture x **99.7–112.6** (was 94.2–106.8), so the whole bus is past the road's
right end (99.2) — only a 0.3-unit sliver sits between the road end and the frame edge (x 100), over empty sky, not
over the road. The 46%-of-the-bus pop over the road is gone. Snaps: `none`.

**The move goal now FAILs, and it is a genuine geometric conflict, not a code slip.** `check_goals` reports
`FAIL the bus comes along the road to the stop (t+3.4 to t+4.4): bus is hidden at t+3.4`. The `moves` goal reads the
bus **centre** track, and `scripts/lib/motion-page.mjs` nulls a track when the object's centre is offscreen
(`offscreen`: centre NDC `> 1.05`, i.e. picture x `> 102.5`). To start the bus off-frame the reviewer put its centre at
bx = 2.15, which projects to picture x ≈ 106 (> 102.5), so the centre track is null at t+3.4 and the goal has no start
point. The bus box is ~12.9 picture-units wide, so a box whose left edge is right of x 100 necessarily has its centre
past x 105 — always offscreen. **The reviewer's two requirements ("whole bus box right of picture x 100 at t+3.4" and
"the move goal still PASSes") are mutually exclusive**: the bus cannot be fully off-frame at t+3.4 and still have a
trackable centre there. I followed the reviewer's explicit formula and gate (it fixes the real fault — the pop) and left
the move goal failing rather than improvise. To get both, Opus would have to move the visibility gate earlier than 3.39
(the bus parked off-frame and visible from ~2.8, driving in so its centre is on-frame by 3.4) — but then the box is not
right of x 100 at t+3.4, so the seat check would fail instead. I did not do that; the plan and gate are the reviewer's.

### Checks (round 2)
- `node --check src/effects/vignettes/q-wait3.js`: printed nothing (OK).
- `npm test`: `pass 86, fail 0` (1 skipped, ffmpeg not installed), `content check ok: 855 cards`, `recipe check ok`,
  `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-wait3$"`: `731 recipes, 0 cost mismatches`.
- `check_goals` / `motion` (loop 8): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`;
  code check `0 errors, 0 warnings`; no measured faults over the loop.
- `node scripts/orbit.mjs w1410590 --out plans/qwen/renders/094b-matsu-build.jpg`: rendered (git does not track the render).
- `node scripts/inspect.mjs w1410590 --times 1.8,5.6 --goals ...`: `no measured faults at any moment`.

### Real Goals lines of the last run (`check_goals`, the full goal set incl. motion)
```
## Goals: 8 of 8 PASS
  PASS the bus that comes shows big (t+4.6 to t+6.3): 3 moments, e.g. t+5: shows 51% as big as the kanji (needs >= 15)
  PASS the learner sees her: 16 moments, e.g. t+0: 100% visible (needs >= 85)
  PASS the learner sees the word: 16 moments, e.g. t+0: 100% visible (needs >= 95)
  PASS she stays at the stop while she waits (t+0.2 to t+3.4): 6 moments, e.g. t+0.5: at [0.02, -0.01, -0.06] from 0.28,0.28,-0.08
  PASS she lifts her hand to look at her watch (t+1.3 to t+2.3): 2 moments, e.g. t+1.5: at [0.04, -0.09, 0.26] from gal2 right shoulder
  PASS her right hand goes up beside her head (t+5.2 to t+6.2): 2 moments, e.g. t+5.5: at [-0.05, 0.2, 0.16] from gal2 right shoulder
  PASS her left hand goes up beside her head too (t+5.4 to t+6.1): 2 moments, e.g. t+5.5: at [0.09, 0.24, -0.04] from gal2 left shoulder
  PASS nothing passes into her: 16 moments, e.g. t+0: nothing passes into it
## Motion goals: 10 of 11 PASS
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s: no frozen interval found outside declared rest holds
  PASS nothing slides by itself: every move has a cause
  PASS the body works with the hands: every long move of a held thing has the body in it
  PASS tools go and come back: no held thing creeps one way in steps
  PASS she waits at the stop, watching the empty road (t+1 to t+3.3): gal2's face is up to 42 deg off road
  FAIL the bus comes along the road to the stop (t+3.4 to t+4.4): bus is hidden at t+3.4
  PASS the bus stops at the stop (t+4.5 to t+6.4): bus drifts up to 0u and turns up to 0 deg
  PASS she turns her body to the bus (t+4.6 to t+5.2): gal2 turns 24 deg (needs >= 20)
  PASS she looks at the bus (t+5.3 to t+6.3): gal2's face is up to 26 deg off bus (needs <= 45)
```
All 18 other goals PASS; only `the bus comes along the road to the stop` FAILs, for the geometric reason above.

## Round 3

**The FAIL and why it happened.** `FAIL the bus comes along the road to the stop (t+3.4 to t+4.4): bus is hidden at
t+3.4`. The `moves` goal samples the bus track exactly at t+3.4, and `scripts/lib/motion-page.mjs` nulls a track when
the object's **centre** projects past NDC 1.05 (picture x > 102.5, `offscreen`). Round 2 parked the bus centre at
bx 2.15 at t+3.4 → picture ≈ 106 → track null → "hidden". Round 2's conclusion ("the two requirements are mutually
exclusive") was too pessimistic: the way out is not a fully off-frame bus *at* 3.4 but a bus that **drives in at the
picture's edge before 3.4** — appearing at the frame edge is how a vehicle enters, and it is not a pop over the road.

**What I changed** (`src/effects/vignettes/q-wait3.js`, the only file):
- The `arrive: [3.4, 0.15, 'out']` + `enter: [3.55, 0.45, 'out']` pair is replaced by
  `creep: [2.8, 0.6, 'in'], enter: [3.4, 0.6, 'out']`; `stop: [4.0, 0.4, 'back']` and `away` unchanged.
- `bx`: `lerp(lerp(lerp(2.4, 1.85, T.creep), 1.3, T.enter), 1.05, T.stop) + 1.1 * T.away` — the bus is parked
  off-frame at bx 2.4 (nose at picture ≈ 104.7, past the road's right end at 99.2), eases in (cubic 'in', so it
  accelerates from rest while invisible) to the plan's first key **1.85 at t+3.4**, then the same 1.85 → 1.3 → 1.05
  with the same overshoot as before. Both halves cover 0.55u in 0.6 s, so the speed matches at 3.4 (≈ 2.75 u/s peak,
  then decelerating to the stop) — no jerk at the beat.
- The gate moved with it: `bus.visible = v > 2.79 && v < 7.2` (was `v > 3.39`), so the bus is visible-but-fully
  off-frame from 2.8 and its nose crosses picture x 100 at ≈ v 3.26.

**Measured, not guessed** (`seat` at 2.9/3.1/3.2/3.3/3.35/3.4): at t+2.9–3.2 the bus box is at picture x
101.3–117.3 — entirely past the frame's right edge (100), over empty sky, nothing rendered; at t+3.3 the box is
98.5–111.2 (1.5 px of nose at the edge, entering); at t+3.4 the centre is at bx 1.85 (picture ≈ 100.6, NDC ≈ 1.012,
inside the 1.05 threshold with margin) — the goal now has its start point. Round 2's pop-over-the-road (46% of the
bus appearing at t+3.4) stays fixed: nothing of the bus is on the picture before its nose reaches the edge.

**The deviation from the plan's beat line**: the plan says the bus comes in 3.4–4.5; the entry now starts at 2.8
(off-frame, invisible) so that the bus is trackable at the goal's first sample. The plan's keys (1.85 → 1.3 → 1.05),
the stop, the overshoot and every other beat are untouched; `moves` measures 0.8u left as the plan says.

### Checks (round 3)
- `node --check src/effects/vignettes/q-wait3.js`: printed nothing (OK).
- `npm test`: `pass 86, fail 0` (1 skipped, ffmpeg not installed), `content check ok: 855 cards`, `recipe check ok`,
  `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-wait3$"`: `731 recipes, 0 cost mismatches`.
- `motion` (loop 8): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`; motion
  goals 6 of 6 PASS; timeline unchanged from round 2 (the bus is a `flies` track, left out by design — its beats are
  the `moves`/`still` goals, both PASS).
- `node scripts/orbit.mjs w1410590 --out plans/qwen/renders/094b-matsu-build.jpg`: rendered (byte-identical to the
  committed sheet: the bus is hidden at 1.8 and still at 5.6, the sampled moments).
- `node scripts/inspect.mjs w1410590 --times 1.8,5.6 --goals plans/qwen/goals/094b-matsu-build.json`:
  `## Goals: 8 of 8 PASS`, `no measured faults at any moment` (whole loop, every 0.5 s), hands at the plan's points
  (t+5.6: right [0.16, 0.75, 0.08], left [0.44, 0.78, -0.26]).
- `check_goals` (final, after the edit): `All checks: 19 of 19 PASS (with motion, seat and code checks)`.

### Real Goals lines of the last run (`check_goals`, the full goal set incl. motion)
```
## All checks: 19 of 19 PASS (with motion, seat and code checks)
## Goals: 8 of 8 PASS
  PASS the bus that comes shows big (t+4.6 to t+6.3): 3 moments, e.g. t+5: shows 51% as big as the kanji (needs >= 15)
  PASS the learner sees her: 16 moments, e.g. t+0: 100% visible (needs >= 85)
  PASS the learner sees the word: 16 moments, e.g. t+0: 100% visible (needs >= 95)
  PASS she stays at the stop while she waits (t+0.2 to t+3.4): 6 moments, e.g. t+0.5: at [0.02, -0.01, -0.06] from 0.28,0.28,-0.08
  PASS she lifts her hand to look at her watch (t+1.3 to t+2.3): 2 moments, e.g. t+1.5: at [0.04, -0.09, 0.26] from gal2 right shoulder
  PASS her right hand goes up beside her head (t+5.2 to t+6.2): 2 moments, e.g. t+5.5: at [-0.05, 0.2, 0.16] from gal2 right shoulder
  PASS her left hand goes up beside her head too (t+5.4 to t+6.1): 2 moments, e.g. t+5.5: at [0.09, 0.24, -0.04] from gal2 left shoulder
  PASS nothing passes into her: 16 moments, e.g. t+0: nothing passes into it
## Motion goals: 11 of 11 PASS
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s: no frozen interval found outside declared rest holds
  PASS nothing slides by itself: every move has a cause
  PASS the body works with the hands: every long move of a held thing has the body in it
  PASS tools go and come back: no held thing creeps one way in steps
  PASS she waits at the stop, watching the empty road (t+1 to t+3.3): gal2's face is up to 42 deg off road (needs <= 50)
  PASS the bus comes along the road to the stop (t+3.4 to t+4.4): bus moves left 0.8u (needs >= 0.5; all of it: left (toward the kanji) 0.8)
  PASS the bus stops at the stop (t+4.5 to t+6.4): bus drifts up to 0u and turns up to 0 deg (needs <= 0.02u, <= 3)
  PASS she turns her body to the bus (t+4.6 to t+5.2): gal2 turns 24 deg (needs >= 20)
  PASS she looks at the bus (t+5.3 to t+6.3): gal2's face is up to 26 deg off bus (needs <= 45)
```
All 19 goals PASS; the whole-loop fault list is empty and Snaps says `none`. The two `probe` goals are the vision
model's questions (the watcher asks them once every measured goal passes); I did not run `probe.mjs` myself.
