# Report: 072b-yobu-build

## What I changed

- `src/effects/vignettes/q-call2.js`: replaced the stub with the scene, exactly the plan's design. A `gal2` schoolkid
  (`TEEN * u`, feet at (0.34, 0, 0.14), turned +40° the whole loop) calls a `dog` (`0.5 * u`, feet (1.02, 0, 0.02),
  turned 270°): hand cupped to the mouth twice (1.2 and 5.7), three white torus voice arcs (`voice1/2/3`, `flies`,
  kit `pop`, two call windows each, +x 0.06 drift) fly from her mouth to the dog; the dog trots over (2.6–4.6), does
  `gesture-positive` at the payoff with the gold `sparkle` burst above it (4.6–5.25) while she throws both hands up,
  then turns round (6.3–6.8), trots home (6.8–7.5) and turns back (7.5–7.9), so the loop closes on its start. She
  watches the dog the whole time with one long `alive` look window (0.4–7.4) at the dog's live body point. Nothing is
  held, worn or touched. All numbers are the plan's (positions, windows, arc sizes, hand targets, `dA` drift windows
  taken from the layout's keys).
- `src/effects/vcat-qw.js` line 31: `q-call2` is now
  `VM(pdc('gal2') + 9, '呼ぶ (gal2, dog): a schoolgirl calls her dog — hand cupped to her mouth, white voice arcs fly
  from her mouth to the dog, which answers with a happy pose, trots over to her, and trots back home when she calls
  again', ['gal2', 'dog'])`.

Two places where the plan's snippet needed translating to the repo's actual APIs (the design and numbers are unchanged):

