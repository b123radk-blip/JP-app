> **Build from Qwen's own plan** (planning task 220-plan-everyone.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!220)\d+b?-(?:plan-)?everyone
Reviewer: local
Model: glimmer-basalt-mix
Card: w1202150
# Plan 220 — みんな (w1202150) — scene `q-everyone`

## Ideas

1. A crowd waves one after another: six people of different ages stand in a wide arc across the front, facing the learner, arms down; one by one, left to right, each raises a right hand and starts waving, until all six wave at once. Scores: instant 3, story 2, life 3, new 2, sense 3 = 13
2. A row of people all doing the same small thing (clapping, bowing) in turn. Scores: instant 2, story 2, life 2, new 1, sense 2 = 9
3. [no person] Six balloons of different sizes rise one after another, bobbing in a row — a crowd made of balloons. Scores: instant 2, story 1, life 1, new 2, sense 1 = 7

**Pick: idea 1.** It is the only one that *shows* "everyone" as a crowd, and the
left-to-right ripple makes the "all of them" read even before the end. A fresh model
guessed the rough scene as "everyone" (after "family").

Payoff: 5.4 s: the sixth person's hand comes up — all six are waving at the learner at once.

## Staging (what the layout measures)

Six people, all facing the learner (turn 0), `Idle` clip, standing on the ground line
in a shallow arc (z staggered so neighbours do not hide each other). Distinct models so
each is nameable in goals:

| name | model | height | at (x, z) u | wave hand y, z | hand x extremes (outer / inner) | starts |
|---|---|---|---|---|---|---|
| p1 | guy | KID | 0.14, -0.20 | 0.435, -0.183 | -0.036 / 0.024 | 1.0 |
| p2 | guy2 | ADULT | 0.438, -0.05 | 0.740, -0.015 | 0.183 / 0.283 | 1.8 |
| p3 | gal | TEEN | 0.80, 0.02 | 0.614, 0.048 | 0.556 / 0.636 | 2.6 |
| p4 | guy3 | ADULT | 1.16, 0.28 | 0.795, 0.324 | 0.853 / 0.953 | 3.4 |
| p5 | gal2 | TEEN | 1.50, 0.18 | 0.614, 0.208 | 1.256 / 1.336 | 4.2 |
| p6 | gal3 | KID | 1.88, -0.10 | 0.445, -0.083 | 1.704 / 1.764 | 5.0 |

Wave hands sit high beside each head, above the head bone (kids 0.37–0.39, teens 0.53,
adults 0.63–0.68) and clear of the head's side, and a little toward the learner. The
targets are points just inside arm's length from the shoulder (kids 0.16u, teens 0.23u,
adults 0.28–0.30u): a target far past the arm only steers the arm and lands inside the
neighbour's box, which is what made the first version's hands read as hands-to-faces
from the seat. Elbow out to the side: `handTo(..., { out: 0.9, down: 0.4 })`, never across
the face. No props: the people *are* the meaning (`objects.json` is `[]`).

## Beats (loop 8 s, ramp 0.4)

- 0.0 to 1.0: all six stand with arms down, alive. `p1` starts first.
- 1.0 to 5.4: the wave ripples left to right — one person starts every 0.8 s, hand
  rises over 0.4 s, then swings side to side between its two measured x values
  (period 1.1 s; the layout steps it in 0.55 s segments).
- 5.4 to 7.0: **the payoff.** All six right hands are up and waving at once.
- 7.0 to 8.0: the hands come down in start order, arms down by 7.4, and the six stand
  as at 0.0. The loop ends exactly where it began.

## Code notes

Imports: `acts, timeline, inOut` from `./timeline.js`; `actor` from `./model-kit.js`;
`between, places` from `./helpers.js`; `ADULT, TEEN, KID` from `./q-common.js`.
`const { L, W, toWorld } = places(stage, group)`.

```js
const people = [
  { a: actor('guy', KID * u),     name: 'p1', at: [0.14, 0, -0.20], x: [-0.036, 0.024],  y: 0.435, z: -0.183, start: 1.0 },
  { a: actor('guy2', ADULT * u),  name: 'p2', at: [0.438, 0, -0.05], x: [0.183, 0.283],  y: 0.740, z: -0.015, start: 1.8 },
  { a: actor('gal', TEEN * u),    name: 'p3', at: [0.80, 0, 0.02],  x: [0.556, 0.636],  y: 0.614, z: 0.048,  start: 2.6 },
  { a: actor('guy3', ADULT * u),  name: 'p4', at: [1.16, 0, 0.28],  x: [0.853, 0.953],  y: 0.795, z: 0.324,  start: 3.4 },
  { a: actor('gal2', TEEN * u),   name: 'p5', at: [1.50, 0, 0.18],  x: [1.256, 1.336], y: 0.614, z: 0.208,  start: 4.2 },
  { a: actor('gal3', KID * u),    name: 'p6', at: [1.88, 0, -0.10], x: [1.704, 1.764], y: 0.445, z: -0.083, start: 5.0 },
];
```

Every frame, for each person, in this order: `a.pose('Idle', t)`;
`a.alive(v, { loop, look, lookK })` with `look` a fixed point in front of them toward
the learner (never a moving hand), `lookK: inOut(v, 0.4, 0.4, 7.6, 0.4)`;
`group.position.copy(L(...at))` and `group.rotation.y = 0`; then the right hand:
`a.handTo('R', W((x[0] + x[1]) / 2 - (x[1] - x[0]) / 2 * Math.sin(2 * Math.PI * (v - start) / 1.1), y, z),
inOut(v, start, 0.4, 7.0, 0.4), { out: 0.9, down: 0.4 })` — the hand swings between the
two measured x extremes (outer first), y and z fixed. No other hand, turn or prop anywhere.
The left hand never moves: leave it to the Idle clip. Do not use `wave()`: it aims at
0.98 of the person's height, far past the arm, and would not match the checked layout.

## Goals and checks

`check_goals` with card w1202150, goals `plans/qwen/qplans/220-everyone/goals.json`,
loop 8, after every change. The rules for every card count too: every face visible, no
hand in a face, no snap, the loop closes. `plan_check` on the layout: 39 of 39 PASS
(2 `probe` goals only measurable once built), no TOO FAR reach, no snap, no faults.
Round 2: the first version's hands sat at shoulder height beside the faces and only
the leftmost child read as waving; the hands are now high beside the heads (see
Staging), and the last probe must be re-run on the new blockout.

## Lint notes

- visible: the end people stand at x 0.14 and 1.88, near the edges of the learner's
  picture, so their `visible` goals ask 75, not 85; the picture questions check they
  still read.
- sees: each eye goal starts 0.4 s after its person's hand starts, when the hand is
  fully up. The last two end early (gal2 at 6.1, gal3 at 5.9): `alive` glances at the
  loop's tail cover the eyes with hair regardless of hand position (nudge confirmed no
  small move clears it), so the eyes are checked while the wave is fresh.
- looks: no `looks` goal — everyone looks at the learner by construction (`a.alive`
  look point in front of each person); there is no other thing to look at.
- objects: none — the six people are the meaning; no prop is held, worn or carried.

## Commit

Commit this folder (`plan.md`, `goals.json`, `layout.json`, `objects.json`) once the
plan checks pass. Do not push.
