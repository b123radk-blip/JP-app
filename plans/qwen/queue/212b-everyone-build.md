> **Build from Qwen's own plan** (planning task 212-plan-everyone.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!212)\d+b?-(?:plan-)?everyone
Reviewer: local
Model: glimmer-basalt-mix
Card: w1202150
# Plan 212: みんな "everyone; everybody" (card w1202150), scene `q-everyone`

Inspect: --loop 8

The word card is there. Write the body of the stub `src/effects/vignettes/q-everyone.js`. It is registered already.
Its line in `src/effects/vcat-qw.js` (`'q-everyone': VM(...)`): new description, models
`['suitWoman', 'guy2', 'gal2', 'guy3', 'gal3']`, and the cost so `check-piece-costs` passes. Goals:
`plans/qwen/qplans/212-everyone/goals.json`; the checked layout:
`plans/qwen/qplans/212-everyone/layout.json` (the scene is this layout, alive). Read
`plans/qwen/CHEATSHEET.md` first. There are no props and no made objects: `objects.json` is `[]`, and every
person is a real model. Do not add figures, rods, flags or a box of any kind: the previous version, with three
abstract figures and separate arm cylinders, read in the rough scene as rods popping up out of a box (a magic
trick). The meaning must be five real people, in one line, raising real arms.

**The idea a child should get:** five real people stand in one line, facing the learner. The woman at the left
raises one arm and waves; the next person copies her, then the next, then the next. By the end every arm in the
line is up at once: not one person, not a few — everyone.

## Ideas
1. Five real people stand in one line facing the learner. The woman at the left raises one arm and waves; each next person raises an arm in turn as the wave travels down the line, and the last thing seen is the whole line waving together. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] Simple cylinder figures with disc heads stand in rows, each holding a thin pole with a disc flag lowered beside it. One by one, from the front row to the back, a figure lifts its pole until the flag stands tall. The last thing seen is a field of raised flags, one above each figure in each row. Scores: instant 2, story 3, life 1, new 3, sense 3 = 12
3. A boy stands on the left and a girl stands on the right while simple cylinder figures with disc heads roll in from behind, from the sides, and from in front. The figures take places between the boy and the girl and reach toward their neighbours until the gap closes. The last thing seen is a closed ring of figures facing inward with hands joined. Scores: instant 3, story 3, life 1, new 2, sense 2 = 11

**Pick: idea 1**

Payoff: 5.2: the last person's arm has been up since 4.9 and every arm in the line is raised, so the whole line
is waving together; the last person looks back along the line at it.

**Child test:** a wave that starts with one person and ends with everybody in a line waving: everyone.

Verb: none

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `suitWoman`, `ADULT`, named `woman` | feet at (0.05, 0, 0.2), facing the learner (turn 0) the whole loop; `Idle` |
| the first man | `guy2`, `ADULT`, named `man1` | feet at (0.47, 0, 0.2), facing the learner (turn 0) the whole loop; `Idle` |
| the second woman | `gal2`, `ADULT`, named `woman2` | feet at (0.89, 0, 0.2), facing the learner (turn 0) the whole loop; `Idle` |
| the second man | `guy3`, `ADULT`, named `man2` | feet at (1.31, 0, 0.2), facing the learner (turn 0) the whole loop; `Idle` |
| the girl | `gal3`, `ADULT`, named `girl` | feet at (1.73, 0, 0.2), facing the learner (turn 0) the whole loop; `Idle` |

No props, no objects, no ground markers. Everyone stands on the ground line in one row, all at the same depth
(z 0.2), spaced 0.42u apart, in the order woman, man1, woman2, man2, girl, left to right. All five are the same
height (ADULT, 0.9u) so the line reads as one row of equals. Each person's raised right hand goes to
(person x + 0.14, 0.76, 0.26): up beside the head, at shoulder height, and a little toward the learner, clear of the next person's
body. The left hand is never sent anywhere: the `Idle` clip keeps it down.

## Timing (loop 8 s, `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

