> **Build from Qwen's own plan** (planning task 139-plan-sanpo.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `bench`, `potted-flower` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['bench'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 139: 散歩 "walk; stroll" (card w1303620), new scene `q-stroll`

Card: w1303620
Model: basalt
Reviewer: local
Inspect: --loop 8

A new word card: 散歩 (さんぽ), "walk; stroll". This plan is in words, with **goals** in
`plans/qwen/qplans/139-sanpo/goals.json`, the checked blockout in `plans/qwen/qplans/139-sanpo/layout.json` and the
objects in `plans/qwen/qplans/139-sanpo/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers. The layout is already measured with the real
models (`plan_check`: 21 of 21 goals PASS, no faults, no snaps); the two picture questions are checked once built.

**The idea a child should get:** a garden path in the sun. A woman in a light coat takes a **slow walk** along the path
with her **shiba** trotting a step beside her; she is unhurried, she looks around and down at the dog. At the far end
she **stops by the park bench**, turns to the learner, and looks down at the dog — and the dog **drops its head and
sniffs the path** beside her feet. Then she turns and strolls back the way she came, and the loop starts over. What
everyone sees is a person **walking slowly along a path with a dog** — that *is* 散歩.

## Ideas

1. A woman strolls slowly along a garden path with her shiba trotting beside her, stops by the park bench, looks down
   at the dog, and the dog drops its head to sniff the path; then she strolls back. Scores: instant 3, story 3, life 3,
   new 2, sense 3 = 14
2. [no person] A shiba trots alone along a garden path past a park bench, stops at a flower pot to sniff it, its tail up,
   and trots on to the end of the path. Scores: instant 2, story 2, life 3, new 3, sense 3 = 13
3. A grandfather walks slowly along the path leaning on a cane, resting his free hand on the bench's back as he looks
   back the way he came. Scores: instant 3, story 2, life 2, new 3, sense 3 = 13

**Pick: idea 1**

Payoff: 3.9 s: she has stopped at the far end of the path, turned to face the learner and looks down at the dog;
0.3 s later (4.2 s) the dog answers by dropping its head and sniffing the path, and that sniffed pose stays on screen
from 4.2 s to 4.7 s (0.5 s, inside the loop), so the meaning (a stroll, unhurried, with the dog) lands from 3.9 s to
4.7 s and the walking itself has been on screen since 1.3 s.

Child test, one sentence: what is on screen *is* the meaning — a woman walking slowly along a garden path with a dog
beside her, stopping to let it sniff, and walking back.

**Verb:** none. Nothing in `plans/qwen/verbs/index.json` fits this card: nothing is swept, handed over, worn, unlocked,
leapt at or eaten here — 散歩 is a slow walk along a path, so no template's goals apply and this plan writes its own
motion goals (`moves` for the two strolls, `still` for the stop, `turns` for the turn onto the path).

Skills: pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-stroll.js` is a stub: replace it with the scene `q-stroll`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": {"type": "q-stroll"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-stroll': VM(...)`): keep the type, list the models (`['gal2',
  'shiba']`) and set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the dog `pdc('shiba')`, the
  bench `pdc('bench')`, the flower pot `pdc('potted-flower')`, and the path, grass, bush, post and lamp are about
  `pdc(5)`. Nothing else in the scene is drawn.
- Imports (every helper, with its file): `actor`, `createModel` from `./model-kit.js` / `../models.js`; `ADULT` from
  `./q-common.js`; `acts`, `timeline`, `inOut`, `between` from `./timeline.js`; `THREE` from `three`; `G` from
  `../pieces/shape-kit.js`, `solidProp` from `../pieces/kit-rig.js`; `OBJECTS` from `../pieces/objects/index.js`.
- **The ground and the path** (world positions, u; all flat, tops on the ground line so nobody floats or sinks):
  `grass` a solidProp box 1.35 x 0.03 x 0.55 whose **bottom** is at y −0.03 at (0.72, −0.03, −0.18), 0x6ab04c, with
  `grass.name = 'grass'`; `path` a solidProp box 1.15 x 0.02 x 0.36 whose bottom is at y −0.02 at (0.72, −0.02, 0.32),
  sandy 0xd8c8a0, with `path.name = 'path'`. They are flat strips with their tops on
  the kanji's ground line, deliberately **not** tilted: the learner looks down on them enough to see the path's top,
  and a tilted strip sank its far edge below the ground line (the blockout measured that fault). Beside the path stand
  `bush` (box 0.34 x 0.26 x 0.26 at (0.26, 0, −0.24), 0x4f8a46), `post` (cylinder r 0.025, 0.62 tall at (0.12, 0,
  −0.02), 0x5a5f66) and `lamp` (ball r 0.06 at (0.12, 0.62, −0.02), 0xffe9a0) — the path's lamp and hedge, all resting
  on the grass.
- **The bench** is the library object at its real size: `const bench = OBJECTS['bench'](u * 1); bench.name = 'bench';`
  at (1.02, 0, −0.30) on the grass behind the path, facing the learner (turn 0). It stands still all loop.
- **The flower pot** is the library object at its real size: `const flower = OBJECTS['potted-flower'](u * 1);
  flower.name = 'flower';` at (1.24, 0, −0.02), resting on the grass at the path's far end. It stands still all loop.
- **The woman**: `const who = actor('gal2', ADULT * u);` — measured in the blockout: 0.37 wide x 0.93 tall facing the
  learner, hips y 0.27, shoulders 0.55, arm 0.28. She carries nothing and reaches for nothing: her arms swing with the
  Walk clip and hang in Idle, so **no `grip`, no `handTo`** anywhere in this scene.
- **The dog**: `const dog = createModel('shiba', { height: 0.30 * u });` (a shiba at 0.30u is about half the woman's
  height, the way a real one is beside a person; `q-animals2.js` uses 0.38 to 0.42u for the same model). It is only
  posed with clips and turned: no gestures.
- **Every frame is a pure function of t.** Right after each `pose()` call, keep both alive:
  `who.alive(v, { loop: 8, seed: 5, look: dogPoint, lookK: glanceK })` and `dog.alive(v, { loop: 8, seed: 9,
  glanceK: 0 })`, where `dogPoint` is the dog's live head height `(dogGroup.position.x, floor + 0.24 * u,
  dogGroup.position.z)` (a world point, recomputed every frame) and `glanceK = Math.min(1, inOut(v, 0.1, 0.3, 0.7,
  0.3) + inOut(v, 3.85, 0.3, 4.45, 0.3))` — the two glances at the dog (the `looks` goals). `glanceK: 0` on the dog
  keeps its eyes from wandering so its sniff reads as the dog's own act.
- **The clips blend, never switch** (a hard Idle/Walk cut jumps a foot 0.2u in one frame; the motion check fails it —
  the blockout plays Idle only for exactly this reason, so its leg motion is not what the built scene shows):
  - the woman: `const wk = Math.min(1, inOut(v, 1.0, 0.3, 3.4, 0.3) + inOut(v, 4.8, 0.3, 7.0, 0.3));` then
    `who.poseBlend('Idle', t, 'Walk', 0.3, wk)` (0.3 s of blend each way: walking 1.3 to 3.4 and 5.1 to 7.0).
  - the dog: `const dk = Math.min(1, inOut(v, 1.1, 0.3, 3.5, 0.3) + inOut(v, 4.9, 0.3, 7.0, 0.3));` and
    `const sn = inOut(v, 4.2, 0.3, 4.7, 0.2);` then, because the two never overlap in time, one blend:
    `dog.poseBlend('Idle', t, dk > 0.5 ? 'Walk' : 'Idle_2_HeadLow', 0.3, Math.max(dk, sn))` — while it walks (dk 1)
    it is `Walk`, and while it stands still it eases from `Idle` into `Idle_2_HeadLow` (its head down, sniffing) from
    4.2 s and back to `Idle` from 4.7 s (sn).
- **Positions and turns are pure functions of t** from the beat table below; the numbers are the blockout's keys
  (`layout.json`), straight-line moves between them:
  `who.group.position.set(x, floor, 0.30 * u)`, `who.group.rotation.y = turn * Math.PI / 180`, and the same for the dog
  at z 0.62 * u. (x in u from the kanji's right edge; 0° faces the learner, 90° faces +x.)

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`) | feet on the path (z 0.30): x 0.45 at rest and at the far end x 0.98; turned 0° at rest, 90° walking right, −90° walking back |
| the dog | `shiba` at 0.30u (`createModel('shiba', { height: 0.30 * u })`) | on the grass in front of the path (z 0.62), a step ahead of her on her right: x 0.67 at rest, 1.10 at the far end; 0° at rest, ±90° walking |
| the path | `path` | flat sandy strip 1.15 x 0.36, top on the ground line, centre (0.72, 0.32) |
| the grass | `grass` | flat green strip 1.35 x 0.55 behind and around the path, centre (0.72, −0.18) |
| the bench | `bench` — the library `bench` object, real size (0.79 x 0.45 x 0.26), facing the learner | (1.02, 0, −0.30), on the grass behind the path: where the stroll stops |
| the flower pot | `flower` — the library `potted-flower` object, real size (0.09 x 0.23 x 0.09) | (1.24, 0, −0.02), at the path's far end |
| the hedge and the lamp | `bush`, `post`, `lamp` | (0.26, 0, −0.24), (0.12, 0, −0.02) and (0.12, 0.62, −0.02): the path's edge, behind her start |

