# Report: 133b-toru-build

## What I changed

- `src/effects/vignettes/q-photo3.js` (78 lines) — the stub replaced with the scene, exactly the plan's people, props
  and beats, with the plan's beat-by-beat comment on top:
  - `gal` at `ADULT * u` (feet at (0.80, 0, −0.12)), `shiba` at `0.25 * u` on the wall top (`dog.group.name = 'shiba'`
    so the goals can name it), `wall` one grey box 0.36 × 0.18 × 0.24 at (0.48, 0.09, 0.28);
  - the library objects, untouched: `OBJECTS['camera'](u * 1.8)` (origin bottom middle, lens +z) and
    `OBJECTS['photo1'](u)` (its meshes marked `userData.flies`, like the blockout: the print hovers on purpose);
    the flash is `burst(u, { s: 0.05, color: 0xffffff })`, `pop`ped at the plan's (0.63, 0.59, 0.08);
  - per frame, in the plan's order: `pose('Idle', t)` → sway keys (−18° → −21° → −15° → −19° → −18°) → `alive` →
    `bow(0.12 · inOut(0.2, 0.4, 2.2, 0.4))` → `lookAt` the dog's head bone then the settled print → the one head dip
    (`turn('Head', 0.2 · bump(v, 4.6, 0.6))`, a.nod oscillates so the bone is driven by hand) → left hand up to
    (0.86, 0.56, 0.06) over 4.0-4.8 and down by 6.4 → the shiba's turn (8° → 26° over 1.7-2.1, held to 2.8, back to
    8° by 3.4, feet never leave the wall) → the right-hand grip on the camera's side → `hold(cam, 'R', …)` → the
    camera's own place and turn from the layout's keys (origin (0.68, 0.60, 0.00) up at her eye at turn −31°, pitch
    36°, low at her chest (0.72, 0.42, −0.02) at turn 0°, pitch 0, the press's 0.004u dip inside 1.25-1.5) → the
    print's pop-out arc (0.64, 0.70, 0.05) → (0.48, 0.62, 0.24) at 2.05 → settled (0.30, 0.46, 0.38) turned 8°,
    pitched 12°, shrunk away over 6.2-6.8 → the flash's pop.
  - The grip is world space, as the house style (`q-put-down3.js`) does: `who.grip('R', group.localToWorld(mid), tw,
    0.05 * u * ws, 1)` with `ws = group.getWorldScale(sc).y`, and the fist's centre aimed 0.04u along `tw` outside the
    layout's reach point so the palm skin meets the camera's side and no fist enters it (skill `hold-a-prop`); the
    `touches` seat goal measures 0.004u (51 of 475 skin points within 0.01u) while she aims.
- `src/effects/vcat-qw.js` — the `'q-photo3'` line: `VM(pdc('gal') + 6 + 2 + 2 + 1 + 1, '撮る (gal, shiba): …',
  ['gal', 'shiba'])`; the woman 6 + the dog 6 + camera 2 + print 2 + wall 1 + flash 1 (`check-piece-costs` agrees;
  the card builds at 27 draw calls of 160, 0 particle slots, 2 point lights).
- Renders, committed with the code: `node scripts/orbit.mjs w1298790 --times 1.9,3.0,5.0,7.3 --out
  plans/qwen/renders/133b-toru-build.jpg` and `node scripts/inspect.mjs w1298790 --times 1.9,3.0,5.0,7.3 --goals … --out
  plans/qwen/renders/133b-toru-build` (overview, held, faults sheets and the per-moment learner views).

## Where I left the plan, and why

- **Nowhere in the staging.** Every key, window, ease window, name and scale is the plan's; the yaw stays at −31°
  exactly as the aim note demands.
- The print's scale is `min(pin, 1 − pout)` with both beats linear (the plan's windows 1.75-1.85 and 6.2-6.8): the
  pop is a 0.1 s ramp, and an eased ramp there popped 46% of the print in one frame at t+1.75 (skill `animate-beats`:
  no snaps). The arc, the settle and the shrink-away are the plan's.
- One repair try on the one fault left (below): the camera's pitch at her eye 36° → 34°, the top of the pitch range
  the plan's aim note measured clean. It changed nothing (same fault, same moments), so the plan's 36° is back.
- The catalog's draw calls for `photo1` are 2, not 3 as my first line said (`check-piece-costs` caught it); the scene
  counts the object's real meshes either way.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-photo3.js` and `node --check src/effects/vcat-qw.js`: no output.
- `node scripts/scene-lint.mjs w1298790 --goals plans/qwen/qplans/133-toru/goals.json`:
  `## Code check: src/effects/vignettes/q-photo3.js (scene q-photo3): 0 errors, 0 warnings` / `nothing found`.
- `npm test`: `ℹ tests 90 / ℹ pass 89 / ℹ fail 0 / ℹ cancelled 0 / ℹ skipped 1 / ℹ todo 0`,
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)`,
  `  0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-photo3$"`: `736 recipes, 0 cost mismatches`.
