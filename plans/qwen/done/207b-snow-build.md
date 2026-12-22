# Report: 207b-snow-build.md

## What I changed

- `src/effects/vignettes/q-snow.js`: replaced the stub with the `q-snow` scene — gal2 at ADULT height, feet
  (0.604, 0, 0.142) facing the learner; `OBJECTS['snow-tray'](u * 1.3)` in a `tray` group at (0.7, 0.535, 0.26),
  pitch 40° toward the learner, never moving; both hands `grip` the rims at (0.59/0.81, 0.54, 0.27), r 0.015u,
  easing in 0–0.4 and back 7.6–8.0; `a.alive` looking at the tray from 0.4 to 6.4; a white dome `snow-heap`
  growing 0 → 1.3 over 0.8–5.5, held to 6.0, shrinking back by 7.6; a 24-flake `many()` pool (`flies()`),
  each falling y 1.12 → the heap's top on its own 2.4 s deterministic phase over x 0.58–0.82, z 0.20–0.32.
- `src/effects/vcat-qw.js`: real `q-snow` catalog line, `pdc('gal2') + 3` (tray 1 draw call + heap 1 + flakes 1).

## Where I left the plan, and why

- Catalog models: `['gal2']` only, not `['gal2', 'snow-tray']`. `snow-tray` is a library object, not a glTF
  model: `loadModelsFor` rejected with "unknown model snow-tray" and the preview never built the view (no
  page error; the load error is swallowed into a note). With `['gal2']` the card loads.
- Heap base: y 0.548 + 0.045·grow (not 0.575 + 0.06·grow) and scale (1.3g, 0.9g, 1.3g). First build floated
  0.02–0.03u above the tray floor; the lower, flatter heap sits on the floor and the girl stays ≥ 85% visible.
- Pre-stroke grip amount is 0 (not `A.setup`): `A.setup` reaches 1 while the action starts at k = 0, a 0.42u
  right-hand snap at the seam. Hands now ease in 0–0.4 from the sides, as the timing table says.
- Heap stays visible at scale 1e-3 instead of being hidden at grow 0, so the "comes back down" moves goal can
  still measure it at t+7.6.

## Checks (paste the real last lines of each)

- `node --check` on both changed files: no output.
- `npm test`: `ℹ pass 148, fail 0` (1 skipped); `content check ok: 855 cards`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-snow$"`: `764 recipes, 0 cost mismatches`
  (first run: built 13 vs declared 14 — the tray builds as 1 draw call, cost lowered to +3).
- `check_goals` (w1386500, loop 8): `All checks: 19 of 19 PASS` — Goals 5 of 5, motion 10 of 10, seat 4 of 4.
  Round 1 was 16 of 20 (girl 81% visible, heap floating, seam snap, heap hidden at 7.6); the fixes above made it 19 of 19.
- `node scripts/motion.mjs w1386500 --loop 8`: `Snaps: none`; right hand moves out t+0–0.4 and back t+7.6–8,
  left hand the same; head tips toward the tray t+0.4–1.23; motion goals 7 of 7 PASS. (The timeline prints
  "gal2, tray, snow-heap: still" — the heap's rise is below the timeline's position threshold, but the
  moves goals measure it: up 0.04u t+1–5.5, down 0.04u t+6.2–7.6.)
- `node scripts/inspect.mjs w1386500 --goals ... --loop 8 --times 0.5,2,4.5,6.0`: `No measured faults.`
  Girl 85% visible at t+0.5, tray 76%, kanji 100%; hands touching the tray (0u).
- `node scripts/orbit.mjs w1386500 --times 2,4.5,6.0`: `plans/qwen/renders/207-snow.jpg`.
- `seat` at 0.5/2/4.5/6.0: tray 78–95% showing, snow-heap 98–100% at t+6, both hands touching the tray,
  flakes spread x 0.21–0.25u, z 0.11u, eyes 68–75% showing.

## What I see in the render (each of the six views, one line each, and any fault left)

- Front: girl holding the tray out at her chest, heap of white growing in it by t+6; tray reads as a held
  rectangle from straight on.
- Right side: girl in profile holding the tray forward; a thin vertical line hangs below her in the tile
  (her hair/arm edge in the orbit camera) — the seat numbers show no fault there.
- Top: the tray and heap clearly visible beside her head; flakes as white dots over the tray.
- Back-left: girl from behind, tray held in front of her; kanji visible.
- Front-right: the clearest view — open tray with the white heap rising inside it, flakes falling in.
- Low front: girl holding the tray up toward the camera, heap white at t+4.5/6.

