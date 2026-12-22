> **Build this plan** exactly as written, from the plan alone. Do not look at any other plan, report or loop record for this card.

> **Objects:** `handset`, `folder` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['folder'](u, opts)`.

# Plan 201: 忙しい "busy; occupied" (card w1519290), scene `q-busy` built new

Card: w1519290
Model: glimmer-basalt-mix
Reviewer: local
Inspect: --loop 8

The word card is there. Write the body of the stub `src/effects/vignettes/q-busy.js` (an older scene was turned down:
the phone floated beside her head, the letters were in the child's face, the floor pile hung in the air: do none of
that). It is registered already. Its line in `src/effects/vcat-qw.js` (`'q-busy': VM(...)`): new description, models
`['gal2', 'guy2']`, and the cost so `check-piece-costs` passes. Goals: `plans/qwen/qplans/201-busy/goals.json`; the checked
layout: `plans/qwen/qplans/201-busy/layout.json` (the scene is this layout, alive). Read `plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** everybody wants something from her at the same time. The phone is at her ear, file after
file lands on the stack on her other arm, and a small boy keeps pulling at her shirt. She has no free hand and no time to
look at anyone for long. At the end sweat flies off her head: too much at once. That is busy.

## Ideas
1. A woman holds a red phone to one ear and a file of work on the other arm; more files drop onto the stack while a small boy pulls at her shirt; she looks from one to the other, and at the end sweat flies off her shaking head. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A desk telephone rings and jumps while files drop round it into a stack that grows past it and nobody comes. Scores: instant 1, story 2, life 1, new 2, sense 2 = 8
3. A cook stirs one pot while a second boils over and a third starts to smoke; he runs from one to the next. Scores: instant 2, story 3, life 2, new 2, sense 3 = 12

**Pick: idea 1**

Payoff: 5.4: the fourth file lands on top while the boy pulls hardest; from 5.5 sweat flies off her head and she shakes it.

**Child test:** a phone, a stack of work and a pulling child all at once, and one person in the middle: she is busy.

Verb: none

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2`, `ADULT` | feet at (0.62, 0, 0), facing the learner (turn 0) the whole loop |
| the boy | `guy2`, `KID` | feet at (0.372, 0, 0.155), turn 65 (toward her), on her phone side, away from the files |
| the phone | `handset` (library, scale 2.2), `handset.name = 'handset'` | at her RIGHT ear all loop: `a.phoneAtEar` places it and the hand |
| the files | `folder` (library, scale 1.15), named `file0` to `file4`, `opts.colour` 2, 1, 0, 3, 4 | `file0` lies on her left forearm all loop: bottom middle (0.84, 0.44, 0.17); each next one lies 0.0391 higher |
| the sweat | `sweat`: four light blue drops (0x8fe0ff) in a fan over her head | only from 5.45 to 6.8 |

Nothing lies on the floor and nothing stands in front of a face.

## Timing (loop 8 s, `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

- All loop: the phone at her right ear, her left palm under `file0`. She never lets go of either.
- 0.0 to 0.8: she talks on the phone, looking at the learner's side; the boy looks up at her.
- 0.5 to 1.9: **first pull.** The boy's left hand goes to her shirt (there by 0.9), pulls it a little toward him three
  times, lets go. 1.0 to 1.4: `file1` drops from (0.852, 1.3, 0.17) onto the stack; her arm dips 0.012u as it lands. 0.8 to
  1.9: she glances down to his side.
- 2.5 to 2.9: `file2` drops; 2.5 to 3.4 she looks at it. No time for the boy.
- 3.1 to 4.4: **second pull.** 3.9 to 4.3: `file3` drops. 3.4 to 4.3: she glances to the boy's side.
- 5.0 to 6.6: **third pull**, bigger. 5.0 to 5.4: `file4` drops, the stack is as high as her chin. 4.7 to 5.6: she looks at it.
- 5.45 to 6.8: **the payoff.** Two puffs of sweat fly off her head (5.45 to 6.1, 6.15 to 6.8) and she shakes her head
  quickly, small (three times, about 10 degrees each way), the phone staying at her ear.