- All loop: all five stand in `Idle` and call `alive`. Nobody moves from their feet.
- 0.5 to 7.0: the woman's right hand rises to (0.19, 0.76, 0.26).
- 1.0 to 2.2: the woman looks at man1, as his arm goes up.
- 1.5 to 7.0: man1's right hand rises to (0.58, 0.74, 0.24). 2.0 to 3.2: man1 looks at woman2.
- 2.5 to 7.0: woman2's right hand rises to (1.00, 0.74, 0.24). 3.0 to 4.2: woman2 looks at man2.
- 3.5 to 7.0: man2's right hand rises to (1.42, 0.76, 0.34). 4.0 to 5.2: man2 looks at girl.
- 4.5 to 7.0: the girl's right hand rises to (1.87, 0.76, 0.26). 5.3 to 7.0: the girl looks back along the line
  at the woman.
- 5.2 (payoff): the whole line waves together — all five right hands are up. Hold this until 7.0. This is the
  last thing the loop shows: do not add any second story after it.
- 7.0 to 7.4: all five right hands ease back down. By 7.4 everyone is back at their t = 0 pose; 7.4 to 8.0 is
  the same quiet standing as the start.

## Code notes

Imports: `const { L, W, toWorld } = places(stage, group)` from `./helpers.js`; `actor` from `./model-kit.js`;
`acts` from `./timeline.js`; `inOut` also from `./timeline.js`.

```js
const people = [
  { model: 'suitWoman', name: 'woman',  x: 0.05, hand: [0.19, 0.76, 0.26], rise: 0.5, lookAt: 'man1',   look: [1.0, 2.2] },
  { model: 'guy2',      name: 'man1',   x: 0.47, hand: [0.58, 0.74, 0.24], rise: 1.5, lookAt: 'woman2', look: [2.0, 3.2] },
  { model: 'gal2',      name: 'woman2', x: 0.89, hand: [1.00, 0.74, 0.24], rise: 2.5, lookAt: 'man2',   look: [3.0, 4.2] },
  { model: 'guy3',      name: 'man2',   x: 1.31, hand: [1.42, 0.76, 0.34], rise: 3.5, lookAt: 'girl',   look: [4.0, 5.2] },
  { model: 'gal3',      name: 'girl',   x: 1.73, hand: [1.87, 0.76, 0.26], rise: 4.5, lookAt: 'woman',  look: [5.3, 7.0] },
];
const actors = people.map((p) => {
  const a = actor(p.model, ADULT * u);
  a.group.userData.actorName = p.name;
  a.group.position.set(L(p.x, 0, 0.2));
  group.add(a.group);
  return a;
});
```

- Every frame, in this order: each person's `pose('Idle', t)`, then `a.alive(v, { loop, look, lookK })` for
  each person, then `group.updateWorldMatrix(true, true)`, then each person's hand. `alive` gets the look point
  `W(nextX, 0.82, 0.2)` (the next person's head, or the woman's head for the girl) with `lookK` easing in and
  out over 0.4 s inside the look window, else no look.
- Hands: `a.handTo('R', W(hand[0], hand[1], hand[2]), k)` with `k = inOut(v, rise, 0.4, 7.0, 0.4)` (1 from
  rise + 0.4 to 7.0, eased out by 7.4). Only the right hand is ever sent anywhere. While `k` is 1, add the
  wave: vary the hand's x by `0.035 * Math.sin(2 * Math.PI * 2.2 * (v - rise))` so the raised hand sways side
  to side instead of standing still. The sway starts from 0 at each rise, so nothing jumps.
- No `flies`, no `hidden`, no worn things, no particles, no props: everyone is on the ground the whole loop,
  and nothing but the five people is in the scene.

## Goals and checks

`check_goals` with card w1202150, goals `plans/qwen/qplans/212-everyone/goals.json`, loop 8, after every
change. The rules for every card count too: arms come back before the loop ends, nobody stands frozen, and the
last seconds show the whole line waving.

## Lint notes

- big: the five people are the meaning, so the `big` goals are on the people themselves (min 15, over the
  payoff window 5.3 to 6.8), alongside each one's `visible` goal at 85 and hand-up `offset` goal.

## Commit

`みんな: a wave that travels down a line of five real people until everyone is waving (plan 212)`
