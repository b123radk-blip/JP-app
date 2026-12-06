# Report: 067b-saku-build.md

## What I changed

- `src/effects/vignettes/q-bloom.js`: replaced the stub with the built scene. A dark soil bed on the ground; a green
  stem rising from it to a head 0.68u up; two smaller permanently-closed buds (`budL`, `budR`) on short stems at the
  sides; the `bloom` head itself — a gold core sphere and six hinged petals around it, each petal on its own hinge
  group (`rotation.x` swings between the plan's closed and open angles, staggered 0.04 rad by `i % 3`); three green
  sepals named `bud` (the `bud` goal's target) under the head; the head lifts 0.05u as it opens and settles by t+6.6;
  a small gold `glit` sparkle (`burst`, `s: 0.15`, `inOut(v, 3.0, 0.3, 3.5, 0.4)`) on the open flower's face; the
  whole head sways ±0.025 rad about 3 cycles per loop so t and t+8 match. Every frame is a pure function of v; the
  file starts with the beat-by-beat comment the plan asks for.
- `src/effects/vcat-qw.js`: the stub catalog line replaced by
  `VM(13, '咲く: a time-lapse flower opens its six petals beside the word — bud, swing open, sparkle, fold back', [])`.

## Where I left the plan, and why

Four departures, each forced by measurement; nothing else touched:

1. **The plan's two petal angles are swapped relative to its own prose.** The plan's hinge rig is
   `hinge.rotation.x = θ` with the petals pointing along −z before the turn, so a petal's direction becomes
   `(cosθ·r̂, sinθ·ẑ)` in the hinge frame: **θ near 0.14 rad makes the petals fan out radially (open)**, and
   **θ near π/2+0.16 ≈ 1.73 rad points them up and toward the learner, converging (closed bud)**. The plan text names
   θc ≈ 0.14 "closed" and θo ≈ 1.73 "open" — the reverse of what the rig does (verified numerically with a
   node/three script before building). Built with the two values **swapped** (rest = π/2+0.16−0.04·(i%3) closed,
   open beat = 0.14+0.04·(i%3) fan), keeping the rig, the stagger and the ≈88–92° swing exactly as planned. A code
   comment records this.
2. **Sparkle size 0.15, not the plan's 0.3.** With `s: 0.3` the `big` goal fails at its peak: the sparkle hides the
   open fan (bloom 53% visible, 14% as big as the kanji, needs 15). `try_value` confirmed `s: 0.15` gives 12/12 PASS
   and the glint still reads on the flower (seat: covers 4 of 17 rays at peak, intended).
3. **Sepals moved** to `[0, 0.065u, −0.09u]`, scale `(1, 1.4, 0.5)`: the plan's placement put them inside the gold
   core ("SUNK INTO" on the whole-loop scan); there they read as the bud's green cup under the flower, touching the
   core, no fault.
4. **Add order**: `bloom` is added to the plant before `budL`, so the `bud` goal's name matches the sepal mesh named
   `bud` and not the `budL` group (goal lookup takes the first name containing it).

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-bloom.js src/effects/vcat-qw.js` — no output.
- `npm test`:
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`
  `recipe check ok` — no FAILED anywhere.
- `node scripts/check-piece-costs.mjs vignette "^q-bloom$"` — `718 recipes checked`, `0 cost mismatches`.
- `check_goals w1297210 --goals plans/qwen/qplans/067-saku/goals.json --loop 8`:
  `## All checks: 12 of 12 PASS (with motion, seat and code checks)`; `Goals: 5 of 5 PASS`
  (open flower big 18% ≥ 15; word 100% ≥ 95; open flower visible 100% ≥ 70; bud closed 0u ≤ 0.1;
  flower on stem 0u ≤ 0.1); faults: `no measured faults at any moment`; snaps: `none`;
  `Motion goals: 7 of 7 PASS`; code check `0 errors, 0 warnings`.
- Beat check, one honesty note: the `motion` tool's beat timeline does not report the petals — it skips
  `userData.flies` parts (petals and the sparkle fly, by kit convention) and slow drifts, so it only lists
  `bloom: still` outside its lift. I verified the beats instead by `measure` of `bloom` / `petal` / `glit` at
  t+0.5, 2, 3.4, 4.5, 6, 7.5: petals closed at t+0.5 (middles ~[1.02, 0.63, 0.18]u, converged toward the learner),
  fanned radially by t+2 (middles at ~0.2–0.3u radius around the core), gold core showing, sparkle present at t+3.4
  only, fan holding at t+4.5, folded again by t+6, identical at t+7.5 to t+0.5 — the loop closes. The petal swing
  is 88–92° per petal, inside the plan's ≈85–92°.

## What I see in the render (each of the six views, one line each, and any fault left)

- **front** (t+0.5, +2, +3.4): closed pink bud between two smaller closed buds at rest; the six petals swing into a
  full radial daisy around the gold centre by t+2; the t+3.4 glint sits on the flower's face. No fault.
- **right side**: at rest the bud's petals face the learner so it reads as a slim closed cluster on the stem; as it
  opens the near petals sweep sideways — the bloom still reads as opening, not as a flat card. No fault.
- **top**: the soil bed and the fan read clearly; the closed rest shows the petals gathered toward the viewer. No fault.
- **back-left**: the flower reads well from behind too — gold core, green sepals, stem, side buds. No fault.
- **front-right**: the kanji 咲く stays fully clear of the flower; the bed sits to its right as planned. No fault.
- **low front**: the bud→daisy swing is strongest from here; the two side buds stay closed throughout, carrying the
  contrast the plan asks for. No fault.

Would a child who has never seen 咲く guess "bloom; flower" from the scene alone? Yes — a closed bud whose petals
swing open around a gold centre while its smaller neighbours stay closed is a time-lapse bloom; no lengthening of
the open beat was needed.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine)

`plans/qwen/renders/067-saku/report.txt`, goals run: the report lists no POSSIBLE FAULTS section at all —
`## Goals: 5 of 5 PASS` and `no measured faults at any moment` over the whole loop (every 0.5 s, t+0 to t+7.5).
The learner-seat lines: `bloom` 100% visible at t+0.5/2/4.5/6, 88% at t+3.4 (the sparkle covers 4 of 17 rays at its
peak — the glint is meant to sit on the flower), `kanji` 100% at every moment; nothing under the meaning label.
Seat tool at the plan's five moments agrees: kanji 100% seen, open fan 49–51% of the kanji's height when open, 28%
when closed, no overlaps outside the intended glint.

Rounds: two. Round 1 built the plan's numbers as reasoned (with the angle swap) — 12/12 except the sparkle hiding
the fan (`big` FAIL at t+3.4) and the sepals SUNK INTO the core; round 2 fixed those two (sparkle s 0.15, sepal
position) and the final run above is the result. The renders in `plans/qwen/renders/067-saku/` are from the final run.