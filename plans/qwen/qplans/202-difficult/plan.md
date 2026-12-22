## Ideas
1. A woman sits at a table with a tray of small loose puzzle pieces and a board full of empty gaps. She picks up a piece, turns it over, tries it in one gap, takes it out, and picks another, filling a row beside her with pieces that did not fit. The last thing seen is her holding one piece up and shaking her head at the empty gaps, the board still unfinished in front of her. Scores: instant 2, story 3, life 3, new 2, sense 3 = 13
2. [no person] A cat sits before a low gate and paws at its small latch. It stands on its hind legs to paw again, drops back to all fours, and tries a third time, with the gate staying shut each time. The last thing seen is the cat sitting with its paws folded and its tail drooping, staring at the shut gate. Scores: instant 2, story 3, life 2, new 3, sense 2 = 12
3. A man holds a sheet of paper with very small writing up in front of him and squints at it. He brings it closer, holds it farther away, and brings it closer again, rubbing his eyes between tries. The last thing seen is the sheet pressed close to his face, his eyes narrowed and his head shaking. Scores: instant 2, story 2, life 2, new 2, sense 3 = 11

**Pick: idea 2**

Settled: idea 2 (tested on a fresh model before the plan)

# Plan 202: 難しい "difficult; hard" (card w1460850), new scene `q-difficult`

Card: w1460850
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

**Sharpened after the guess test.** Idea 2 as first written was read as "give up" / "locked" / "shut": a cat
playing with a latch, then stopping, teaches stopping. This plan removes the "playing" and the "giving up" and
puts the hardness on screen from the first second and at the last: a **heavy iron gate** with a **big bright red
padlock** hanging on its front, and a cat that makes three *hard, straining* attempts — a lunge, standing on its
hind legs stretched up to the padlock, and a strongest lunge further forward — while the gate and padlock do not
move at all (`still` goals, max 0.01u). The cat does not walk away and does not look sad: it drops back to all
fours facing the padlock and stays there, stopped by something that will not open. The lock is bigger, earlier
and last; the effort is bigger than the result.

Payoff: 4.5: the third and strongest lunge ends against the padlock and the gate still does not move; the cat drops
back to all fours by 5.0 (0.5 s after) and stays facing the shut, padlocked gate (5.0 to 7.2), so the last thing
seen is the unopened gate and the padlock, not a second story.

Child test: a cat strains hard at a big locked gate three times, the gate never opens, and the cat stops in front
of it — opening it is hard. What is on screen *is* the meaning: effort, then no opening.

Verb: none

No template in `plans/qwen/verbs/index.json` fits this: the key-and-door template turns a key in a lock and swings a
door open (here nothing unlocks and nothing opens), and the others are hand actions by a person. The cat's lunges
and stands are planned as their own beats with `moves` / `turns` / `still` goals below.

Skills: animate-beats, read-from-the-seat, pose-a-person

## The scene (lengths in u: x from the kanji's right edge, y up, z toward the learner)

Layout: `plans/qwen/qplans/202-difficult/layout.json` (checked with `plan_check`); goals:
`plans/qwen/qplans/202-difficult/goals.json`; object: `plans/qwen/qplans/202-difficult/objects.json`.

| Thing | Name | Where |
|---|---|---|
| the cat | `cat` (`createModel('cat', { height: 0.42 * u })`) | feet at x 0.28, z 0.10, facing +x (turn 90, toward the gate), whole loop |
| the gate | `gate` (object `iron-gate`, scale 1) | bottom middle at x 1.05, z 0.10, facing the learner (turn 0), whole loop, never moves |
| the padlock | `padlock` (`mesh.name = 'padlock'`), the `make` shape from the layout | bottom at (0.82, 0.30, 0.13), hanging on the gate's front, whole loop, never moves |
| dust puffs | `dust` (`burst(u, { s: 0.06 })`, `flies`) | at the padlock's base (0.82, 0.32, 0.16), popping at 1.2, 2.8 and 4.5 only |

- **The gate is the object task's work, never drawn in the scene:** `OBJECTS['iron-gate'](u)` in a `THREE.Group`
  named `gate`, placed at `L(1.05, 0, 0.10)`. Its left edge is at x 0.705 and its right edge at x 1.395: stage it
  that way, cut off at the picture's right edge if the frame needs it, never shrink it. The hasp plate in its
  `mustHave` is at 0.23 left of the centre, i.e. x 0.82, exactly under the padlock.
- **The padlock is built exactly as the layout's `make`:** one `solidProp` (red body 0.26 × 0.21 × 0.045 at
  y 0.105, gold half-torus shackle radius 0.075, tube 0.022 at y 0.21, black keyhole plate on the front at
  z 0.024), origin at its bottom middle, `mesh.name = 'padlock'`, placed at `L(0.82, 0.30, 0.13)` every frame.
  Its back (z 0.1075) rests just off the gate's front face (z 0.1135) — do not move it. It is the only bright red
  thing in the scene; keep it bright.
