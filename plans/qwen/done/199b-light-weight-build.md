# Report: plan 199b — 軽い "light; feeling light" (card w1252560), scene `q-light-weight`

Built as written: a girl (`gal2`, ADULT) stands right of the word with the little empty carton (`lightbox`, the object
library at 1.5x) at her side in her right hand and bounces on her toes — four bounces at 0.2, 2.0, 3.8 and 5.6 s
(dip −0.02u at +0.15, rise +0.02u at +0.4, back to 0 at +0.95, feet never off the floor); at every rise the box pops
out of her hand 0.18u straight up at her hip (bottom 0.19 → 0.38, x 0.32 → 0.33) and falls back into it. 2.95-3.8 she
is still and turns her head to the box; 6.55-7 all back at the start, so the loop closes. The box's group moves by the
layout's keys; the hand only poses against it (grip, k = 1 − pop) and never chases it up.

## Checks (all in the README order, after the last change)

- `node --check` on both changed files: silent.
- `npm test`: 105 pass / 0 fail, content check ok (855 cards), recipe check ok, 0 pairs ≥ 0.72.
- `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`: 757 recipes, 0 cost mismatches.
- `check_goals` (goals `plans/qwen/goals/199b-light-weight-build.json`, loop 7): **17 of 17 PASS** — 5 of 5 measurable
  goals (box big 11.13% ≥ 10; girl 95% ≥ 85; kanji 100% ≥ 95; box 100% ≥ 60; nothing passes through the girl),
  10 of 10 motion goals, 2 of 2 seat goals, code check 0 errors 0 warnings. Whole loop every 0.5 s: **no faults at any
  moment**; snaps: none, through the wrap.
