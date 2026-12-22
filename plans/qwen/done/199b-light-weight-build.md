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