Both of them show the whole loop: the woman 62 to 70% as big as the kanji and 92 to 99% visible, the dog 11 to 16% and
100% visible, measured at 35 moments of the loop (`plan_check`).

## Timing (loop 8 s; nothing moves while the strokes draw)

- **0.0 to 0.9 — rest, then the glance at the dog**: both `Idle` at their places, she faces the learner, the dog stands
  beside her on her right. From 0.1 her head eases down toward the dog (glance 1: 0.1 to 1.0, fully turned 0.4 to 0.7 —
  the `looks` goal window is 0.45 to 0.65).
- **0.9 to 1.3 — she turns onto the path**: her turn eases 0° → 90° (facing +x, along the path); the Walk clip blends
  in from 1.0 over 0.3 s. This 90° turn is the `turns` goal (0.9 to 1.3).
- **1.3 to 3.4 — the stroll away from the kanji**: she walks x 0.45 → 0.98 on the path at z 0.30, turned 90°; the dog
  trots with her x 0.67 → 1.10 at z 0.62 (its Walk clip blends in from 1.1). Measured: she moves right 0.53u, the dog
  0.43u in that window — the two `moves` goals.
- **3.4 to 3.9 — she stops by the bench**: her turn eases 90° → 0° (she faces the learner, the bench behind her), the
  Walk clip blends back out from 3.4 over 0.3 s; the dog stops too (its walk blend out from 3.5). She is still by 4.0:
  the `still` goals (4.0 to 4.7, at most 0.05u and 5°; measured 0u).
