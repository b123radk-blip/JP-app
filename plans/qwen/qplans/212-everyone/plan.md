# Plan 212: みんな "everyone; everybody" (card w1202150), scene `q-everyone`

Card: w1202150
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

The word card is there. Write the body of the stub `src/effects/vignettes/q-everyone.js`. It is registered already.
Its line in `src/effects/vcat-qw.js` (`'q-everyone': VM(...)`): new description, models `['suitWoman', 'gal2']`,
and the cost so `check-piece-costs` passes. Goals: `plans/qwen/qplans/212-everyone/goals.json`; the checked
layout: `plans/qwen/qplans/212-everyone/layout.json` (the scene is this layout, alive). Read
`plans/qwen/CHEATSHEET.md` first. The `row-figure` object is made by its own object task first
(`plans/qwen/qplans/212-everyone/objects.json`); build the scene only from `OBJECTS['row-figure']`, never from
hand-made figure shapes.

**The idea a child should get:** one woman starts waving, and the wave travels person to person down a line —
three plain figures raise an arm one after another, and finally the girl at the far end joins in. At the end the
whole line is waving together: not one person, not a few — everyone.

## Ideas
1. A woman in a suit raises one arm and waves while a girl opposite her waits with both arms down. The wave travels from figure to figure through simple cylinder figures standing between them, and each figure raises an arm as it arrives. The last thing seen is the woman, the girl, and each figure between them waving with an arm raised. Scores: instant 2, story 3, life 2, new 3, sense 3 = 13
2. Simple cylinder figures with disc heads stand in rows, each holding a thin pole with a disc flag lowered beside it. One by one, from the front row to the back, a figure lifts its pole until the flag stands tall. The last thing seen is a field of raised flags, one above each figure in each row. Scores: instant 2, story 3, life 1, new 3, sense 3 = 12
3. A boy stands on the left and a girl stands on the right while simple cylinder figures with disc heads roll in from behind, from the sides, and from in front. The figures take places between the boy and the girl and reach toward their neighbours until the gap closes. The last thing seen is a closed ring of figures facing inward with hands joined. Scores: instant 3, story 3, life 1, new 2, sense 2 = 11

**Pick: idea 1**

Settled: idea 1 (tested on a fresh model before the plan)

Payoff: 5.2: the girl's arm has been up since 4.9 and every arm in the line is raised, so the whole line is
waving together; the woman looks across the line at it.

**Child test:** a wave that starts with one person and ends with everybody in a line waving: everyone.

Verb: none

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `suitWoman`, `ADULT`, named `woman` | feet at (0.078, 0, 0.3), facing the learner (turn 0) the whole loop; `Idle` |
| the first figure | `row-figure` (object, `opts.colour` 0 = red), named `fig1` | bottom middle (0.46, 0, 0.5), facing the learner; its raised arm `fig1-arm` pivots at (0.57, 0.58, 0.5) |
| the second figure | `row-figure` (object, `opts.colour` 1 = blue), named `fig2` | bottom middle (0.68, 0, 0.5); arm `fig2-arm` pivots at (0.79, 0.58, 0.5) |
| the third figure | `row-figure` (object, `opts.colour` 2 = green), named `fig3` | bottom middle (0.92, 0, 0.5); arm `fig3-arm` pivots at (1.03, 0.58, 0.5) |
| the girl | `gal2`, `TEEN`, named `girl` | feet at (1.28, 0, 0.3), facing the learner (turn 0) the whole loop; `Idle` |
| each raised arm | a cylinder, radius 0.028u, length 0.38u, in its figure's colour (`fig1-arm` red, `fig2-arm` blue, `fig3-arm` green) | origin at the shoulder pivot above, built extending +y from the origin, so a roll of 180° points it straight down and a roll of 0° points it straight up |

The figures' left arms hang down as part of the `row-figure` object; only the right arm is animated. Everyone
stands on the ground line in one row, in the order woman, fig1, fig2, fig3, girl, left to right. The woman and
girl stand 0.3u toward the learner and the figures 0.5u toward the learner, so the people's hanging arms
never cut through a figure's body (checked: same-plane rows clip); the line still reads left to right.

## Timing (loop 8 s, `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

- All loop: the woman and the girl stand in `Idle` and call `alive`. The woman's right hand is raised from
  0.5 to 7.0 (target (0.16, 0.74, 0.40)); her left hand rests at (0.0, 0.50, 0.40) from 0.5 to 7.0. The
  girl's hands stay down until 4.5, then her right hand rises to (1.36, 0.67, 0.40) and her left to
  (1.19, 0.44, 0.36), held to 7.0. Both hands ease out over 0.4 s after 7.0, so the loop ends where it began.
- 0.9 to 1.9: the woman's arm is up; the first figure's arm stays down until 1.5, then rolls 180° to 0°
  (straight up) between 1.5 and 1.9. The woman looks at `fig1` from 1.0 to 4.2.
- 2.5 to 2.9: the second figure's arm rolls 180° to 0° (straight up).
- 3.5 to 3.9: the third figure's arm rolls 180° to 0° (straight up).
- 4.5 to 4.9: the girl's right hand eases up to its raised target; from 4.9 every person in the line has an
  arm raised. The girl looks at the woman from 4.9 to 7.0.
