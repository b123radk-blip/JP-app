# Report: 150-plan-fuku (round 2 — the judge sent it back, idea 1 improved)

## What I did
The fresh judge scored idea 3 13 against my pick, idea 1, 11, and named exactly where idea 1 was weak: *"the girl is a
near-static spectator and her raised hand at the spinning pinwheel is an ambiguous, slightly unnatural reaction"*. I kept
idea 1 (the pinwheel is the clearest thing wind does, and nothing else in the deck turns) and fixed both marks in
`plans/qwen/qplans/150-fuku/` (plan.md, goals.json, layout.json; objects.json unchanged — the pinwheel is the same
object). No scene code was written. `## Ideas` in plan.md now says, line by line, how idea 1 answers the judge.

## The idea in one sentence
Gusts blow past a tall garden pinwheel planted beside 吹く and turn its four blades faster with each one, while a girl
standing next to it leans her body against every gust and, when the biggest one sends leaves past her face, puts her hand
up in front of it — then the wind dies, she straightens up and the blades stop at exactly three whole turns.

## How the two weak marks were fixed
- **"near-static spectator"** → she now reacts to **every** gust, not once: `p.turn('Torso', 0, 0, 0.14 * w)` right after
  `pose()` tips her body sideways against the wind in proportion to it — 0.077 rad with gust 1, 0.105 with gust 2, the
  whole 0.14 rad (8°) on the big gust, back to upright in every lull. It is a turn about the axis out of her chest, so
  her feet never slide, and because `alive`'s look runs after it her head is re-aimed at the pinwheel: the `looks` goal
  still measures 6° off, worst at t+4.77 (the lean is at full strength then). kit-try on the real model: with the lean
  and the gaze her head moves 0.03 u and turns 36°, and nothing jumps (`w` eases in and out, so the lean does too).
  It has no goal of its own: a `turns` goal could not tell an 8° torso tip from `alive`'s ±2° breath, so it is measured
  by kit-try and written in the beats instead.
- **"an ambiguous, slightly unnatural reaction"** → the raise at the pinwheel is gone. Its motive is now on screen at the
  same moment: the biggest gust (3.4 s) sends the leaves swirling past her at face height (the pool's four heights are
  0.35, 0.46, 0.57, 0.68; her head is at 0.63, and the top two cross her x 1.00 at 3.9-4.4 s), and **0.2 s later, at
  3.6 s, her right hand comes up in front of her chin and cheek** — 0.33 u up, at (0.96, 0.60, 0.16) by 4.0 s — held
  while the gust blows to 5.2 s and lowered 5.2-5.6 s as it dies. A hand up against leaves flying past the face is what
  people do in wind.

## What could still look unnatural
- **The shield hand sits at chin height, not over the eyes.** The first choice, (0.98, 0.62, 0.20), measured **0.25 u
  from her shoulder against an arm of 0.23 — TOO FAR** in plan-check (kit-try at another phase of the same Idle clip put
  the fist on the point, so the arm is right at its limit there). It was pulled in to (0.96, 0.60, 0.16): plan-check now
  says 0.21 against 0.23, OK, and a new `offset` goal proves the hand is still in front of her face, not inside it
  ([-0.07, -0.05, 0.08] from the middle of her head at t+4.25). From the seat it reads as a hand braced against the
  wind, slightly below the eyes.
- **No `sees` goal on her face, because it was measured and it fails.** `{ "sees": "gal2 eyes", "min": 40,
  "t": [1.0, 3.2] }` failed at all 11 moments with 12-13% showing, "covered by gal2 (own body: hand, arm or hair)": her
  head is turned 36° toward the pinwheel (what the `looks` goal needs) and the model's eye shapes are small, so from the
  seat they are a few pixels in any window. Her whole body measures 100% visible, so the plan keeps `visible` and drops
  `sees` rather than write a number it cannot pass. A builder should look at the seat picture and confirm her face reads
  as a face.
- **The blades stop where they started** (3 whole turns in 8.4 s). A real pinwheel would keep going; the loop-closing
  convention wins and the last small gust is what makes the slowing read as wind rather than a timer.
- **She looks at the pinwheel's stick, not its hub** (the gaze point is (0.58, 0.45, 0.06), the hub is at 0.66): the
  `looks` goal measures the pinwheel's whole box, and aiming at the hub measured 31° off. Her body is turned 26° toward
  it (`rotation.y = -0.45`) for the same measured reason (37° off facing the learner).
- **The streaks are straight white bars** at four heights, not curling gusts: a picture-book wind line, and only on
  while `w` > 0. The shiver leans the whole pinwheel 0.015 rad about its bottom (its top moves 0.012 u).

## Checks (real last lines)
- `node scripts/plan-lint.mjs plans/qwen/qplans/150-fuku/plan.md`: `plan-lint: 0 errors, 0 warnings`.
- `node scripts/plan-check.mjs w1370760 plans/qwen/qplans/150-fuku/layout.json --goals plans/qwen/qplans/150-fuku/goals.json`:
  `## Goals the layout can check: 15 of 15 PASS (6 more only once built)`; `PASS moves smoothly: no snaps, the loop ends
  where it starts: no snaps`; `no measured faults at any moment`; `gal2 right hand -> [0.96, 0.6, 0.16] (t 3.6-5.2, at
  t+4.4): 0.21u from the shoulder, arm 0.23u; OK`.
- The seat picture (`.cache/plan-check/w1370760/seat.jpg`, t 1, 3, 5): the word, the pinwheel and the girl all sit in
  frame right of the kanji, and her hand is up in front of her face at t+5.
- The three files still agree: the plan's `brace = between(v, 3.6, 4.0) - between(v, 5.2, 5.6)` and `shieldAt` in u are
  the layout's reach `[0.96, 0.60, 0.16]` at `t: [3.6, 5.2]`, and the two `moves` goals are its 3.6-4.0 and 5.2-5.6
  ramps.

## Notes for the builder
- Six goals are BUILD in the layout (checked once built): the four on the part named `blades` (still 0-0.8 s, 120° in
  gust 1, 260° in the big gust, still again 6.9-8.3 s) and the two probes. The object file must name its blades group
  `blades`; do not edit `src/effects/pieces/objects/` — say so in the build report if the goals cannot find it.
- Order inside `step(t)`: `w` **before** the girl (her lean uses it), then the girl (`pose` → lean → `alive` → shield),
  then the pinwheel, the kanji, the streaks and the leaves.
- The loop is 8.4 s because gal2's Idle is 4.2 s (two whole cycles). The pinwheel is planted: only `blades.rotation.z`
  and the 0.015 rad shiver move it. If the seat picture shows its top cut off, ask before shortening the stick — the
  blades' 0.15 radius is what the `big` goal (129% measured) needs.

## Last plan-check Goals line
`## Goals the layout can check: 15 of 15 PASS (6 more only once built)`