- `check_goals` (card w1298790, `plans/qwen/qplans/133-toru/goals.json`, loop 8), last run:
  `All checks: 20 of 20 PASS (with motion, seat and code checks)` — Goals 8 of 8 PASS (the learner sees the woman 91%
  at her worst moment, the shiba 95%, the camera 100%, the kanji 100%; the snapshot 10% as big as the kanji while it
  is up; the print 0.1u from the camera at t+2.0; nothing passes into either person), Motion goals 11 of 11 PASS
  (no snaps and the loop ends where it starts; every elbow and neck in a human range; nobody frozen; nothing slides
  by itself; the held camera's long move comes with her body; the camera steady while she aims, 0u and 0°; the shiba
  turns 18°; her hand lifts 0.18u and the camera turns 42° at the end; her face within 15° of the photo while she
  watches it), Seat goals 1 of 1 PASS (her hand on the camera while she aims), code check 0 errors 0 warnings.
- `motion` (loop 8): snaps `none: everything moves smoothly, through the wrap and the strokes finishing`; the beat
  timeline holds the plan: camera down 0.18u and 47° at 2.5-3.4, up again at 6.8-7.7; shiba 18° at 1.7-2.1 and back
  at 2.8-3.4; photo appears 1.77, arcs to 2.4, disappears 6.8; left hand up 0.29u at 3.83-4.77 and down at 5.63-6.5;
  the head dip 12° at 4.6-5.2; `Motion goals: 6 of 6 PASS`.
- `seat` (t 0.5, 2.5, 5): kanji 100% seen at every moment; the woman 103% of the kanji's height, 0.87-0.89 kanji
  widths right of it; the shiba 32% on the wall; the camera 100% shows while she aims and 86% when it is low at her
  chest; the print 26% of the kanji's height hovering beside the shiba; nothing under the meaning label; her right
  hand to the camera `touching (35 of 475 skin points within 0.01u)` at t+2.5 and `0.004u` at t+5.
- `review_numbers` (goals + faults + beats + seat in one run): `All checks: 20 of 20 PASS`, snaps none.
- The orbit sheet and the inspect sheets above; the learner's seat tiles show the whole card: 撮る with its word and
  label and the scene playing to the right of it.

## What I see in the render (each of the six views, one line each, and any fault left)

- front: the camera up at her eye with the flash star at the lens at t+1.9 and the print arcing past her left; by
  t+3 the camera is low at her chest and the print hovers beside the dog; at t+5 her left hand is up pointing at the
  print; at t+7.3 the camera is up again and the print is gone.
- right: the lens and the flash read edge-on in front of her face while she aims; the print is edge-on in flight and
  a white slab settled once; her fist stays on the camera's near side through the lowering and the raise.
- top: her head above the camera, the wall and the settled print below and left of it, nothing sunk into anything.
- back-left: her back and the dog on the wall with the kanji's glow behind; no body through the wall or the dog.
- front-right: the kanji in front, the dog and the woman and the print behind it in depth; nothing hidden that should
  show.
- low front: the whole card — 撮る, its word and the label under it, the scene to the right of the glyph; nothing of
  the scene under the label.
- Fault left: the one below (the library camera's own lens glass against its own body at two samples); nothing else.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

- `T5 mesh lens-glass (white/black #ffffff/#1b3a6b): SUNK INTO T4 mesh beige/black #b9c2cc/#17181c (gap -0.05u)` —
  at t+2.5 and t+7.7 on a 0.1 s scan (t+2.5 only on the 0.5 s scan). Both meshes belong to the same rigid library
  `camera` object: its glass disc is seated in its lens barrel by design in `camera.js` (glass spans z f+0.0095 to
  f+0.0125, the barrel's front is at f+0.012), so their relative place can never change and the fault cannot be fixed
  from my code without editing a library file, which the plan forbids. The plan's aim note measured this artifact
  clean at yaw −31° "at every pitch from 0° to 34°", but the plan's own key is pitch 36°, and the two moments are
  exactly where the lower/raise timeline's beats start and end (2.5 and 6.8+0.9=7.7): the camera's transform at t+2.4
  and t+2.5 is identical to the metre, so this is a sampling artifact of the world-space ray on the object's own
  geometry at a beat boundary, not a staging error. The close-ups (`faults.jpg`, `fault1-front-t2.5.jpg`) show the
  lens seated correctly in its barrel with no visible interpenetration. I spent my one repair try on it (pitch 36° →
  34°, inside the plan's measured-clean range): the fault did not move, so I put the plan's 36° back. **Left for
  Opus**: either accept it as a library-object artifact, or fix it in `camera.js` (e.g. seat the glass 0.002u
  further out of the barrel) — I did not touch the library file.
- Everything else the scan lists is clean: no FLOATS ABOVE, no SUNK INTO ground, no bodies passing into the woman or
  the shiba, nothing hidden from the learner, nothing under the meaning label.