- 6.9 to 7.5: the files shrink away, top first (`file4` 6.9, `file3` 7.05, `file2` 7.2, `file1` 7.35, each in 0.15 s, scale
  to 0 then `visible = false`). `file0` stays: the loop ends where it began.

## Code notes

Order every frame: both `pose('Idle', t)`; both `alive(...)`; turns of her body and head; `group.updateWorldMatrix(true, true)`;
then the phone, the files, her left hand, the boy's hand (hands last: they start from where the body is).

```js
const who = actor('gal2', ADULT * u), kid = actor('guy2', KID * u);
const handset = OBJECTS['handset'](u); handset.name = 'handset'; handset.scale.setScalar(2.2); group.add(handset);
const file = [2, 1, 0, 3, 4].map((colour, i) => { const f = OBJECTS['folder'](u, { colour }); f.name = `file${i}`; f.scale.setScalar(1.15); group.add(f); return f; });
// every frame, after the turns:
who.phoneAtEar('R', handset, group, 1);                              // the phone's place, its turn and the hand on it
who.grip('L', W(0.81, 0.44 - dip, 0.17), new THREE.Vector3(0, 1, 0), 0.001 * u, 1);   // palm up under the bottom file
```

- Both people, every frame, right after their pose: `who.alive(v, { loop, look, lookK })`, `kid.alive(v, { loop, look, lookK })`.
- Never set the phone's position yourself and never send the right hand anywhere: `phoneAtEar` does both.
- `alive`: her looks are fixed points, never a moving file: to the boy's side `W(0.45, 0.3, 0.55)` (0.8-1.9, 3.4-4.3,
  5.6-6.4), to the stack `W(0.84, 0.6, 0.17)` (2.5-3.4, 4.7-5.6), `lookK` easing in and out over 0.4 s inside each window; else no
  look. The boy: `look: who.at('eyes')`, `lookK` 1 from 0.3 to 7, eased.
- The boy's hand: `kid.handTo('L', W(0.525 - pull, 0.375, 0.135), k)` with `k` easing in and out over 0.4 s inside each window
  and `pull = 0.02 * (0.5 - 0.5 * Math.cos(...))`, three pulls per window. With each pull she sways a hair to him:
  `who.turn('Torso', 0, 0, 0.03 * pullAmount)`.
- A falling file: `y` from 1.3 to its place with `k * k`, `userData.flies = true` only while it falls (a - 0.05 to b), hidden before
  a - 0.02. Resting x offsets 0.012, -0.012, 0.01, -0.008 and turns 6, -7, 5, -6 degrees, so the stack looks real; no gap between files.
- `dip`: 0.012u, a `bump` of 0.3 s at each landing (1.4, 2.9, 4.3, 5.4), taken off the height of her hand and of every resting file.
- The head shake: `who.turn('Head', 0, 0.17 * Math.sin((v - 5.5) * 2 * Math.PI * 2.5) * inOut(v, 5.5, 0.2, 6.5, 0.2), 0)`, before `phoneAtEar`.
- The sweat: one `many()` or four small stretched spheres (0.022u, stretched 1.5 along y), starting at the top of her hair
  (y 0.93), flying 0.07 up and outward in each puff, growing in 0.1 s and shrinking at the end; `sweat.name = 'sweat'`, `userData.flies = true`.

## Goals and checks

`check_goals` with card w1519290, goals `plans/qwen/qplans/201-busy/goals.json`, loop 8, after every change. The rules for every card
count too: the phone at the ear and in a hand, nothing in a face, stacked things touching, no head swinging after a moving thing.

## Lint notes

- big: the phone, one file and the sweat are small things on a person; the picture questions check that they read.
- flies: a file is in the air only while it drops; the sweat is in the air on purpose.
- file1 to file4 rest exactly on the file under them (0.0391u apart): touching is meant.

## Commit

`忙しい: phone, files and a pulling child all at once (plan 201)`