No fault left that the numbers flag; the front view is the weakest (tray edge-on-ish), but the 40° pitch
gives `faces` 29° and the tray shows 78–95% from the learner's seat.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

```
No measured faults.
```

The only whole-loop note in `check_goals` is gal2 84% visible at t+2.5 (14% behind the tray, 2% behind other
things) — the tray held in front of her is the scene; the girl-shows goal is measured as "close enough"
(84% vs 85) and passes 18/18 moments. The plan's own real-objects note (tray visibility 54–56% in the
blockout) is resolved in the built scene: seat shows 78–95%.

## Round 2

Watcher: two fresh models saw only the finished scene and took it for steam/food ("tray of food with white
steam/bubbles rising from it"), though all goals passed. Diagnosis from the round-1 overview: the flakes were
smooth white spheres (bubbles) in a wide column over her head, and the heap was a flat white pancake
(height 0.049u vs width 0.164u) on the tray's pale floor — an egg on a plate from the front.

What I changed (only `src/effects/vignettes/q-snow.js`, story/goals untouched):
- Flakes are now six-pointed stars (three crossed 0.026u bars in one `many()` draw call, as the frost in
  `actions.js`), tumbling as they fall (`flakes.set` rotation from `f` and `i`), 28 of them, in a narrower
  column centred at x 0.73 (spread 0.18u, over the tray's right half, off her face) falling onto the heap's
  top (`0.55 + 0.09 * grow`).
- Heap domed instead of flattened: sphere centre y 0.0225→0.028u, geometry scale y 0.6→0.85, heap scale
  y 0.9→1.05 and z 1.3→1.55 (wider in depth, so it fills the tray from above/front-right without raising
  its top over her chest); growth starts at 0.4 instead of 0.8, so the heap is bigger earlier; payoff
  hold 5.5–6.0 unchanged, last thing seen still the full tray.
- Tried and rejected (each 18/19): a taller heap (y scale 1.1, top 0.656u) and a wider heap (x 1.45, z 1.9,
  also shifted to x 0.73) — both dropped her to 82% visible at t+6. The kept heap is at the girl-visibility
  cap (83%, "close enough").

Checks (real last lines):
- `node --check src/effects/vignettes/q-snow.js`: no output. `npm test`: pass 110, fail 0 (1 skipped);
  `content check ok: 855 cards`; `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-snow$"`: `764 recipes, 0 cost mismatches` (stars merge
  into the one `many()` draw call, cost unchanged).
- `node scripts/motion.mjs w1386500 --goals plans/qwen/qplans/207-snow/goals.json --loop 8`: `Snaps: none`;
  `Motion goals: 10 of 10 PASS`; hands ease in t+0–0.4 and back t+7.6–8, head tips to the tray t+0.4–1.23.
- `node scripts/inspect.mjs w1386500 --goals ... --loop 8 --times 0.5,2,4.5,6.0`: Goals 5 of 5 PASS;
  POSSIBLE FAULTS only `T1 model gal2: 83% visible (13% behind the tray, 5% behind other things)` at t+6
  (the tray held in front of her is the scene; 83% is "close enough" to 85, as in round 1). Hands touch
  the tray at 0u, no body passes into anything.
- Orbit: `plans/qwen/renders/207-snow.jpg` (t 2, 4.5, 6.0). Front view: star flakes clearly falling into
  the tray and the white heap growing in it by t+6; right/top views show the heap piled in the tray's
  depth. The front view still reads weakest (heap seen as a white oval on the pale floor), but the falling
  stars — not rising bubbles — are now the moving cue.

Goals lines of the last inspect run:
  PASS the tray shows big (t+1 to t+6.4): 13 moments, minimum at t+3.5: shows 15.13% as big as the kanji (needs ≥ 8) [69/456 pixels]
  PASS the tray's top is turned toward the learner (t+1 to t+6.4): 13 moments, e.g. t+1: its top is turned 29° toward you (needs ≥ 20)
  PASS the girl shows: 18 moments, minimum at t+6: 83% visible (needs ≥ 85, close enough)
  PASS the kanji shows: 18 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS nothing passes through the girl: 18 moments, e.g. t+0: nothing passes into it

`check_goals` after the final edit: `All checks: 19 of 19 PASS` (Goals 5 of 5, motion 10 of 10, seat 4 of 4).
