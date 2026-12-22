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

| name | model | height | at (x, z) u | wave hand y, z | hand x extremes | starts |
|---|---|---|---|---|---|---|
| p1 | guy | KID | 0.14, -0.20 | 0.45, -0.15 | -0.02 / 0.055 | 1.0 |
| p2 | guy2 | ADULT | 0.48, -0.05 | 0.64, 0.00 | 0.31 / 0.385 | 1.8 |
| p3 | gal | TEEN | 0.80, 0.02 | 0.57, 0.04 | 0.65 / 0.725 | 2.6 |
| p4 | guy3 | ADULT | 1.16, 0.28 | 0.66, 0.44 | 0.95 / 1.025 | 3.4 |
| p5 | gal2 | TEEN | 1.50, 0.18 | 0.57, 0.23 | 1.35 / 1.425 | 4.2 |
| p6 | gal3 | KID | 1.88, -0.10 | 0.45, -0.05 | 1.70 / 1.775 | 5.0 |

Wave hands sit beside each head, just above shoulder height, behind the face plane —
arm lengths are short (kids 0.16u, teens 0.23u, adults 0.28–0.30u), so a hand above the
head is unreachable; beside the head still reads as a wave from the seat. Elbow pole
`a.local(-0.16, -0.03, 0.03)` (person-height units; out to the side, not across the face).
No props: the people *are* the meaning (`objects.json` is `[]`).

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
  { a: actor('guy', KID * u),     name: 'p1', at: [0.14, 0, -0.20], x: [-0.02, 0.055],  y: 0.45, z: -0.15, start: 1.0 },
  { a: actor('guy2', ADULT * u),  name: 'p2', at: [0.48, 0, -0.05], x: [0.31, 0.385],   y: 0.64, z: 0.00,  start: 1.8 },
  { a: actor('gal', TEEN * u),    name: 'p3', at: [0.80, 0, 0.02],  x: [0.65, 0.725],   y: 0.57, z: 0.04,  start: 2.6 },
  { a: actor('guy3', ADULT * u),  name: 'p4', at: [1.16, 0, 0.28],  x: [0.95, 1.025],   y: 0.66, z: 0.44,  start: 3.4 },
  { a: actor('gal2', TEEN * u),   name: 'p5', at: [1.50, 0, 0.18],  x: [1.35, 1.425],   y: 0.57, z: 0.23,  start: 4.2 },
  { a: actor('gal3', KID * u),    name: 'p6', at: [1.88, 0, -0.10], x: [1.70, 1.775],   y: 0.45, z: -0.05, start: 5.0 },
];
```

Every frame, for each person, in this order: `a.pose('Idle', t)`;
`a.alive(v, { loop, look, lookK })` with `look` a fixed point in front of them toward
the learner (never a moving hand), `lookK: inOut(v, 0.4, 0.4, 7.6, 0.4)`;
`group.position.copy(L(...at))` and `group.rotation.y = 0`; then the right hand:
`a.handTo('R', W(lerp between the two x values by sin(2 * Math.PI * (v - start) / 1.1), y, z),
inOut(v, start, 0.4, 7.0, 0.4))` with elbow pole
`a.local(-0.16, -0.03, 0.03)` (person-height units, as the layout measures). No other hand, turn or prop anywhere.
The left hand never moves: leave it to the Idle clip. Do not use `wave()`: it swings
about the head on its own phase and would not match the checked layout's heights.

## Goals and checks

`check_goals` with card w1202150, goals `plans/qwen/qplans/220-everyone/goals.json`,
loop 8, after every change. The rules for every card count too: every face visible, no
hand in a face, no snap, the loop closes. `plan_check` on the layout: 39 of 39 PASS,
no TOO FAR reach, no snap, no faults. Two `probe` goals (crowd waving; six waving at
the end) are only measurable once built.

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
