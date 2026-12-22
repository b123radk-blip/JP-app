# Cheat sheet: building a scene

Read this with every plan. The finished example to copy from is `src/effects/vignettes/q-pour.js` (注: a girl pours a jug
into a glass). It shows everything below in about 80 lines.

## Your tools (use them instead of guessing, and instead of pictures)

| Tool | Use it to | Time |
|---|---|---|
| `check_goals` | see which goals FAIL, with the measured numbers, plus faults over the whole loop | ~8 s |
| `measure` | get exact numbers: where a hand, head, foot or prop is at a moment, how big a model really is | ~6 s |
| `try_value` | try a change (exact old text -> new text) and see what it does to the goals, **without keeping it** | ~15 s |
| `motion` | the beat timeline (what moves when, which way, how far) and snaps (a part that jumps in one frame) | ~4 s |
| `seat` | what the learner sees, in numbers: where each thing shows on the picture, how big, overlaps, eyes really showing (rendered), rain spread, hand-to-prop gaps (`touches`) | ~5 s |
| `review_numbers` | all of the above in one text report (goals, motion, seat map, code check): read it before you report | ~30 s |

- Before changing a number to fix a FAIL, `measure` the two things the goal names at the failing moment. Then work out
  the change from the numbers. Don't guess.
- If you're not sure a change helps, `try_value` it first. When it helps, make the same edit with your edit tool.
- `try_value` only changes files under `src/` and `content/` and always puts the file back.
- Numbers are in u (the kanji's height): x from the kanji's right edge, y above the ground, z toward the viewer.
- Pictures are the last resort: every question about how the scene looks has a number in `seat` (skill
  `read-from-the-seat`). Open a picture only for a question no tool answers, and say which.
- `check_goals` also runs a code check of your scene (randomness, state between frames, beats past the loop, clips
  switched in one frame, u applied twice, props the goals name but the code doesn't): its ERRORs fail like goals.
- After building, run `motion` and hold its timeline against the plan's beat list, line by line. `check_goals` also
  fails on any snap ("moves smoothly"), and checks the plan's `moves` / `turns` / `still` goals.
- It also checks three realism rules on every card (skill `act-it-out`): nothing slides along the ground unless
  something moving pushes it from behind (heap pieces one by one), the hips or chest move when a hand moves a held
  thing far, and tool strokes come back. A plan with a `Verb:` line has that verb's goals too (`tilt`, `strokes`, `in`).

## A scene file

```js
// <what the scene shows, one line per beat with its seconds>
import * as THREE from 'three';
import { acts, timeline, bump, inOut, rand } from './timeline.js';
import { actor } from './model-kit.js';
import { between, places } from './helpers.js';
function myScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);   // plan points (below)
  const who = actor('gal2', 0.9 * u);              // ADULT 0.9, TEEN 0.75, KID 0.55 (q-common.js)
  group.add(who.group);
  const loop = 6;
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;   // pre: the strokes are still drawing
    const T = timeline(v, { lift: [0, 1.2], back: [4, 0.6] });         // each beat eases 0 -> 1
    who.pose('Idle', t);                           // ALWAYS first, every frame, before any gesture
    who.group.position.copy(L(1, 0, 0.05));        // a person's or prop's .position: L
    who.handTo('R', W(0.8, 0.5, 0.2), T.lift * (1 - T.back));   // a hand or a look: W
  } };
}
export const SCENES = { 'my-scene': myScene };
```

Rules: every frame is a pure function of t (no state, no `Math.random`). The end of the loop must look like its start.
Register the scene in `vignettes/index.js` and its catalog entry where the plan says.

## Two kinds of point (read this once; mixing them up is the costliest mistake there is)

The scene's group does not sit at the world's origin. `const { L, W, toWorld } = places(stage, group);` gives both:
- `L(x, y, z)`: a plan point in the scene. For every `.position` (people, props, rain).
- `W(x, y, z)`: the same place in the world. For everything a person does with it: `handTo`, `grip`, `point`, `write`, `look`.
- `toWorld(p)`: a scene point you already have (`umb.position`, a lerp of two `L` points), for a hand or a look.
`kit_try` has the same `L` and `W`. The code check fails a hand or look that gets an `L` point, and a `.lerp(point)` with no amount.

## People (model-kit.js): hands and looks take world points (`W`, `toWorld`, `a.at`, `a.local`)

- `a.pose(clip, t)` first. Each model has its own clips (docs/MODELS.md lists them; most people have `Idle`, `Walk`,
  `Run`, `SitDown`, `Victory`, `PickUp`). Use only a clip that row lists.
- Turn the whole person: `a.group.rotation.y` (0 faces the viewer; `-Math.PI / 2` faces left, toward the kanji).
- Alive: `a.alive(v, { loop, look: worldPoint, lookK })` right after `pose()` every frame (breath, weight shift, glances,
  head toward what matters). Nobody may stand frozen 1.5 s; elbows and necks must stay in a human range (motion check).
- Reach: `a.handTo('R', worldPoint, k)`. Point in the person's own frame: `a.local(x, y, z)` (in heights, x to its
  left, z to its front).
- Hold a thing: `a.grip('R', centre, toward, r, k)` then `a.hold(prop, 'R', group, r)` (skill `hold-a-prop`).
- Look at a FIXED point, not at a thing that goes quickly back and forth (a bar being rubbed, a saw): the middle of its path.
  A head that swings along fails the motion check ("heads stay steady").
- On the phone: `a.phoneAtEar('R', handset, group, k)` every frame, last: it lays the phone at the ear, turns it and puts the hand
  on it (set nothing else). Use the library's red `handset` (scale about 2), the person facing the learner; a smartphone at an
  ear vanishes behind the hand. Holding a phone by coordinates failed (it floated beside her head).
- Snow, rain, leaves, petals, wind (`import { weather } from './kit-weather.js'`): `const snow = weather('snow', u, { loop }); group.add(snow);
  snow.position.copy(L(0.65, 0, 0));`, then every frame `snow.step(v, { on: 1, cover: inOut(v, 1, 3, 7.2, 0.6) })` (`cover`: how much lies on
  the ground). Fills the whole scene, 2 draw calls, closes over the loop. The options (`w h d amount color`) as in the layout.
- Gestures (k from 0 to 1): `toMouth sip toEar cupEar shadeEyes wave point holdOut bow nod shake write`.
- Bend: `a.turn('Abdomen' | 'Torso' | 'Head', ax, ay, az)` (+ax tips forward).
- Body points: `a.at('mouth' | 'eyes' | 'earR' | 'chest' | 'lap' | 'over')`.

## Props

- `solidProp([[G.box(w, h, d, x, y, z), 0xcolor], [G.cyl(rTop, rBot, h, x, y, z), 0xcolor]], glow)` from
  `pieces/kit-rig.js` and `pieces/shape-kit.js`. Sizes are in world units, so multiply by u.
- **Anything worn on a head or face** (hat, cap, glasses, mask): load the skill `wear-on-head-or-face` first. Never
  size or place it by hand.
- **Name every prop the goals or the plan mention**: `glass.name = 'glass'`. Goals and `measure` find things by name;
  an unnamed thing shows up only as a colour.
- Effects that fly on purpose (stars, hearts, bursts): `burst(u)`, `stars(u)`, `heart(u)` from `pieces/kit-things.js`.
  Show one with `pop(mesh, k, x, y, z)` from `q-common.js`. Don't write your own fade or pop.
- Labels and speech: `label(u, text, bg)` and `speech(u, text)` from `q-common.js`.
- **Library objects** (the plan's objects.json; list in `src/effects/pieces/objects/library.json`): `import { OBJECTS }
  from '../pieces/objects/index.js'`, then `const shoe = OBJECTS['shoe3'](u * scale, opts)` (scale = the layout's, normally the library's `k`: real size beside people) once at setup: a finished
  Object3D resting on its origin, length along x, front +z, parts named. Put it in a Group, move and turn the Group as
  the layout's keys say; `.name` it as the goals do. Never draw your own version, never edit its file (an object task
  made and checked it). Its meshes count in the scene's draw calls (the catalog line).

## Timing helpers

`between(v, a, b)`: 0 before a, rising to 1 at b. `bump(v, at, dur)`: 0, then up to 1 and back down. `timeline(v,
{ beat: [at, dur, 'out'] })` for eased beats (`smooth`, `in`, `out`, `back`, `bounce`). From timeline.js too:
`inOut(v, at, dur, until, back)` (up, hold, back down before the loop ends) and `rand(i, k)` (a fixed random number per
thing i and use k). Switching clips: `a.poseBlend('Idle', t, 'Walk', tw, k)`, never a hard switch. Skill `animate-beats`.

## Skills (load one when its job comes up)

pi lists these skills with your tools; read a skill's SKILL.md when the plan names it (a `Skills:` line) or when its job
comes up. Each is short.

| Skill | When |
|---|---|
| `animate-beats` | every scene: beats -> timeline, the loop closing, clip changes, snaps, random-looking things |
| `fix-a-failing-goal` | any FAIL or whole-loop fault, every repair round |
| `hold-a-prop` | a hand on a thing: hold, carry, pour, drink, hand over |
| `wear-on-head-or-face` | a hat, cap, helmet, glasses or mask |
| `pose-a-person` | clips, reaching, bending, sitting, gestures; a pose that looks wrong |
| `act-it-out` | a person works with a thing (push, sweep, lift, hand over); a realism rule or a `tilt` / `strokes` / `in` goal fails |
| `read-from-the-seat` | how the scene reads, in numbers (`seat`); a `big`, `faces`, `visible`, `sees`, `apart` or `spread` goal fails |
