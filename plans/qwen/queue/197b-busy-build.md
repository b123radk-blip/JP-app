> **Build from Qwen's own plan** (planning task 197-plan-busy.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `phone`, `desk`, `wall-clock2`, `teacup3` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['phone'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Blind: plans/(?:qwen|haiku)/qplans/(?!197), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!197|019-boushi|examples|<), plans/qwen/objects/(?!197), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!busy\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: glimmer-basalt-mix
Card: w1519290
# Plan 197: 忙しい "busy; occupied" (card w1519290), new scene `q-busy`

Inspect: --loop 9

A new card, and a test of **too much at once**: one woman at a desk cannot stop for one thing, because
three things want her at the same time. This plan is in words, with **goals** in
`plans/qwen/qplans/197-busy/goals.json` and a checked **layout** in
`plans/qwen/qplans/197-busy/layout.json` (real models, `plan-check` run before writing this).
The objects are all from the library (`plans/qwen/qplans/197-busy/objects.json`): `phone`, `desk`,
`wall-clock2`, `teacup3`. The door leaf is the one exception: the library `door` is a single static
build, so the leaf is a made hinged shape in the layout (see "The people and things"). You write the
code; the plan gives the numbers.

**The idea a child should get:** a woman is writing at a desk when the phone rings and a friend waits
at the door, and a cup of tea sits steaming untouched. She leaves her writing, opens the door, and the
friend steps out — the one thing she manages — then she walks back to the desk and the phone is still
ringing. Three demands, one answered: she is busy. The thing everyone cares about is the door swinging
fully open with the friend in it, while the phone and the paper wait.

## Ideas

1. A woman at a desk writes while the phone rings; she grabs it with her free hand and talks while she keeps writing. Scores: instant 3, story 2, life 2, new 2, sense 3 = 12
2. [no person] A desk alone: the phone rings, the kettle steams, the clock hands spin, papers slide, but nobody comes. Scores: instant 1, story 1, life 1, new 3, sense 1 = 7
3. A friend waits at the door while the phone rings and tea waits; she leaves her writing, opens the door, and the friend steps out, then she walks back and the phone is still ringing. Scores: instant 3, story 2, life 3, new 3, sense 3 = 14

**Pick: idea 3**

Round 2 note: the judge scored idea 3 at 14 against idea 1 at 12, and faulted idea 3 for having no
payoff (she never opens the door). The fix is in the beats below: the door opens fully (70°), the
friend steps out and stands in the doorway for 0.8 s, and she waves at him. Pouring the tea and
answering the phone are deliberately *not* finished — that unfinished pair is the busy, next to the
one thing she did finish.

Payoff: 4.2: the door is fully open and the friend stands in the doorway, looking at her, while she
waves at him (wave 4.3-4.8, 0.1-0.6 s after the door opens). The open door and the friend stay on
screen until 5.0 (0.8 s, well over 0.4 s).

Child test: a woman rushing from her desk to open the door for a friend, with the phone still
ringing behind her, is what busy looks like.

Verb: none

Skills: animate-beats, pose-a-person, hold-a-prop, read-from-the-seat, fix-a-failing-goal

## Code

- `src/effects/vignettes/q-busy.js` is a stub: replace it with the scene `q-busy`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered and the card
  already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-busy': VM(...)`). Rewrite the description and
  models, and set the cost so the cost check passes (`phone` + `desk` + `wall-clock2` + `teacup3`
  draw calls, plus the door leaf, frame, paper, pen, knob and ring effects).
- Imports: `import * as THREE from 'three';` `import { acts, timeline, bump, inOut } from './timeline.js';`
  `import { actor } from './model-kit.js';` `import { places, between } from './helpers.js';`
  `import { OBJECTS } from '../pieces/objects/index.js';` `import { ADULT } from './q-common.js';`
  `const { L, W, toWorld } = places(stage, group);` (as in `q-light-weight.js`)
- Examples: `src/effects/vignettes/q-pour.js` (grip and hold), `docs/MODELS.md` for `gal2`'s and
  `guy2`'s clips (`Idle`, `Walk`: use `Idle` with `poseBlend` into `Walk` during the two walks, so
  the feet do not snap at the clip change; the layout keeps `Idle` because blockout clips switch hard).