- **3.9 — the payoff**: she looks down at the dog (glance 2: 3.85 to 4.75, fully turned 4.15 to 4.45 — the goal window
  is 4.2 to 4.5). **0.3 s later, at 4.2, the dog drops its head and sniffs the path** (`Idle_2_HeadLow` blended in over
  0.3 s), and it stays sniffing until 4.7.
- **4.7 to 5.1 — she turns to go back**: the sniff eases out from 4.7 (0.2 s), her turn eases 0° → −90°, the Walk clip
  blends back in from 4.8 over 0.3 s; the dog turns −90° and walks from 4.9.
- **5.1 to 7.0 — the stroll back**: she walks x 0.98 → 0.45 turned −90° (left, toward the kanji; measured 0.53u — the
  `moves` goal); the dog trots x 1.10 → 0.67 behind her on her right, so the pair never swaps sides and no arm meets
  the dog's tail.
- **7.0 to 7.4 — she settles**: her turn eases −90° → 0° and the dog's −90° → 0°, both clips blending back to `Idle`
  (the woman's from 7.0 over 0.3 s, the dog's from 7.0).
- **7.4 to 8.0 — rest**: both `Idle` at their starting places and turns, so the loop ends exactly where it started
  (place, turn, clip, path, bench, flower all back at t = 0). The quiet run at the seam is 0.6 s + 0.9 s = 1.5 s, and
  `alive` breathes through all of it.

## Goals and checks

- After every change: `check_goals` with card w1303620, goals `plans/qwen/qplans/139-sanpo/goals.json`, loop 8.
- The layout is already checked: `node scripts/plan-check.mjs w1303620 plans/qwen/qplans/139-sanpo/layout.json --goals
  plans/qwen/qplans/139-sanpo/goals.json --times 0.6,2.4,4.3` → **21 of 21 PASS, no measured faults, no snaps**. Run it
  again after any change to the layout or the goals.
- There are **no reach goals** on purpose: nobody holds or touches anything in this scene, so the only hand check is
  `clear` ("nothing passes through the woman", whole loop) — the dog walks 0.32u in front of her on the learner's side
  (z 0.62 against her 0.30) and the blockout measured her nearest hand 0.08u from the dog at the closest moment
  without a fault. If the built scene shows her hand inside the dog, move the dog to z 0.66 (its box is only 0.1 deep
  sideways) rather than shortening her stride.
- The two `looks` goals start 0.35 s and 0.35 s after their glance windows open (the head eases in over 0.3 s) and end
  before they ease out: at the window's edge the head is still turning and measures 33 to 36° off, which is why the
  goals sit inside the fully-turned part (0.45 to 0.65 and 4.2 to 4.5).
- `visible: bench` asks 50%, not 60: the bench (0.45 tall) stands behind a 0.93-tall woman who stops in front of it,
  and the measured worst moment is 55%. It is scenery, not the thing the meaning rests on; the meaning rests on the
  walking pair and the path.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-stroll$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1303620 --goals plans/qwen/qplans/139-sanpo/goals.json --loop 8 --times 0.6,2.4,4.3 --out
  plans/qwen/renders/139-sanpo`, then `node scripts/orbit.mjs w1303620 --times 0.6,2.4,4.3 --out
  plans/qwen/renders/139-sanpo.jpg`. Ask yourself: would a child see a woman and a dog taking a slow walk along a path?

## Lint notes

(filled in after `plan-lint`)

## Commit

`散歩: a woman and her shiba take a slow walk along a garden path (plan 139)`, then the report as the README says.