- **The cat is a static model (no clips, no rig).** Animate the whole body only, as `q-animals.js` does for the
  cat: one group, `rotation.order = 'YXZ'`, `rotation.set(pitch, Math.PI / 2, 0)`, positioned at **hip height**
  `L(x, 0.20 * u + lift, 0.10)` with the cat child offset by `y = -0.20 * u` inside it, so a pitch turns about
  the hips and the hind feet stay planted (pitch + tips the front toward the gate, pitch − stands the front up).
  The layout's pitches (±30°) are understated on purpose: the layout pitches about the feet, so the built scene
  uses the timing table's ±30° / 38° about the hips with the same seconds. Add only a breathing scale
  `1 + 0.01 * Math.sin(v * 2.4)` on the cat child. No head, paw or tail bones exist: never try to move one.
- Nothing else: no person, no bowl, no other prop. The gate, the padlock and the cat's effort are the whole story.

## Timing (loop 8 s; nothing moves while the strokes draw; `v` = seconds into the loop)

Pitch is degrees about the hips (see above); lift is the hip group's extra y; x is the hip group's x.

- 0 to 0.6: cat at x 0.28, pitch 0, facing the gate. The padlock is already big and bright on the gate.
- 0.6 to 1.2: **first attempt — a lunge.** x 0.28 → 0.36, pitch 0 → +30°, lift 0 → 0.03. Front paws press the
  padlock; a dust puff pops at 1.2. 1.2 to 1.8: back to x 0.28, pitch 0, lift 0.
- 1.8 to 2.2: **second attempt — stand up.** Pitch 0 → −30°, lift 0 → 0.03, x stays 0.32: the cat rises on its
  hind legs, front stretched up toward the padlock's shackle. Hold 2.2 to 2.8. 2.8 to 3.4: drop back, dust puff
  at 2.8. The gate does not move at any of this.
- 3.4 to 4.0: **third attempt — the strongest.** x 0.28 → 0.39, pitch 0 → +38°, lift 0 → 0.03, further than the
  first lunge. Hold 4.0 to 4.5, dust puff at 4.5. This is the payoff: the hardest try, and still nothing opens.
- 4.5 to 5.0: the cat drops back to x 0.28, pitch +8°, lift 0 — stopped in front of the gate.
- 5.0 to 7.2: **the payoff hold.** Cat at x 0.28, pitch +8°, facing the padlock; gate and padlock exactly as at
  t = 0. 7.2 to 8.0: pitch eases back to 0, so the loop ends where it started. Use `inOut(v, at, dur, until, back)`
  / `timeline` bumps so every beat eases in and out and no frame jumps; never switch poses in one frame.

## Code notes

- `src/effects/vignettes/q-difficult.js` is a stub: replace it with the scene `q-difficult`, exported as `SCENES`.
  Start with a comment describing the beats above. Registered already; the card already uses it.
- Catalog line in `src/effects/vcat-qw.js` (`'q-difficult': VM(...)`): new description (a cat strains at a
  padlocked iron gate, three tries, the gate never opens), models `['cat', 'iron-gate']`, cost from
  `node scripts/check-piece-costs.mjs vignette "^q-difficult$"`.
- Imports: `THREE`, `acts`, `timeline`, `between`, `inOut` from `./timeline.js` / `./helpers.js` as used,
  `createModel` from `../models.js`, `OBJECTS` from `../pieces/objects/index.js`, `solidProp` from
  `../pieces/kit-rig.js`, `G` from `../pieces/shape-kit.js`, `burst` from `../pieces/kit-things.js`,
  `places` from `./helpers.js`. Build points with `L` for every `.position`.
- Every frame is a pure function of `t` (no state, no `Math.random`). The pre-draw pose (`v < 0`) is the t = 0
  pose exactly. Dust: `burst(u, { s: 0.06 })` shown with `pop`-style easing only in 0.15 s windows starting at
  1.2, 2.8 and 4.5, `userData.flies = true`.
- After building: `plan_check` numbers first, then `check_goals` with this plan's goals file, loop 8; the `still`
  goals on gate and padlock must pass over the whole loop, the `turns` goals on the cat at 0.6–1.2 and
  1.8–2.2, and the padlock `big` / `sees` goals at every moment. Then `npm test` and the orbit render.

## Lint notes

- big: the padlock `big` goal asks 8 because the padlock is a picture-book lock on the front face of the gate (the
  only bright red thing); plan_check measured a first 0.11-wide lock at 4% of the kanji, so the layout uses
  this 0.26-wide lock — do not shrink it to meet the goal.
- gate: plan_check pitches the layout cat about its feet, so the front shows into the gate at lunge peaks; the
  built scene pitches about the hips (child offset -0.20u, above), which is what the timing table specifies — do
  not move the cat further back to chase the layout fault.
- idle: the 5.0 to 7.2 hold is the payoff hold (the cat stopped in front of the shut gate, gate and padlock
  unchanged); the pitch then eases home from 7.2 to 8.0 and the attempts fill 0.6 to 5.0, so no stretch over
  the loop's wrap is dead time.

## Commit

`難しい: cat strains at a padlocked iron gate, three tries, it never opens (plan 202)`, then the report in
`plans/qwen/done/202-plan-difficult.md` (idea in one sentence, why a child gets it, what could still look
unnatural, and the last plan-check Goals line).