## The people and things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | keys in the layout: desk at x 1.25, z -0.05, turned 90 (faces +x, toward the desk); door at x 1.22, z 0.08, turned -135 (faces the door and the friend) |
| the friend | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | in the doorway at x 0.88, z -0.30, turned 90 (faces +x, toward her); hidden [0, 3.4] and [5.0, 9] in the layout, steps forward from behind the leaf in the built scene |
| the desk | `desk` (`desk.name = 'desk'`), library object at scale 1 (`OBJECTS['desk'](u * 1)`) | bottom middle at x 1.70, z -0.08, front (+z) toward the learner; top at y 0.382 |
| the phone | `phone` (`phone.name = 'phone'`), library object at **scale 4** (`OBJECTS['phone'](u * 4)`) | on the desk top at x 1.82, z -0.16; see beats for its keys |
| the paper | `paper` (`paper.name = 'paper'`), plain white box 0.20 x 0.012 x 0.26 | on the desk top at x 1.40, z -0.05, bottom at y 0.382 |
| the pen | `pen` (`pen.name = 'pen'`), plain dark box 0.012 x 0.012 x 0.16 | lying on the paper at x 1.40, z -0.03, bottom at y 0.394 |
| the cup | `teacup` (`teacup.name = 'teacup'`), library object `teacup3` at **scale 3** (`OBJECTS['teacup3'](u * 3, { steam: 1 })`) | on the desk top at x 1.61, z 0.02, bottom at y 0.382 |
| the clock | `wall-clock2` (`clock.name = 'clock'`), library object at scale 1 | mounted on the wall at x 1.55, z -0.44, bottom at y 0.62, face (+z) toward the learner |
| the wall | `wall` (`wall.name = 'wall'`), plain box 1.70 x 1.25 x 0.06, muted blue-grey #7a8ba0, **built as two segments with a doorway gap x 0.90-1.34** (left segment centred x 0.55, width 0.70; right segment centred x 1.62, width 0.56), topped by a lintel from y 1.06 to the wall top over the gap | bottom middle at x 1.05, z -0.50 |
| the door | `door` (`door.name = 'door'`), made hinged leaf: `solidProp` of a warm-brown slab 0.44 x 1.06 x 0.04 with a pale inset panel 0.30 x 0.20 on its front and a gold knob 0.03 x 0.03 x 0.04 at its free end, built with its origin at the hinge, extending +x from the hinge (the layout's `make` code, exactly) | hinge at x 0.90, z -0.45; closed it reaches x 1.34; open it turns -70° about the hinge, swinging toward the learner |
| the knob | `knob` (`knob.name = 'knob'`), plain gold box 0.04 x 0.04 x 0.05 | on the leaf's front face at its free end: hinge + 0.44u along the leaf direction, plus 0.12u in z toward the learner (layout keys: (1.34, 0.55, -0.33) closed, (1.26, 0.55, -0.10) at 3.4, (1.05, 0.55, 0.083) open) |
| the frame | `door-frame` (plain cream box 0.06 x 1.12 x 0.08 at x 0.87, z -0.48), `door-frame-r` (same box at x 1.37, z -0.48) and `door-lintel` (plain cream box 0.62 x 0.06 x 0.08 at x 1.12, y 1.06, z -0.48) | static, on the wall |
| the doorway | `doorway` (`doorway.name = 'doorway'`), plain near-black box 0.50 x 1.06 x 0.02 | behind the leaf at x 1.12, z -0.48, so the dark opening shows when the leaf swings |

- The phone is shown at **4x** its real size and the cup at **3x** (their `objects.json` entries say
  why: all three demands must be spotted at a glance). Everything else is at real size beside the people.
- The woman stands beside the desk, not behind it, so the desk never hides her. Her left hand reaches
  the paper, her right hand grips the knob 0.12u proud of the leaf's front face, so the fist never
  sinks into the leaf.
- The desk, paper, pen, cup, clock, wall and frame stay put for the whole loop. Only the phone
  (ringing shake), the door, the knob, the two people and the ring marks move.

## Timing (loop 9 s; nothing moves while the strokes draw)

- 0 to 1.2: `Idle` plus `alive`. Left hand on the paper, writing (`a.write('L', W(1.40, 0.40, -0.05), k, v)`,
  k easing in over 0.4 s from 0.5, see "How the hands work"). Right hand rests. Phone silent on the
  desk, cup steaming, door shut, friend waiting behind the leaf.
- 1.2 to 2.2: **the phone rings.** The phone shakes side to side on the desk: its x goes
  1.82, 1.812, 1.828, 1.812, 1.828, 1.82 (keys every 0.2 s, no `flies` flag: it stays on the desk top).
  Two small white ring marks (`ring`, thin torus or arc, `userData.flies = true`) pop above it twice
  with `pop`. She looks at the phone (`looks` window [1.2, 2.2]). She does not pick it up.
- 2.2 to 3.0: **the door knocks.** The leaf shudders: turn 0, -3, 0, -3, 0 (keys at 1.4, 1.7, 2.0,
  2.3 in the layout; keep the shudder inside 1.4-2.3, before she walks). She turns toward the door
  and walks: `poseBlend` into `Walk` [2.2, 3.0], keys (1.25, -0.05, turn 90) to (1.22, 0.08, turn -135).
  Left hand leaves the paper at 2.2 (eases out over 0.4 s).
- 3.0 to 3.4: she takes the knob. `Idle` again. Right hand grips the knob's live point every frame
  (hinge + 0.44 along the leaf direction + 0.12 in z, through `toWorld`; see "How the hands work").
  The door stays shut while the hand arrives (ease-in 0.4 s).
- 3.4 to 4.2: **she opens the door.** The leaf's keys turn 0 to -70 (swing toward the learner),
  held until 4.8. The friend steps forward from behind the leaf into the doorway (z -0.38 to -0.30,
  keys [3.4, 4.2] in the built scene; the layout hides him until 3.4, which is the same moment).
- 4.2 to 5.0: **the payoff.** The door is fully open and the friend stands in the doorway, turned 90,
  looking at her. She looks at him and waves with her right hand (`a.wave('R', k)`, k up over
  [4.3, 4.8] and back down, over the knob grip — the wave is a gesture, the hand stays on the knob).
  The phone and paper wait untouched.
- 5.0 to 5.6: the friend steps back behind the leaf (z -0.30 to -0.38) and she pulls the door shut
  (-70 to 0, keys [4.8, 5.6]), still gripping the knob, which eases out over 0.4 s ending at 5.6.
- 5.6 to 6.6: `poseBlend` into `Walk` [5.6, 6.6], keys (1.22, 0.08, turn -135) back to (1.25, -0.05,
  turn 90), then `Idle`.
- 6.6 to 8.4: `Idle` plus `alive`. Left hand writes on the paper again (same point as 0-1.2, easing
  in over 0.4 s from 6.6, easing out ending at 8.4). **The phone rings again** (1.2-2.2 pattern
  shifted to [6.8, 7.8], ring marks twice). She looks at the phone [6.8, 7.8] but keeps writing:
  still busy. Cup still steaming, door shut.
- 8.4 to 9.0: both `Idle`, phone on the desk, door shut, friend behind the leaf, hands at rest, so
  the loop ends where it started.
- Every frame, in this order: `gal.pose(...)` and `guy.pose('Idle', t)`, then
  `gal.alive(v, { loop: 9, look: <world point>, lookK })` and `guy.alive(v, { loop: 9, look: <world point>, lookK })`,
  then the hand gestures above. The look point is the phone during [1.2, 2.2] and [6.8, 7.8], the
  friend during [4.0, 4.8] for her and [4.0, 5.2] for him, the paper otherwise. Nothing may stand
  frozen for 1.5 s.

## How the hands work

- **Left hand (writing):** two reaches, windows [0.5, 2.2] and [6.6, 8.4], both to
  `W(1.40, 0.40, -0.05)`: `a.write('L', W(1.40, 0.40, -0.05), k, v)` where k eases in over 0.4 s from
  each window's start and eases out over 0.4 s ending at each window's end. `write` wiggles the hand
  itself, so the hand stays over the paper during each window. No other left-hand reach.
- **Right hand:** one reach, window [3.0, 5.6], to the knob's live point every frame (computed from
  the leaf's current angle: `L(0.90, 0.55, -0.45)` plus 0.44 along the leaf's direction in x/z, plus
  0.12 in z, then `toWorld`). Eases in over 0.4 s from 3.0 and out over 0.4 s ending at 5.6. Never a
  fixed point while the leaf swings, and never the leaf's middle: the knob is thin and proud of the
  face. The wave [4.3, 4.8] is a gesture on top of this grip. No other right-hand reach.
