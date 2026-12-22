> **Build from Qwen's own plan** (planning task 218-plan-face.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `face-ball`, `face-eye`, `face-nose`, `face-mouth`, `face-ear` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['face-ball'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/218b-face-build.layout.json
Wait: 218b-face-build-obj-face-ball.md, 218b-face-build-obj-face-eye.md, 218b-face-build-obj-face-nose.md, 218b-face-build-obj-face-mouth.md, 218b-face-build-obj-face-ear.md
Blind: q-\w+-qp\.js, plans/qwen/\w+/(?!218)\d+b?-(?:plan-)?face
Reviewer: local
Model: glimmer-basalt-mix
Card: w1217730
# Plan 218: 顔 "face; visage" (card w1217730), scene `q-face` built new

Inspect: --loop 8

The word card is there. Write the body of the stub `src/effects/vignettes/q-face.js` (registered already, used by the
card). Its line in `src/effects/vcat-qw.js` (`'q-face': VM(1, ...)`): new description, models `[]`, and the cost **9**
(ball 1 + two eyes 2 + 2 + nose 1 + mouth 1 + two ears 1 + 1), so `check-piece-costs` passes. Goals:
`plans/qwen/qplans/218-face/goals.json`; the checked layout: `plans/qwen/qplans/218-face/layout.json` (the scene is
this layout, alive). Objects: `plans/qwen/qplans/218-face/objects.json` — all five are made by their own object tasks
before the build; use them with `OBJECTS[name](u)` at scale 1, never draw your own version. Read
`plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a blank yellow ball floats in the middle. One after another, parts fly in and stick
on its front: an eye, a second eye, a nose, a wide red mouth, an ear at each side. It blinks, smiles wider and winks.
That is a face.

## Ideas
1. A huge plain yellow ball floats in the middle, blank. One after another things fly in and stick to its front: a big round eye, a second eye, a nose, a wide red mouth, two ears at the sides. Then it blinks, smiles wider and winks at us. Staging: the ball 0.7 wide and facing us straight on, each part 0.12 or more and dark against the yellow, nothing else in the scene, no body and no person; the last two seconds are the finished, smiling, blinking round head. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
2. A girl stands holding a big round mirror beside her at the height of her head. The mirror is empty at first; then two eyes, a nose and a mouth appear in it one by one, large, and the mirror smiles; she points at each part of her own head as it appears. Staging: the mirror 0.6 wide and turned to us, twice as big as her head, its parts bold and simple; she stands left of it, turned to us; it ends with the big smiling mirror picture and her pointing at her own nose. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
3. A snowman's big white head sits in the middle, bare. A child walks up beside it and puts on a black eye, another black eye, an orange carrot nose and a row of black dots for a mouth, stepping back after each; at the end the head looks out at us, smiling, and turns left and right. Staging: only the head (0.65 wide) on the ground, no body, facing us; the child on the right, never in front of it; the last two seconds show nothing but the finished head and the child beside it. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12

**Pick: idea 1**

Settled: idea 1 (tested on a fresh model before the plan)

Payoff: 6.0: the mouth smiles wider; at 6.2 both eyes blink together, and at 6.9 the right eye winks alone.

**Child test:** a blank ball that grows two eyes, a nose, a mouth and two ears, then blinks and smiles: that is a face.

Verb: none

Skills: animate-beats

## The people and the things (u: x from the kanji's right edge, y up, z toward the learner)

No people, no hands. Every object rests on its origin (bottom at the origin, centred in x and z, front toward +z), so
a position below is the object's `group.position` via `L(x, y, z)` — the bottom middle, exactly as the layout keys say.

| Thing | Object / name | Resting place (bottom middle) | Colour / size |
|---|---|---|---|
| the ball | `face-ball`, `ball.name = 'ball'` | (0.7, 0.2, 0.1), all loop, turn 0 | yellow #ffcf3d, 0.7 x 0.7 x 0.7 |
| the left eye | `face-eye`, `eyeL.name = 'eyeL'` | (0.52, 0.595, 0.42) | white dome, dark pupil, 0.17 x 0.17 x 0.09 |
| the right eye | `face-eye`, `eyeR.name = 'eyeR'` | (0.88, 0.595, 0.42) | white dome, dark pupil, 0.17 x 0.17 x 0.09 |
| the nose | `face-nose`, `nose.name = 'nose'` | (0.7, 0.45, 0.512) | brown #3a2418, 0.16 x 0.14 x 0.11 |
| the mouth | `face-mouth`, `mouth.name = 'mouth'` | (0.7, 0.34, 0.46) | red #b02020 arc, 0.32 x 0.16 x 0.10 |
| the left ear | `face-ear`, `earL.name = 'earL'` | (0.3, 0.44, 0.3) | brown #2b1c12, 0.24 x 0.22 x 0.11 |
| the right ear | `face-ear`, `earR.name = 'earR'` | (1.14, 0.44, 0.32) | brown #2b1c12, 0.24 x 0.22 x 0.11 |

The ball floats 0.2u above the ground line on purpose, and every part flies in through the air: set
`userData.flies = true` on every mesh of all seven (traverse once at setup). The features sit half-buried in the
ball's front: the eyes' backs reach into the ball, the nose and mouth fronts stand proud of it, the ears touch it at
their inner edge and stick out past its sides. Nothing else is in the scene.

## Timing (loop 8 s, `const A = acts(ctx, t, loop)`, `v` = seconds into the loop)

While the strokes are still drawing (`v < 0`): only the ball shows. Each part is hidden until 0.02 s before its
flight, flies straight from its start place to its resting place over its flight (ease `out`), stays, and is hidden
again from 7.7 to 8.0 (the loop ends blank, as it began). Hidden windows are inclusive at both ends, exactly as
below — do not shift them.

- Ball: (0.7, 0.2, 0.1) all loop. No motion.
- 0.0 to 1.0: ball alone, blank.
- **Left eye:** start (0.15, 0.765, 0.6), flies in 1.0 to 1.4 to (0.52, 0.595, 0.42). Hidden 0.0-0.98, 6.2-6.4
  (the blink), 7.7-8.0.
- **Right eye:** start (1.25, 0.765, 0.6), flies in 1.8 to 2.2 to (0.88, 0.595, 0.42). Hidden 0.0-1.78, 6.2-6.4
  (the blink), 6.9-7.1 (the wink), 7.7-8.0.
- **Nose:** start (0.7, 0.03, 0.742), flies up 2.6 to 3.0 to (0.7, 0.45, 0.512). Hidden 0.0-2.58, 7.7-8.0.
- **Mouth:** start (0.7, 1.07, 0.65), flies down 3.4 to 3.8 to (0.7, 0.34, 0.46). Hidden 0.0-3.38, 7.7-8.0.
- **Left ear:** start (0.08, 0.44, 0.55), flies in 4.2 to 4.6 to (0.3, 0.44, 0.3). Hidden 0.0-4.18, 7.7-8.0.
- **Right ear:** start (1.34, 0.44, 0.55), flies in 4.8 to 5.2 to (1.14, 0.44, 0.32). Hidden 0.0-4.78, 7.7-8.0.
- 5.2 to 6.0: the finished face, still.
- 6.0 to 6.2: the mouth grows wider (scale x 1.15, eased in over 0.2 s); it stays wide until 7.5, then eases back to
  scale 1 by 7.7. 6.2 to 6.4: both eyes hidden (blink). 6.9 to 7.1: the right eye alone hidden (wink).
- 7.7 to 8.0: every part hidden; only the blank ball, as at the start.

## Code notes

```js
import * as THREE from 'three';
import { acts, timeline } from './timeline.js';
import { places } from './helpers.js';
import { OBJECTS } from '../pieces/objects/index.js';
function faceScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const mk = (name, obj) => { const p = OBJECTS[obj](u); p.name = name; p.traverse((m) => { if (m.isMesh) m.userData.flies = true; }); group.add(p); return p; };
  const ball = mk('ball', 'face-ball'), eyeL = mk('eyeL', 'face-eye'), eyeR = mk('eyeR', 'face-eye');
  const nose = mk('nose', 'face-nose'), mouth = mk('mouth', 'face-mouth');
  const earL = mk('earL', 'face-ear'), earR = mk('earR', 'face-ear');
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.v < 0 ? -1 : A.v;
    const T = timeline(v, { eyeL: [1.0, 0.4, 'out'], eyeR: [1.8, 0.4, 'out'], nose: [2.6, 0.4, 'out'], mouth: [3.4, 0.4, 'out'], earL: [4.2, 0.4, 'out'], earR: [4.8, 0.4, 'out'] });
    ball.position.copy(L(0.7, 0.2, 0.1));
    // each part: hidden outside its windows, else lerpVectors between its start and resting L points by its beat
    // e.g. eyeL.position.lerpVectors(L(0.15, 0.765, 0.6), L(0.52, 0.595, 0.42), T.eyeL); eyeL.visible = v >= 0.98 && !((v >= 6.2 && v <= 6.4) || v >= 7.7);
    // mouth: mouth.scale.x = 1 + 0.15 * inOut(v, 6.0, 0.2, 7.5, 0.2)  (import inOut from './timeline.js')
  } };
}
export const SCENES = { 'q-face': faceScene };
```

- One way only: the `lerpVectors` + `timeline` beats above, with the hidden windows copied exactly. No `Math.random`,
  no state between frames, no clip switches (there are no people).
- The mouth's widening is a scale on the mouth only, from 6.0 to 7.7 as above; do not move any part for it.
- The blink and the wink are `visible = false` in their windows, nothing more — the layout passed with exactly that.

## Goals and checks

`check_goals` with card w1217730, goals `plans/qwen/qplans/218-face/goals.json`, loop 8, after every change. The
layout passed plan-check 31 of 31 with no faults and no snaps; the built scene must match it.

## Lint notes

- flies: the ball floats 0.2u above the ground line and every part flies in through the air; that is the staging, not a fault.
- idle: from 5.2 the face is finished and stays on screen (the settled ending); the mouth widens at 6.0, both eyes blink at 6.2 and the right eye winks at 6.9, so the last seconds are the payoff, not rest.
- words: the remaining mustHave lines describe orientation (+z front, back flatter than front) with the size already given in the first line of each object.
- big: the nose and the ears are partly buried in the ball, so only their fronts show; their big goals still pass on the layout (nose 10.5%, ears 15-18.6%).

## Commit

`顔: a blank yellow ball grows a smiling face (plan 218)`

## Notes from the face-ball check

- "plain yellow surface" does not show from the card view, only three-quarter. If the scene depends on it, turn or tilt the face-ball so that side faces the learner.
## Notes from the face-eye check

- "has what a real one doesn't: tiny pale-blue ball on the upper-left edge of the black part" is not right on it yet: don't build the action on that part.
## Notes from the face-nose check

- alone, a fresh model did not recognise the face-nose (it said: looks like something else: first glance is a dark brown ball with a tan patch and two black ovals, not a plain brown bump): what happens in the scene must make clear what it is.
- "has what a real one doesn't: tan patch" is not right on it yet: don't build the action on that part.
- "has what a real one doesn't: two black ovals" is not right on it yet: don't build the action on that part.

## Notes from the real objects

The plan was measured with plain boxes. With the real objects in their places these goals miss; move, turn or scale
things a little so the built scene meets them:

- the nose shows big (t+3 to t+7.65): fails at t+3 to t+7.65 of 36 moments; t+3: shows 7.69% as big as the kanji (needs ≥ 8) [41/533 pixels]; t+3.75: shows 7.13% as big as the kanji (needs ≥ 8) [38/533 pixels]; t+3.7750000000000004: shows 7.32% as big as the kanji (needs ≥ 8) [39/533 pixels]