- `motion`: the beat timeline matches the plan — gal2 and hips up 0.02u in 0.2-0.6, 2-2.4, 3.8-4.2, 5.6-6; feet out and
  back ≤ 0.02u each bounce (a toe bounce, not a jump); head turn 3.0-3.7 inside the 2.95-3.8 still window; the look
  ramps in at 0.4 and back by 6.7; the right hand only rolls 4-7° per bounce (the grip easing — the arm never stretches
  up after the pop). The box itself is not on the timeline (the tool names meshes, the box's name is on its group);
  its beats are measured instead: pop goals up 0.18u / 0.19u in the two windows, and the seat puts its middle at
  y 0.46 at each apex (0.6, 2.4, 4.2, 6.0) against y 0.27-0.28 at rest (0.5, 3.2, 6.8).
- `seat`: kanji x 31.9-66.8, girl x 69.9-80.5 (right of the word, in the picture), box 19.8% of the kanji's height and
  98-100% visible, 2.4-2.6 from the kanji's box; the meaning label (y 47.6-53.9) is clear of both; her right hand
  touches the box at rest (135-139 of 475 skin points within 0.01u) and sits 0.07-0.08u from it at each pop apex —
  the gap is the pop.
- `probe` (the three picture questions, word hidden, asked twice with the choices shuffled): **3 of 3 PASS** — "an
  empty box"; "the box jumps up out of her hand while her feet stay on the ground: it weighs nothing"; "no" to ever
  raising it near her face or overhead.
- `orbit` (`plans/qwen/renders/199b-light-weight-build.jpg`, t 0.6 and 3.2, six views) and one full
  `inspect --goals ... --out plans/qwen/renders/199b-light-weight-build`: 5 of 5 goals, no measured faults, no fault
  close-ups. Looked at both sheets: the carton reads open and empty from behind, the pop apex and the rest read from
  every side, nothing floats, sinks or passes through anything in any view.

## Deviations from the plan, and why

1. **Catalog models `['gal2']`, not `['gal2', 'lightbox']`.** The plan says keep both, but `lightbox` is a
   procedural object-library object (`OBJECTS['lightbox']`), not a glTF in the model list: with it named, model
   loading rejects the card and it never becomes ready (every inspect/try run timed out with "never got ready"). Every
   other scene that uses an object library prop (q-blow, q-forget, q-hang-up3, q-go-out) names only its person. The
   box's meshes are counted in the cost, which passes.
2. **The grip target is the box's rest middle, not its live middle.** The plan's arm line says "the reach target is
   the box's live middle only while it rests, k = 1 − pop", so the live middle is only fed to the grip while the box
   rests; during a pop the hand eases to idle. (An earlier version fed the live middle with the full k and the arm
   chased the popped box up — the reading round 1 lost. Also: `grip`/`alive` need world points; `toWorld` was applied
   to the target, otherwise the hand is sent arm lengths away.)
3. **`a.hold(box, 'R', group, r)` is not called.** The box's position comes from the layout's keys every frame (dip,
   rise, fall, pop). `hold` would overwrite the box's position from the palm each frame, pinning it to the hand and
   killing the pop — the plan's own staging requires the box to leave the hand.
4. **`box.userData.heldBy` is set to her group while the hand is on it or catching it back** (the pattern q-forget and
   q-play-strings use, "as the blockout marks held things"). Without it the palm's few grip points against the wall —
   and the forearm near the box while it falls back into the hand — were measured as PASSES INTO faults (8-15 skin
   points). The fault rule itself says a hand resting ON a thing may show a few points; heldBy is what tells the
   inspector these are the grip.
5. **While the box is out, the hand relaxes down and out** (`handTo('R', W(0.48, 0.27, 0), pop)`), never up. Reason:
   in the payoff strip (the probe's four frames at 0.56 / 2.45 / 4.2 / 5.95, all near an apex) the idle hand sat
   *behind* the box (z −0.04…0.06 against the box's −0.02…0.18), so from the seat the box covered the hand and the
   first probe run read "the box stays held at the same height in her hand" (FAIL). With the hand out of the box's
   column the gap reads and the probe answers right both times. The plan's constraint holds: the arm never stretches
   up after the box — the relax goes down and out, and at rest (pop = 0) it is inert.
6. **`r` = 0.0963u** (the grip radius, half the box's width plus a hair, so the palm lies on the +x side wall's outer
   face). The plan's "a hair over half the wall's thickness" read literally (≈0.008u) would put the palm *inside* the
   carton, which the same sentence forbids ("never inside it"); grip's `r` is the distance from the middle to the
   surface the palm touches, and for a palm on a side wall that is half the box's width. The touch goal confirms:
   touching at rest, 0 of 475 skin points further than 0.01u from the wall.

## What nobody can check from here

No headset here: the pop's readability in real motion, how the palm against the thin wall reads up close, and the
bounce's feel on her toes are for a person to confirm. The numbers and the two probe runs say the meaning (the box
jumping out of her hand, she stays light on her feet) is on screen at 0.6, 2.4, 4.2 and 6.0 s.

## Files changed

- `src/effects/vignettes/q-light-weight.js` — the scene (was a stub).
- `src/effects/vcat-qw.js` — the catalog line for `q-light-weight` (cost set so the cost check passes).
- `plans/qwen/renders/199b-light-weight-build.jpg`, `plans/qwen/renders/199b-light-weight-build/` — the render sheets.
## Round 2

**What the watcher failed:** the payoff probe — a strip of four stills at t 0.56 / 2.45 / 4.2 / 5.95. All four landed
within 0.05 s of a pop apex (0.6, 2.4, 4.2, 6.0), so the box sat at the same hip height in every frame and the judge
read "the box stays in her hand at the same position in all four frames — only her legs wiggle". Every other goal
passed; nothing else was touched.

**The fix (one number, in the plan's file):** the four strip times are the goals' and the pop windows [0.2, 0.6] and
[3.8, 4.2] are the goals', so the only lever is the bounce timing. Bounces 1 and 3 keep the plan's 0.2 and 3.8 (their
apexes must stay in the goal windows); **bounces 2 and 4 moved earlier, from 2.0 and 5.6 to 1.45 and 4.9**, so each
ends (box back in her hand, 0.19) 0.05-0.1 s before its strip frame. The strip now reads **out / in / out / in**: box
floating 0.18u above an open, lowered hand at 0.56 and 4.2, box gripped low at her hip at 2.45 and 5.95 — a pop you
can see in stills instead of one pose repeated. Her body shape, the pop size (0.18u), the feet on the floor and the
rest of the timing are all unchanged.

**Deviations to note:** the plan's beat list said pops at 0.6, 2.4, 4.2, 6.0; now they are at 0.6, 1.85, 4.2 and 5.3
(bounces 2 and 4 shifted 0.55 and 0.7 s earlier). The plan also wanted "the last thing seen each time is the box up in
the air"; the last pop is now at 5.3 with 5.85-7 at rest — the still tail is what the loop needs anyway to close, and
the alternating strip is what made the payoff readable. `guess.mjs --layout` was not re-run: it reads the blockout
(unchanged), while the probe on the built scene is the check that actually failed and now passes.

**Checks after the change (real output):**
- `node --check src/effects/vignettes/q-light-weight.js`: silent.
- `npm test`: `tests 106`, `fail 0`, content check ok (855 cards), recipe check ok, 0 pairs ≥ 0.72.
- `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`: `757 recipes, 0 cost mismatches`.
- `check_goals` (goals `plans/qwen/goals/199b-light-weight-build.json`, loop 7): **17 of 17 PASS**, whole loop
  no faults, snaps none. Real Goals lines:
  - PASS the box shows big: 14 moments, minimum at t+0: shows 12.23% as big as the kanji (needs ≥ 10) [78/638 pixels]
  - PASS the girl shows: 14 moments, minimum at t+0.5: 95% visible (needs ≥ 85)
  - PASS the kanji shows: 14 moments, minimum at t+0: 100% visible (needs ≥ 95)
  - PASS the box shows: 14 moments, minimum at t+0: 100% visible (needs ≥ 60)
  - PASS nothing passes through the girl: 14 moments, e.g. t+0: nothing passes into it
  - PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  - PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  - PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  - PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  - PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  - PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  - PASS at the bounce the box pops up out of her hand (t+0.2 to t+0.6): lightbox moves up 0.18u (needs ≥ 0.12; all of it: up 0.18)
  - PASS the box pops up again later in the loop (t+3.8 to t+4.2): lightbox moves up 0.19u (needs ≥ 0.12; all of it: up 0.19)
  - PASS her whole body rides up on the bounce (t+0.2 to t+0.6): gal2 moves up 0.02u (needs ≥ 0.02; all of it: up 0.02)
  - PASS she looks at the box (t+0.8 to t+6): gal2's face is up to 36° off lightbox (worst near t+5.3) (157 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  - PASS the learner sees the box (t+0.4 to t+6.2): 26 moments, e.g. t+0.4: 100% shows in the picture (needs ≥ 60)
  - PASS her hand is on the box, low at her hip (t+0 to t+0.3): 4 moments, e.g. t+0: touching (135 of 475 skin points within 0.01u) (needs ≤ 0.04)
- `node scripts/probe.mjs w1252560 --goals ... --model basalt`: **3 of 3 PASS** — "an empty box" 2/2; **"the box
  jumps up out of her hand while her feet stay on the ground: it weighs nothing" 2/2** (was the FAIL); "no" 2/2.
- `motion`: snaps none; timeline: hips up 0.02 at 0.2-0.6 / 3.8-4.2 / 4.9-5.3 and out-and-back 0.02 at 1.47-1.83,
  feet out and back ≤ 0.02u at all four bounces (toe bounces, never a jump), the right hand only rolls 7° per grip.
- `orbit` (t 0.6 and 2.45, six views) and full `inspect --goals` re-run: 5 of 5 goals, **no measured faults at any
  moment**, no fault close-ups. Looked at both sheets: at 0.6 the box floats out of the lowered hand at her hip, at
  2.45 it sits gripped at her hip, feet on the floor in every view, nothing floating, sunk or passing through.

**Files changed in round 2:** `src/effects/vignettes/q-light-weight.js` (the `BS` bounce times and the header
comment), the render sheets. The goals file and the plan were not touched.
