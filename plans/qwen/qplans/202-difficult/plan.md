## Ideas
1. A woman sits at a table with a tray of small loose puzzle pieces and a board full of empty gaps. She picks up a piece, turns it over, tries it in one gap, takes it out, and picks another, filling a row beside her with pieces that did not fit. The last thing seen is her holding one piece up and shaking her head at the empty gaps, the board still unfinished in front of her. Scores: instant 2, story 3, life 3, new 2, sense 3 = 13
2. [no person] A cat pushes a huge grey boulder that sits on the ground, leans into it hard, rears up on its hind legs to push again, then leans into it hardest of all. The boulder does not move at all. The last thing seen is the cat still leaning hard into the unmoved boulder. Scores: instant 3, story 3, life 2, new 3, sense 3 = 14
3. A man holds a sheet of paper with very small writing up in front of him and squints at it. He brings it closer, holds it farther away, and brings it closer again, rubbing his eyes between tries. The last thing seen is the sheet pressed close to his face, his eyes narrowed and his head shaking. Scores: instant 2, story 2, life 2, new 2, sense 3 = 11

**Pick: idea 2**

# Plan 202: 難しい "difficult; hard" (card w1460850), new scene `q-difficult`

Card: w1460850
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

**Round 2: the lock is out.** The first version (a cat at a padlocked iron gate) was read as "locked" /
"lock" / "gate" / "push": the padlock said the whole story by itself, and the cat's effort was only
"pushing". This plan removes the gate and the padlock entirely. What says the meaning now is a
**huge grey boulder sitting on the ground** that a cat leans into, rears up to push, and leans into
hardest of all — and the boulder does not move at all (`still` goal, max 0.01u). The boulder is big,
on the ground from the first second, and it is the last thing seen, with the cat still pressed into
it. Effort against something that will not move is "hard / difficult", not "locked".

Payoff: 4.5: the third and hardest lean ends against the boulder and the boulder still does not move;
the cat settles into the lean (pitch +10°) by 5.0 (0.5 s after) and stays pressed into the
unmoved boulder (5.0 to 7.2), so the last thing seen is the effort and the immovable stone, not a
second story.

Child test: a cat pushes a huge boulder three times, harder and harder, and the boulder never moves —
it is hard to move. What is on screen *is* the meaning: effort, then no movement.

Verb: none

No template in `plans/qwen/verbs/index.json` fits this: the key-and-door template turns a key in a
lock and swings a door open (here nothing unlocks and nothing opens), and the others are hand actions
by a person. The cat's leans and stand are planned as their own beats with `moves` / `turns` /
`still` goals below.

Skills: animate-beats, read-from-the-seat, pose-a-person

## The scene (lengths in u: x from the kanji's right edge, y up, z toward the learner)

Layout: `plans/qwen/qplans/202-difficult/layout.json` (checked with `plan_check`); goals:
`plans/qwen/qplans/202-difficult/goals.json`; object: `plans/qwen/qplans/202-difficult/objects.json`.

| Thing | Name | Where |
|---|---|---|
| the cat | `cat` (`createModel('cat', { height: 0.42 * u })`) | feet at x 0.28, z 0.10, facing +x (turn 90, toward the boulder), whole loop |
| the boulder | `boulder` (object `boulder`, scale 1) | bottom middle at x 1.02, z 0.10, facing the learner (turn 0), whole loop, never moves |
| dust puffs | `dust` (`burst(u, { s: 0.06 })`, `flies`) | at the boulder's base (0.80, 0.04, 0.16), popping at 1.2 and 4.5 only |

- **The boulder is the object task's work, never drawn in the scene:** `OBJECTS['boulder'](u)` in a
  `THREE.Group` named `boulder`, placed at `L(1.02, 0, 0.10)`. Its size is 0.477 × 0.45 × 0.424 u,
  so its left edge is at x 0.78 and its top at y 0.45: stage it that way, cut off at the picture's
  right edge if the frame needs it, never shrink it. It rests on y = 0 the whole loop.
