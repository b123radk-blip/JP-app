> **Build from Qwen's own plan** (planning task 181-plan-komaru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `door` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['door'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Reviewer: local
Model: glimmer-mix
Card: w1289590
# 181 — 困る (komaru) — "to be troubled; to have difficulty"

Inspect: --loop 8

困る (こまる) — Backdrop in the card: `sky:storm`. Vignette type: `q-troubled`
(stub exists in `src/effects/vignettes/q-troubled.js`, registered in `qwen-batch.js`, catalog line in
`src/effects/vcat-qw.js`). Build model: `glimmer-mix`. Loop: **8 s**.

## Ideas

1. **A man pulls a big house door's knob three times; the door never moves; "?" pops up, he scratches
   his head and shrugs.** Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
- [no person] 2. A cat sits by an empty bowl, paws at it, meows. Scores: instant 3, story 2, life 2, new 2, sense 2 = 11
3. A boy strains at a tight jar lid; the lid does not budge, he shrugs. Scores: instant 2, story 3, life 2, new 1, sense 3 = 11

**Pick: idea 1** — trying and failing at one clear action, with the give-up reaction, reads instantly.

Payoff: 3.2 s: the third pull fails too, he lets go, and a "?" pops above his head — then the head-scratch
and shrug say "I am troubled".

## Layout (checked with plan_check, not guessed)

- **guy2, h 0.88** (measured: height 0.91, hips 0.26, chest 0.44, shoulders 0.53, arm 0.28), clip **Idle**
  the whole loop, turn 15 (faces the learner, slightly toward the door). The left hand is the door-side
  hand. He **steps in and back** (keys in `layout.json`): stands at **(1.15, 0, 0.20)** at rest, steps to
  **(1.28, 0, 0.20)** between 1.0–1.3 s to reach the knob, steps back between 3.4–4.4 s. The step is
  what makes `sees door ≥ 60` and the knob reach both possible: at rest he stands clear of the door
  (75% shows), at the knob he is exactly at arm's length (0.28u vs arm 0.28u — do not move him or the
  door further apart).
- **Door** (library object `door`, checked alone: 0.477 wide × 1.06 high × 0.053 deep, front +z,
  gold knob at local (0.1375, 0.55, 0.02), 3 draw calls) at **(1.47, 0, -0.08), turn 0**, `open: 0`
  for the whole loop — it never moves. Knob world position: **(1.6075, 0.55, -0.06)**.
- **"?"** — plain box 0.12 × 0.12 × 0.02, `#ffd94d`, `flies: true`, at **(1.26, 1.08, 0.06)**,
  hidden 0–3.2 s and 6.6–8 s (pops in when he lets go, pops out before the loop closes).
- Nothing else: no other props. The storm backdrop is the card's own.

Reaches (plan_check): left hand to knob 0.28u vs arm 0.28u (OK, exactly at reach); right hand to head
0.20u; shrug hands 0.15u / 0.27u.

### Note on the head/door clearance (do not "fix" by moving things closer)

The man's hair reaches about 0.31u behind him during Idle sway. The door face is at z −0.047 (door
z −0.08 + half depth). At z 0.20 the hair stops just in front of the face. Moving him to z 0.16 or the
door to z −0.10 puts hair skin points inside the door at sway extremes; standing him at x 1.28 all the
time drops `sees door` to 54%. The step-in staging above is the measured balance; the builder must
keep `a.alive` gentle enough that the head does not sway further back than the blockout's Idle did.

The two `SUNK INTO` faults plan_check lists for the door are the door's own sub-meshes measuring each
other (the door passes `node scripts/object-check.mjs door` alone). Not a real fault.

## Beats (8 s loop, t = seconds after the last stroke)

| When | What |
|---|---|
| 0.0–1.0 | Rest at (1.15, 0, 0.20). Idle. He looks at the door. |
| 1.0–1.3 | Steps in to (1.28, 0, 0.20); left hand comes out to the knob. |
| 1.4–1.9 | **Pull 1.** Left hand on the knob, draws 0.07u toward his chest; torso leans slightly. Door: no movement. |
| 1.9–2.0 | Release half-way back to the knob (hand returns, no snap). |
| 2.0–2.5 | **Pull 2**, same as pull 1. |
| 2.5–2.6 | Release. |
| 2.6–3.1 | **Pull 3**, same as pull 1. |
| 3.1–3.4 | Let go; left hand drops back to rest. |
| 3.4–4.4 | Steps back to (1.15, 0, 0.20). |
| 3.2–3.6 | "?" pops in above his head (scale 0 → 1, overshoot). |
| 3.6–4.4 | Beat. He looks at the door, then at the learner. |
| 4.4–5.6 | Right hand scratches his head (goal window 4.8–5.5, within 0.15u of the head middle). |
| 5.6–6.8 | Shrug: both hands out to about hip height (left to (1.31, 0.40, 0.06), right to (0.85, 0.40, 0.24)), shoulders up. |
| 6.8–8.0 | Back to rest, "?" gone by 6.6. Loop closes exactly where it started. |

## Goals

See `goals.json` (13 goals). All 11 measurable ones pass in plan_check; the two `probe` goals are
`blockout: true` and are asked once built. `sees door` is checked over the rest windows (0–1.0 and
4.4–5.6), where he stands back at x 1.15 and 75–76% of the door shows; during the pulls he steps in
and covers part of its left edge, which is the natural consequence of reaching the knob.

## Code notes for the builder

- Use `a.pose('Idle', t)` every frame, then `a.alive(v, { loop, look, lookK })` right after pose(), every
  frame (breath / weight shift, kept gentle — see the head-clearance note), then kit calls:
  `a.handTo('L', W(1.6075, 0.55, -0.06), k)` for the knob, `a.handTo('R', W(1.09, 0.72, 0.18), k)` for
  the head scratch, `a.handTo` for the shrug targets. `k` from `timeline(v, { beat: [...] })` easing
  over 0.4 s at each beat edge — no hard clip switches.
- Position keys as in `layout.json` (step in 1.0–1.3, step back 3.4–4.4). The knob is a *grip* target,
  not a held prop: use `a.handTo`, not `a.grip`/`a.hold` (nothing is carried).
- The three pulls: drive the left hand 0.07u toward the chest and back with `bump`/`between` on the
  beat windows above; the door must not move at all (`still` goal, max 0.02u).
- "?" is a plain box with `flies: true` (it is not held), shown only 3.2–6.6 s.
- Recipe: `q-troubled` vignette with the storm backdrop the card already has; material/reveal stay as
  the card defines them. `at`/`size` not needed — the layout is absolute in u.

## Lint notes

- looks: no `looks` goal — at turn 15 his face is ~75° off the door, so a gaze goal would fail by
  geometry. The readable cue is the left hand on the knob (a `touches` goal), and his face stays toward
  the learner so the seat sees his eyes in the give-up beats (`sees guy2 eyes` goal).

Commit message: `困る: man cannot open the door and shrugs (plan 181)`. Do not push.
