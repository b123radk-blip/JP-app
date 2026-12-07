# Report: 130b-migaku-build

Card `w1523940` (磨く "to polish; to shine"), scene `q-polish3`, loop 7 s, model basalt. Built from plan 130
(`plans/qwen/queue/130b-migaku-build.md`), exactly as written except the six noted deviations below.

## What I changed

- `src/effects/vignettes/q-polish3.js` — replaced the stub with the scene: `gal2` at `ADULT` height holding the library
  object `shoe3` (0.9 scale) under its sole in her left hand all loop; the object `polish-cloth` draped on the shoe's
  front-top edge, rubbed by her right hand in three 0.08 u strokes (1.2-3.9); a white `shine` bar and three gold
  `stars` pop as the payoff (4.35 / 4.45-4.6) while she tips the shoe up to show it (4.5-5.9) and back down (5.9-6.5);
  the right hand eases home by 6.9 so the loop closes. Beat-by-beat comment at the top of the file.
- `src/effects/vcat-qw.js` — the `q-polish3` catalog line: stub `VM(1, ..., [])` replaced with
  `VM(pdc('gal2') + 4, '磨く (gal2): ...', ['gal2'])` (description kept from the stub's plan text).
- `plans/qwen/renders/130b-migaku-build.jpg` — the orbit review sheet (six views at t+2.5 and t+5.2), committed with the
  code.
- This report.

## Where I left the plan, and why

Six deliberate deviations, each because the plan contradicts itself, names something that does not exist, or fails a
goal it also sets. All six are verifiable; none changes what the scene reads.

1. **Catalog `models` is `['gal2']`, not `['gal2', 'shoe3']`.** The plan's Code section says to set the models to
   `['gal2', 'shoe3']`. But `shoe3` (and `polish-cloth`) are procedural objects in `src/effects/pieces/objects/`
   (`OBJECTS['shoe3']`), not glTF models in `src/effects/model-list.js`. `models.js` calls `loadModel` per name, so
   listing `shoe3` throws "unknown model shoe3" and the card never reaches `ready` (verified: `check_goals` timed out
   with that line). The sibling scenes that use objects (`q-shower3`, `q-hang-up3`, `q-switch-on3`, `q-put-down3`) all
   list only their glTF model. The objects' meshes are still counted in the draw calls via the cost (see Checks).
2. **The cloth is placed at its keyed point, not `a.hold(cloth, 'R', ...)`.** The plan's prop section says
   `a.grip(...)` then `a.hold(cloth, 'R', group, 0.015)`, but its Timing section also says the cloth's "middle is the
   live keyed point" and that at 6.5-7.0 "the cross rests on the shoe" while the right hand "eases back from the
   cross". `hold` would drag the cloth with the hand that lets go, so the cloth cannot both rest on the shoe and have
   the hand leave. I grip toward the live keyed point (palm facing the cloth from the front, r 0.015 u) and set
   `cloth.position` to the keyed point each frame; the seat check confirms the hand is on the cloth while it rubs
   (1.2-3.9) and the cloth stays draped through the show and the release.
3. **Shoe grip `r` is 0.01 u, not the plan's 0.04 u.** In `model-kit.js` the grip/hold `r` sets the skin-to-prop gap
   (the shoe's origin lands at the grip centre regardless). With `r = 0.04` the hand is too extended to hold steadily:
   `try_value` showed the goal "the shoe stays steady in her hand while the cloth rubs" go PASS -> FAIL (drift 0.02 u).
   `r = 0.01` passes it with margin (drift 0.01 u) and gives exactly the "0.01 u of skin-to-sole" contact the plan's
   own prop section specifies, and the ≤ 0.015 u touch goal.
4. **`between` is imported from `./helpers.js`, not `./timeline.js`.** The plan's Imports line puts `between` in
   `timeline.js`, but it is exported from `helpers.js` (`timeline.js` has no `between`). I also import `lerp`
   (timeline.js) and `G` (shape-kit.js), which the scene needs but the plan's line omits, and I did not import `bump`
   (the scene does not use it).
5. **The cloth is at full size, `OBJECTS['polish-cloth'](u)`, not "0.9 scale".** The plan's prop table says "0.9
   scale", but its own `layout.json` gives the cloth `"box": [0.069, 0.026, 0.069]` with no `scale` field, and
   `objects.json` gives `"size": [0.069, 0.026, 0.069]` (the object's real size). I followed the layout: the cloth's
   `cx`/`cz` formula reproduces the layout's keys exactly (0.60 -> 0.68 -> ... -> 0.60, then 0.64/0.24 in the show).
6. **The shine fades 5.9-6.0 with a smoothstep, not a linear shrink.** The plan says the shine is "gone by 6.0". A
   linear 0.1 s shrink leaves only two changing frames and trips the one-frame snap detector (`check_goals` flagged
   "shine changes size by 33% in one frame"). A timeline `fade: [5.9, 0.1]` beat (default smoothstep) keeps the shine
   full until 5.9 (when the shoe starts coming down), eases it out, and it is gone by 6.0 — no snap, same end time.

Nothing else was changed; the beats, positions, keys and goals are as the plan and layout specify.

## Checks (paste the real last lines of each)

- `check_goals` (card w1523940, goals `plans/qwen/qplans/130-migaku/goals.json`, loop 7):
  `## All checks: 20 of 20 PASS (with motion, seat and code checks)`;
  `## Goals: 7 of 7 PASS`; motion `11 of 11 PASS`; seat `2 of 2 PASS`; code check `0 errors, 0 warnings`.
  Goals: shoe shows big (11-17% vs >= 8); learner sees the woman (95% vs >= 85); sees the kanji (100% vs >= 95);
  the shoe shines (0.02 u vs <= 0.08); sparkles pop over it (0.16 u vs <= 0.3); shiny top faces the learner (26 deg vs
  >= 15); nothing passes through the woman.
- `motion` (loop 7): `## Motion goals: 6 of 6 PASS`; `Snaps: none: everything moves smoothly, through the wrap and the
  strokes finishing`. Beat timeline matches the plan: cloth rubs t+1.2-3.9 (0.08 u), shoe tips 34 deg t+4.53-5.07 and
  back t+5.93-6.47, shine appears t+4.37 / disappears t+6, right hand returns t+6.13-6.9.
- `seat` (t+0.5 / 2.5 / 5.2): kanji left (x 32-62), woman + shoe right (x 66-77, ~0.9 kanji widths right of the
  kanji, clear of the story panel); shoe 14-18% of kanji height; face 38-48% visible; at the show the shine (91%) and
  sparkles (100%) really show; hands touch their things in their windows.
- `npm test`: `tests 90 / pass 89 / fail 0 / skipped 1` (the skip is ffmpeg-not-installed, unrelated);
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`;
  `deck n5: 855 recipes ..., 0 pair(s) at or above 0.72`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-polish3$"`: `736 recipes, 0 cost mismatches` — the built scene's
  draw calls equal the declared `pdc('gal2') + 4`, i.e. the `shoe3` / `polish-cloth` / shine / sparkle meshes are
  counted. (A full unfiltered run also flags pre-existing mismatches in `mouth-open`, `sun-rise`, `tree-sprout`; their
  catalog lines are untouched by this task — `git diff` shows only the `q-polish3` line changed — so they are outside
  this task and left for Opus.)

## What I see in the render (each of the six views, one line each, and any fault left)

Sheet: `plans/qwen/renders/130b-migaku-build.jpg`, six views at t+2.5 (rubbing) and t+5.2 (the show).

- front: she holds the brown shoe at her waist and rubs its top with the cloth; at t+5.2 the shoe tips up and the white
  shine bar plus a gold star show on its top; the kanji sits to her left.
- right side: profile — both hands on the shoe, the cloth draped over the front-top edge; the tip-up reads clearly.
- top: from above, the shoe's top face and the cloth pad with her head beside; the sparkle pops above the shoe at t+5.2.
- back-left: her back and the kanji to the right; nothing is hidden behind her.
- front-right: the full kanji 磨 with its meaning label beside her as she lifts the shining shoe.
- low front: low angle — she holds the shoe up; the shine and sparkle read against the sky.
- Fault left: none — nothing floats or sinks, and her hands stay on the shoe and cloth in every view.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last whole-loop inspection was `check_goals` (scan every 0.5 s from t+0 to t+6.5 plus the per-frame snap check):

- `## The whole loop ... no measured faults at any moment` — no floating, sunk, body-through or hidden-thing faults at
  any moment; nothing is left.
- `## Snaps ... none: everything moves smoothly, through the wrap and the strokes finishing` — no part jumps in one
  frame and the loop's end meets its start; nothing is left.

So there are no POSSIBLE FAULTS to explain: the loop is clean from the first frame to the wrap.
## Round 2

The watcher's round-1 report had one FAIL: the picture question "what she holds reads as a shoe" — the probe model
answered "a book" / "unclear". The seat numbers say why: at 0.9 scale the shoe showed at 6.2 x 3.3 picture units and
overlapped gal2 84% — a small dark blob against her dark clothes, with no readable outline. The fix (one file,
`src/effects/vignettes/q-polish3.js`, sizes and keys the plan's Code section lets me tune):

- **The shoe is bigger**: `OBJECTS['shoe3'](u * 0.9)` -> `u * 1.2` (0.40 x 0.17 x 0.15 u; the `big` goal went from
  11-14% to 17-18% of the kanji, still passing). Its keys moved with it: bottom middle (0.75, 0.44, 0.16) ->
  (0.78, 0.45, 0.145), the shine flat/tilt and the glances re-centred on the new top, the sparkles ride at x 0.78.
- **The cross's keys follow the bigger shoe's front-top edge**: rubbing x base 0.60 -> 0.62 (the six 0.08 u legs and
  the show ride are unchanged), y 0.55 -> 0.60 (bottom on the new edge), z 0.245 -> 0.25.
- **The right hand presses the cloth from above** (`who.grip('R', ...)` with `toward` DOWN at the cross's middle,
  y 0.615) instead of gripping from the shoe's front side. This was forced by a fault the bigger shoe made: with the
  front-side grip the fist and the right forearm sat inside the shoe's heel ("model gal2 PASSES INTO mesh shoe" at
  t+1.5-6.5, tried twice — moving the shoe back in z alone left 5-8 skin points of LowerArmR inside at t+1.5/2.5/3.5).
  From above, the hand pushes the cloth down onto the edge — still a rub with the cloth in the hand (the touch goal
  passes, 28 of 475 skin points within 0.01 u) — and nothing passes into the shoe at any moment.
- The file's beat comment was updated with the new keys and the two reasons (probe size, grip from above).

Checks after the change (real lines):

- `node --check src/effects/vignettes/q-polish3.js`: prints nothing.
- `npm test`: `pass 89 / fail 0`, `recipe check ok`, `0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-polish3$"`: `736 recipes, 0 cost mismatches`.
- `check_goals` (goals `plans/qwen/goals/130b-migaku-build.json`, loop 7): `## All checks: 20 of 20 PASS (with motion,
  seat and code checks)`; whole loop: `no measured faults at any moment`; Snaps: `none: everything moves smoothly,
  through the wrap and the strokes finishing`. Goals lines:
  - `PASS the shoe shows big: 14 moments, e.g. t+0: shows 18% as big as the kanji (needs >= 8)`
  - `PASS the learner sees the woman: 14 moments, e.g. t+0: 94% visible (needs >= 85)`
  - `PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs >= 95)`
  - `PASS the shoe shines: a bright streak lands on its top (t+4.5 to t+5.9): 3 moments, e.g. t+4.5: 0u apart (needs <= 0.08)`
  - `PASS gold sparkles pop over the shiny shoe (t+4.6 to t+5.9): 2 moments, e.g. t+5: 0.1u apart (needs <= 0.3)`
  - `PASS the shoe's shiny top faces the learner (t+5.1 to t+5.9): 1 moments, e.g. t+5.5: its top is turned 25 degrees toward you (needs >= 15)`
  - `PASS nothing passes through the woman (hands on the shoe and cloth, never in them): 14 moments, e.g. t+0: nothing passes into it`
  - `PASS her left hand holds the shoe while she rubs (t+0.4 to t+4.4): 22 moments, e.g. t+0.4: touching (132 of 475 skin points within 0.01u)`
  - `PASS her right hand holds the cloth while it rubs (t+1.2 to t+3.9): 15 moments, e.g. t+1.2: touching (28 of 475 skin points within 0.01u)`
  - motion `11 of 11 PASS`, seat `2 of 2 PASS`, code check `0 errors, 0 warnings`.
- `node scripts/probe.mjs w1523940 --goals ... --model basalt`: `## Picture questions: 2 of 2 PASS` —
  `PASS what she holds reads as a shoe: answered "a shoe" all 2 times, choices shuffled` (the round-1 FAIL is gone);
  the payoff still answers "the shoe gets shiny and gold sparkles pop over it" all 2 times.
- `node scripts/motion.mjs w1523940 --goals ...`: `## Motion goals: 11 of 11 PASS`, Snaps `none`.
- `node scripts/orbit.mjs w1523940 --out plans/qwen/renders/130b-migaku-build.jpg` and
  `node scripts/inspect.mjs w1523940 --times 2.5,5.2 --goals ...`: no measured faults; the learner's seat at t+2.5
  shows the lace-up shoe (cream toe cap, laces) held at her waist with the yellow cloth pressed on its edge, and at
  t+5.2 the tipped shining shoe with the white streak and a gold sparkle. Shoe 17-21% as big as the kanji, 99% visible.