- **The cat is a static model (no clips, no rig).** Animate the whole body only, as `q-animals.js`
  does for the cat: one group, `rotation.order = 'YXZ'`, `rotation.set(pitch, Math.PI / 2, 0)`,
  positioned at **hip height** `L(x, 0.20 * u, 0.10)` with the cat child offset by `y = -0.20 * u`
  inside it, so a pitch turns about the hips and the hind feet stay planted (pitch + tips the front
  toward the boulder, pitch − stands the front up). The built scene's y never changes. The *layout*
  pitches about the bottom centre, so its keys carry a small y (0.01 at +9–10°, 0.05 at −18°) that
  exactly cancels the low foot's dip below y = 0 — plan_check measured the dip, and with the
  compensation every key's lowest foot sits on y = 0, never sunk and never floating. The layout pitches about the feet, so the built scene
  uses the same pitch seconds as the layout, but about the hips. Add only a breathing scale
  `1 + 0.01 * Math.sin(v * 2.4)` on the cat child. No head, paw or tail bones exist: never try to
  move one. The cat stops well short of the boulder: at the strongest lean (x 0.38, pitch +10°)
  its front stays clear of the boulder's left face (x 0.78) — the lean reads as effort, never as
  the cat going through the stone.
- Nothing else: no person, no gate, no padlock, no other prop. The boulder, the cat's effort and
  the dust are the whole story.

## Timing (loop 8 s; nothing moves while the strokes draw; `v` = seconds into the loop)

Pitch is degrees about the hips (see above); x is the hip group's x; y is always 0.20u (hip height)
  in the built scene (the layout's y compensation above is a blockout-only correction).

- 0 to 0.6: cat at x 0.28, pitch 0, facing the boulder. The boulder is already big on the ground.
- 0.6 to 1.2: **first attempt — a lean.** x 0.28 → 0.36, pitch 0 → +10°. A dust puff pops at 1.2.
  1.2 to 1.8: back to x 0.28, pitch 0.
- 1.8 to 2.2: **second attempt — stand up.** Pitch 0 → −18°, x stays 0.28: the cat rises on its
  hind legs, front stretched up toward the boulder. Hold 2.2 to 2.8. 2.8 to 3.4: drop back. The
  boulder does not move at any of this.
- 3.4 to 4.0: **third attempt — the hardest lean.** x 0.28 → 0.38, pitch 0 → +10°, further than
  the first lean. Hold 4.0 to 4.5, dust puff at 4.5. This is the payoff: the hardest try, and still
  nothing moves.
- 4.5 to 5.0: the cat settles to x 0.38, pitch +9° — still pressed into the boulder.
- 5.0 to 7.2: **the payoff hold.** Cat pressed into the boulder in a strain tremble (x 0.37–0.39,
  pitch +8° to +12°, every 0.4 s from 5.4 to 6.6), facing the boulder; the boulder exactly as at
  t = 0. 7.2 to 8.0: pitch eases back to 0 and x eases back to 0.28, so the loop ends where it
  started. Use `inOut(v, at, dur, until, back)` / `timeline` bumps so every beat
  eases in and out and no frame jumps; never switch poses in one frame.

## Code notes

- `src/effects/vignettes/q-difficult.js` is a stub: replace it with the scene `q-difficult`, exported
  as `SCENES`. Start with a comment describing the beats above. Registered already; the card already
  uses it.
- Catalog line in `src/effects/vcat-qw.js` (`'q-difficult': VM(...)`): new description (a cat leans
  into a huge boulder three times, it never moves), models `['cat', 'boulder']`, cost from
  `node scripts/check-piece-costs.mjs vignette "^q-difficult$"`.
- Imports: `THREE`, `acts`, `timeline`, `between`, `inOut` from `./timeline.js` / `./helpers.js` as
  used, `createModel` from `../models.js`, `OBJECTS` from `../pieces/objects/index.js`, `burst`
  from `../pieces/kit-things.js`, `places` from `./helpers.js`. Build points with `L` for every
  `.position`.
- Every frame is a pure function of `t` (no state, no `Math.random`). The pre-draw pose (`v < 0`) is
  the t = 0 pose exactly. Dust: `burst(u, { s: 0.06 })` shown with `pop`-style easing only in 0.15 s
  windows starting at 1.2 and 4.5, `userData.flies = true`.
- After building: `plan_check` numbers first, then `check_goals` with this plan's goals file, loop 8;
  the `still` goal on the boulder must pass over the whole loop, the `turns` goals on the cat at
  0.6–1.2, 1.8–2.2 and 3.4–4.0, and the boulder `big` / `sees` goals at every moment. Then
  `npm test` and the orbit render.

## Commit

`難しい: cat leans into a huge boulder, three tries, it never moves (plan 202)`, then the report in
`plans/qwen/done/202-plan-difficult.md` (idea in one sentence, why a child gets it, what could still
look unnatural, and the last plan-check Goals line).