1. The snippet's `between(v, 4.6, 0.12)`-style calls use (at, duration) semantics, but `helpers.js`' `between` is
   `(v0, start, end)`. Converted: the burst is `between(v, 4.6, 4.72) * (1 - between(v, 5.08, 5.25))` (rises
   4.6–4.72, full 4.72–5.08, gone 5.25 — exactly the plan's words), and `dogX / dogZ / dogTurn` are `between` chains
   over the layout's key times (2.6–4.6, 6.8–7.5, 6.3–6.8, 7.5–7.9).
2. The snippet only blended `idle → gesture-positive` for the dog, while the plan's text also requires the
   `idle → walk → idle` blends around 2.6, 5.1 and 6.8–7.6 ("never switched in one frame"). I wrote one continuous
   five-segment `poseBlend` chain (each segment's end pose equals the next segment's start pose: idle→walk 2.45–2.6,
   walk→gesture 4.6–4.85, gesture→idle 4.9–5.1, idle→walk 6.65–6.95, walk→idle 7.45–7.75). The motion check confirms
   `Snaps: none` and the loop closing.

One number-level fix (the plan allowed up to two tries; the goal's own words asked for it — see below):

- **The voice drift**: the plan says `x = base + 0.06 * k`, but `k` is the eased `inOut` pop amount, which eases in
  over 0.25 s; measured over the goal's window [1.9, 2.4] it travels only 0.02u, while the goal (≥ 0.03) was taken
  from the layout, whose keys move the arc **linearly** across its visible window (0.036u there). I kept the plan's
  0.06u and the plan's base places, and put the drift on a linear rise across each visible window instead of on `k`
  (a 3-line `dA` helper). The pop/scale/visibility still ride on `k` exactly as written. Result: `voice2 moves right
  0.03u` — FAIL → PASS, everything else unchanged.

## Where I left the plan, and why (or "Nowhere")

Nowhere — every goal passes and the scene is built as planned, with the two API translations and the drift fix above.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-call2.js` and `node --check src/effects/vcat-qw.js`: printed nothing (`SYNTAX-OK`).
- `npm test`:
  ```
  ℹ tests 80
  ℹ pass 79
  ℹ fail 0
  content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-call2$"`: `728 recipes, 0 cost mismatches`
- `check_goals` (goals `plans/qwen/qplans/072-yobu/goals.json`, loop 8), last run:
  ```
  ## All checks: 19 of 19 PASS (with motion, seat and code checks)
  FAIL -> PASS the voice travels from her mouth to the dog (t+1.9 to t+2.4): voice2 moves right 0.03u (needs ≥ 0.03; all of it: right 0.03)
  Faults over the whole loop: 0 before, 0 after.
  ```
  Rounds: round 1 (built as written, drift on `k`) got **18 of 19 PASS** — the only FAIL was the voice drift (0.02u
  vs 0.03, explained above); the drift fix made it **19 of 19 PASS**. (My first `try_value` of the fix had my own
  bug — it dropped the `k1..k3` definitions and the scene crashed; the corrected try passed.)
- `motion` (loop 8): `Snaps: none: everything moves smoothly, through the wrap and the strokes finishing`; motion
  goals 6 of 6 PASS. Beat timeline held against the plan: `gal2 head` turns 57° at t+0.4–0.9 and back 59° at
  t+7.4–7.9 (the one long look window — no snap); right hand up 0.32 at 1.2–1.5 (cupped to the mouth), down 2.4–2.7,
  up again 4.6–4.9 / 5.7–6.1 region, down 6.6–6.9; dog moves left 0.21 at 2.63–4.57 (trots over) and right 0.22 at
  6.3–7.9 (turn + trots home). `measure` at t+1.9: right hand at the mouth landmark region (0.47, 0.55, 0.21 vs the
  mouth's ~0.42, 0.60, 0.24); at t+5.0 both hands up beside the head (y 0.56, x 0.21 / 0.55 around a head at 0.34).
- `node scripts/orbit.mjs w1266440 --times 1.8,3.6,4.8 --out plans/qwen/renders/072-yobu.jpg`: rendered.
- `node scripts/inspect.mjs w1266440 --goals ... --loop 8 --times 0.5,1.8,3.6,4.8,6.2,7.2 --out plans/qwen/renders/072-yobu`:
  exit 0, `## Goals: 9 of 9 PASS`, `no measured faults at any moment`.
- `seat` (t 0.5, 1.8, 3.6, 4.8, 6.2, 7.2): gal2 88–92% of the kanji's height, 100% visible; dog 56–58%, 99–100%
  visible; everything on the picture (max seat x 89.4 < 95); gal2's eyes 77–78% rendered during the calls (50% at
  t+0.5 before the look window opens — not a goal); the sparkle 23% of the kanji's height at t+4.8 over the dog's
  head; nothing covers the dog.

## What I see in the render (each of the six views, one line each, and any fault left)

From `plans/qwen/renders/072-yobu.jpg` (t+1.8 / 3.6 / 4.8 per row-set):

- **front**: the girl stands beside 呼ぶ with the dog to her right; at 1.8 a white ")" arc is out by her head and a
  small arc near the dog, at 3.6 the arcs are gone and the dog has trotted in, at 4.8 the gold star pops above the
  dog and both her arms are up. Reads as calling → voice flying → the dog coming.
- **right side**: the dog's blocky body fills most of the tile at all three moments (it stands between that camera
  and the girl); the review camera only — the seat view has both clear.
- **top**: the kanji strokes and the two figures in a line; the dog's flat back and the girl's hair; no overlap of
  the two figures at any moment.
- **back-left**: from behind, the dog faces the girl, the arcs sit between them at 1.8, the star above the dog at
  4.8; nothing clipped or floating.
- **front-right**: the closest view to the learner's story — the girl, the arcs leaving her, the dog; at 4.8 her
  raised arm and the star read clearly.
- **low front**: the whole scene low: word, girl, dog and the arcs at 1.8 all above the ground line, no one sinking.

No fault left in any view; the frames the orbit tiles cut are review-camera framing, not scene faults.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last inspect run lists no possible faults at all:

```
  no measured faults at any moment
  ...
  (no fault close-ups: no measured faults)
  (no people close-ups: no fault names a person or animal; --people adds them)
```

The only hand notes it makes are "nearest own body part" placements, not faults: her hands rest near her hips/knees
when down (t+7.2) and the cupped hand is 0.13u from her hips at the calls — she holds and touches nothing, as the
plan says. The two close-ups I took myself (the mouth at t+1.9 from front and front-right) show the fist beside and
below her turned face, not covering it — the plan's offsets working as intended.