- **Friend:** no hand reaches. He only steps and looks. Never put a hand on him.

## Goals and checks

- After every change: `check_goals` with card w1519290, goals `plans/qwen/qplans/197-busy/goals.json`, loop 9.
- The knob touches goal measures the right hand against the knob: if `touches` FAILs, `measure` the
  right hand and the knob at the failing moment and move the hand point out along +z (toward the
  learner) by the gap, never into the leaf.
- `clear: gal2` must pass for the whole loop. If the fist sinks into the leaf, move the knob point
  0.02u further out in +z and re-check.
- `visible: guy2` only matters while he is in the doorway [4.2, 4.8]; behind the leaf he is hidden on
  purpose. Do not chase visibility outside that window.
- Plan-check faults to expect and ignore (blockout artefacts, fixed by the built wall): `guy2` passes
  into the solid wall / frame / leaf / doorway while hidden or stepping — the built wall has a real
  doorway gap and he waits behind the leaf, not inside the wall; the frame and doorway are sunk into
  the wall because they are mounted on it; the `tea` part floats above the cup because it is steam;
  the knob is sunk into the door because it sits in the leaf's face.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-busy$"`. Then one full inspect run and
  look at it: `node scripts/inspect.mjs w1519290 --goals plans/qwen/qplans/197-busy/goals.json --loop 9
  --times 0.5,1.6,2.6,4.2,5.2,7.2 --out plans/qwen/renders/197-busy`. Then the orbit render:
  `node scripts/orbit.mjs w1519290 --times 1.6,4.2,7.2 --out plans/qwen/renders/197-busy.jpg`.
  Ask yourself: would a child see a woman with too much to do, who manages one thing and leaves the
  rest?

## Commit

`忙しい: she opens the door for a friend while the phone keeps ringing (plan 197)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.