- 5.2 (payoff): the whole line waves together — the woman and girl hold their raised hands, all three
  figure arms stand straight up. Hold this until 7.0.
- 7.0 to 7.5: all three figure arms roll back to 180° (straight down) and the woman's and girl's hands ease
  down. By 7.5 everything is back at its t = 0 pose; 7.5 to 8.0 is the same quiet standing as the start.

## Code notes

Imports: `const { L, W, toWorld } = places(stage, group)` from `./helpers.js`; `actor` from `./model-kit.js`;
`OBJECTS` from `../pieces/objects/index.js`; `G`, `mesh`, `solid` from `../pieces/shape-kit.js`; `acts` from
`./timeline.js`; `inOut` also from `./timeline.js`; `between` and `clamp01` from `../pieces/util.js`.

```js
const woman = actor('suitWoman', ADULT * u); woman.group.userData.actorName = 'woman';
const girl = actor('gal2', TEEN * u); girl.group.userData.actorName = 'girl';
const COLOURS = [0xe23b3b, 0x2b7de0, 0x2fae4e];
const figs = [0.46, 0.68, 0.92].map((x, i) => {
  const f = OBJECTS['row-figure'](u, { colour: i }); f.name = `fig${i + 1}`; f.position.set(L(x, 0, 0.5)); group.add(f);
  const arm = mesh(G.cyl(0.028 * u, 0.028 * u, 0.38 * u, 0, 0.19 * u, 0), solid(COLOURS[i]));
  arm.name = `fig${i + 1}-arm`; arm.position.set(L(x + 0.11, 0.58, 0.5)); group.add(arm);
  return { f, arm };
});
```

- Every frame, in this order (pose and alive first, then the looks, then the hands last, then the arm rolls):

```js
woman.pose('Idle', t); woman.alive(v, { loop, look: womanLook, lookK: womanLookK });
girl.pose('Idle', t); girl.alive(v, { loop, look: girlLook, lookK: girlLookK });
```

`womanLook` / `girlLook` are the fixed `W(...)` points from the looks bullet below, `null` outside their
windows; `womanLookK` / `girlLookK` ease in and out over 0.4 s inside the windows. `group.updateWorldMatrix(true, true)` before any hand call that follows a look.
- Woman looks: `look: W(0.46, 0.45, 0.5)` (fig1, its middle), `lookK` easing in and out over 0.4 s inside 1.0 to
  4.2; else no look. Girl looks: `look: W(0.12, 0.82, 0.3)` (the woman's head), `lookK` easing in and out over
  0.4 s inside 4.9 to 7.0; else no look.
- Woman's hands: `woman.handTo('R', W(0.16, 0.74, 0.40), k)` and `woman.handTo('L', W(0.0, 0.50, 0.40), k)`
  with `k = inOut(v, 0.5, 0.4, 7.0, 0.4)` (1 from 0.9 to 7.0, eased out by 7.4). Girl's hands: same call with
  her targets, `k = inOut(v, 4.5, 0.4, 7.0, 0.4)`.
- Figure arms: `const up = clamp01(between(v, a, b) - between(v, 7.0, 7.5)); arm.rotation.z = (180 - 180 * up) * Math.PI / 180`
  where `(a, b)` is (1.5, 1.9), (2.5, 2.9) or (3.5, 3.9) for fig1/2/3: the arm rolls up over its 0.4 s, holds
  straight up, and rolls back down between 7.0 and 7.5, so it is down at t = 0 and at t = 8. Only z is used;
  the arm is a plain mesh, not a `solidProp`, so name it on the mesh itself.
- The `row-figure` object must be built so that its origin is its bottom middle, its head centre is at
  y 0.72u, and the right-arm shoulder point (x +0.11u, y 0.58u) is empty. The object task owns its shape;
  if the built object differs, the arm pivots above are the checked numbers and the object must match them.
- No `flies`, no `hidden`, no worn things, no particles: everyone is on the ground the whole loop.

## Goals and checks

`check_goals` with card w1202150, goals `plans/qwen/qplans/212-everyone/goals.json`, loop 8, after every
change. The rules for every card count too: arms come back before the loop ends, nobody stands frozen, and
the last seconds show the whole line waving.

## Lint notes

- big: the figures are 0.81u tall but only 0.27u wide, so their `big` goals ask 8, not 15; the two real
  people carry the size.
- flies: a `fig*-arm` at t = 0 sits inside its figure's (and, at the 0.22u spacing, the next figure's) layout
  box only because the box (0.27u wide) is wider than the real body cylinder (0.18u across) and neighbouring
  boxes overlap by 0.05u; the pivot is at the shoulder, x +0.11u, on the body's surface, and the arm hangs
  beside the body, not through it.
- unheld: the three `fig*-arm` cylinders are attached at their shoulder pivots and are never held by a hand;
  they carry `"flies": true` in the layout so the unheld rule (and the FLOATS ABOVE check, which a pivoted
  arm's free end would trip by design) does not fire on them.
- turns: the figure arms are tracked by their mesh names, so their `turns` goals ask 170° over each 0.4 s
  roll (the layout rolls them linearly from 180° to 0°).

## Commit

`みんな: a wave that travels down a line until everyone is waving (plan 212)`
