# Plan 044: 掃除 "cleaning; sweeping" (card w1399790), the scene `q-sweep`

Card: w1399790
Model: qwen4
Reviewer: local
Inspect: --loop 8

The word card 掃除 (そうじ, "cleaning; sweeping") gets its scene planned here. A builder will write the code from this
plan alone, so every number is here. The goals are in `plans/qwen/qplans/044-souji/goals.json` and the checked blockout
of the key moments in `plans/qwen/qplans/044-souji/layout.json` (plan-check, loop 8: every goal it can check PASSes and
the whole-loop fault list is empty).

Skills: `act-it-out` (the strokes, the body working with the hands, the tool coming back), `hold-a-prop` (the grip on the
handle), `pose-a-person` (Idle, the bow, the turn), `animate-beats` (the beats below, the loop closing on itself).
Verb: sweep (its two goals are copied into the goals file; the third is left out — see "Why there is no dust").

**The idea a child should get:** a man stands to the right of the word with a long-handled broom in both hands. He leans
into the floor and sweeps in front of him, out and back, out and back, out and back — three strokes along the floor, his
hips stepping with each one. A blue dustpan waits on the floor just past the reach of his strokes. A broom, a pan and
sweeping strokes: the floor is being cleaned.

Everything plays to the right of the word (about 1u of room shows there); the word itself stays in view (the plan-check
measures it at 100%).

## Code

- `src/effects/vignettes/q-sweep.js` is the stub for this scene: replace it with the scene, exported as `SCENES`
  (`{ type: create(ctx, spec, stage) -> { group, step(t) } }`). Start the file with a comment that says the beats below
  beat by beat. Every frame a pure function of `t` (the act times come from `acts(ctx, t, loop)` in
  `vignettes/timeline.js`), no state, no random.
- Its catalog line is already in `src/effects/vcat-qw.js`:
  `'q-sweep': VM(pdc('guy2') + 5, '掃除 (guy2): a man sweeps a little pile of dust across the floor with a broom held in
  both hands, stroke by stroke, into a dustpan', ['guy2'])`. Keep the models (`guy2`); the description's
  "a little pile of dust" is stale (this plan has no dust — see below), so the builder may re-word it, but the draw calls
  and the model list must stay, so `node scripts/check-piece-costs.mjs vignette "^q-sweep$"` passes.
- The card's recipe stays as it is (`{ "material": "ivory", "backdrop": "sky:indoor", "vignette": { "type": "q-sweep" } }`);
  the recipe's motion must stay `none` (the scene moves the actors, not the glyphs).
- Read `plans/qwen/CHEATSHEET.md` for the kit (`actor`, `pose`, `bow`, `turn`, `grip`, `hold`, `solidProp`, `G`), and
  `src/effects/vignettes/model-kit.js` for what a gesture can do. Examples of a person with a tool: the `chop` and
  `chores` vignettes; `q-common.js` has the heights (`ADULT = 0.9`).

## The people and the props

Lengths in u (the kanji's height): x from the kanji's right edge, y up from the ground line, z toward the learner. The
scene stands on the floor between x 0.05 and x 1.11 (the pan's right edge); the man is at x 0.22, the sweep runs from
x 0.50 to x 0.68.

| Thing | Name | What and where |
|---|---|---|
| the man | `guy2` at `ADULT` (0.9u): `actor('guy2', ADULT * u)` | feet at x 0.22, z 0.02, turn 20° (a little toward the sweep); clip `Idle`; bent forward `bow` 0.35 for the whole loop; the hips walk a quarter of each stroke (see the beats) |
| the broom head | `bristles` (a `solidProp`, straw #c8a05a) | a box 0.17 wide × 0.08 tall × 0.14 deep, its bottom on the floor at z 0.10, x 0.50 when parked; the sweeping part, `mesh.name = 'bristles'` |
| the handle | `handle` (#8a5a30) | a cylinder r 0.02, length 0.68, standing 40° off vertical (50° above the floor, inside the 35-60° the verb's `tilt` goal wants), leaning back over the man. Its lower end is on the floor at x = (the head's x) − 0.03, so the shaft rises out of the bristles' back and its top ends at about [0.03, 0.52, 0.10] — just clear of the word's right edge. It carries exactly the head's keys, shifted −0.03 in x and the same 0.018 lift |
| the dustpan | `dustpan` (#3a6ad0) | a box 0.36 × 0.016 × 0.24 standing on the floor at [0.93, 0.045, 0.18], tilted 22° about x (a positive x tilt: its mouth turns up and toward the learner). The 0.045 raises its back edge so its low front edge is on the ground line and the learner sees into it (the seat measures its top 18° toward the learner, 9% as big as the kanji) |
| his hands | — | both on the handle, 0.19 apart along it: `grip('R', ...)` 0.55 up the shaft from its foot (the blockout's target for the fist is [0.116, 0.421, 0.15], near his right shoulder) and `grip('L', ...)` 0.40 up it ([0.213, 0.306, 0.19]), each with r 0.02 and `toward` pointing from the hand to the shaft, so the palm rests against the wood and the fingers wrap it — the fist is never inside the handle (the plan-check's blockout puts the fist's centre on the target, so its hand faults there mean nothing; yours must have none) |

- The man is 0.93u tall with his shoulders at 0.55 and an arm of 0.28, and he is bent 0.35, so everything he holds sits
  within about 0.25 of his chest. Both grip points above are inside that; do not move him further from the broom.
- He faces the learner, turned 20° toward +x, so his right hand is nearer the word (x ≈ 0.12) and his left hand nearer
  the pan (x ≈ 0.21), both at about chest height (0.42 and 0.31) and in front of the shaft. The handle crosses in front
  of his chest, which is how a person holds a broom they are pushing away.
- Nothing else is in the scene. No prop floats: the head and the handle's foot are on the floor, the pan is on the floor.

## The beats (loop 8 s; nothing moves while the strokes draw)

`v = A.v` (the seconds into the loop). The stroke is the same three times: out along the floor, lift, back.

| v | what happens |
|---|---|
| 0 to 0.9 | `Idle`, the broom parked at x 0.50, the pan standing at [0.93, 0.045, 0.18], the man bent 0.35 |
| 0.9 to 1.35 | **stroke 1 out**: the head goes x 0.50 → 0.68 in 0.45 s, sliding along the floor at z 0.10, the handle with it. The hips go 0.22 → 0.265 and the chest turns a little toward +x (`a.turn('Torso', ...)`, about 0.15 as `act-it-out` says): the body works with the hands |
| 1.35 to 1.60 | the head lifts 0.018 (a hair, just off the floor) and comes back to x 0.50 |
| 1.60 to 1.97 | it settles onto the floor and the hips and chest ease back to 0.22 / straight |
| 2.0 to 3.07 | **stroke 2**, the same numbers as stroke 1 |
| 3.1 to 4.17 | **stroke 3**, the same numbers again |
| 4.17 to 8.0 | `Idle`: the man stands with the broom parked where it started, the pan untouched, so the loop ends where it began |

- Three strokes of 0.18u each, each one a real distance (the verb's goal wants 0.12-0.35) with a return between them, so
  the tool does not creep. The hips move 0.045, a quarter of the stroke (the effort rule wants a fifth). The handle keeps its 50° slant at every moment (the verb's `tilt` goal wants 35-60).
- The loop's seam: at v = 8 the man is at 0.22, the head at 0.50 and the clip's phase is 8.4 s = exactly two `Idle`
  cycles. **Run `Idle` at 1.05 × time** (`a.pose('Idle', v * 1.05)`): `Idle` is 4.2 s and 8 / 4.2 is not whole, so a
  plain `a.pose('Idle', v)` snaps at the wrap.
- Nothing else moves: the pan, the glyphs and the recipe's own motion stay still.

## Why there is no dust (read this before adding any)

The verb template's third goal (`in`: the dust ends on the pan) is left out of this plan on purpose. A heap of dust on
the floor can only be pushed one way — away from the broom's head, never back — so once it is in the pan it cannot come
back before the loop ends, and a plan whose change does not come back snaps at the wrap (`plans/haiku/PLANNING.md`:
"make every change come back before the loop ends"; `scripts/lib/motion.mjs` fails the wrap). Tipping the pan back out,
or having the broom drag the dust back, either undoes the cleaning or moves the dust with nothing pushing it from
behind. So this scene carries the meaning with the three strokes, the broom held in two hands and the pan waiting at the
end of them; a child reads "cleaning; sweeping" from that. If someone later wants dust in the pan, the whole scene needs
re-planning around the loop, not a few extra pieces.

## Goals and checks

`plans/qwen/qplans/044-souji/goals.json` (11 goals; plan-check can check the 9 seat goals — the two verb goals are for
`scripts/motion.mjs` once the scene is built):

| goal | number | plan-check says |
|---|---|---|
| the man, the word and the pan show | `visible` 85 / 95 / 70 | 96% / 100% / 100% |
| the pan is big enough and turned toward the learner | `big` 5, `faces` 17 | 9% and 18° |
| the broom head shows | `big: bristles` 3 | 4% |
| both hands are on the handle | `point` within 0.12 | 0.03 and 0.03 |
| the pan is where the sweep ends, within his reach | `offset` from his hips x 0.35-0.8, z −0.1-0.25 | 0.72 / −0.22 / 0.23 |
| the handle's slant and the strokes | `tilt: handle` 35-60, `strokes: bristles` ≥ 3 of 0.12-0.35 | BUILD (motion.mjs) |

- The two hand goals are 0.12, not 0.05, because the blockout pins each hand to one point while the shaft slides 0.18
  through them; the built scene grips the shaft and follows it, so its hands will measure much tighter. Do not loosen
  them further than this: if your hands measure over 0.12 from the handle at any moment, the grip is wrong.
- Re-check the plan any time with
  `node scripts/plan-check.mjs w1399790 plans/qwen/qplans/044-souji/layout.json --goals plans/qwen/qplans/044-souji/goals.json --loop 8 --times 0.5,1.2,2.7,4.5`
  (last run: 9 of 11 PASS, the other two BUILD, no faults at any moment).
- After building: `check_goals` (card w1399790, goals `plans/qwen/qplans/044-souji/goals.json`, loop 8) and then the
  motion check for the two verb goals and the wrap; `seat` for what the learner sees. Watch the motion output's line
  about the body working with the hands (the stroke is 0.18u, so the hips must move at least a fifth of it, 0.036u — they
  move 0.045 and the chest turns).
- Then the usual: `node --check` on the files you changed, `npm test`, `node scripts/check-piece-costs.mjs vignette
  "^q-sweep$"`, a full inspect (`--goals plans/qwen/qplans/044-souji/goals.json --loop 8 --times 0.5,1.2,2.0,2.7,4.5,6`)
  and an orbit. Ask yourself: would a child who has never seen 掃除 say "he is cleaning" from the picture alone?
- Similarity: `q-sweep` is this card's own scene type; nothing else in the deck uses it.

## Commit

`掃除: a man sweeps the floor with a broom and a dustpan (plan 044)`, then the report as the README says. Paste the last
Goals lines, and add one line per round: what you changed, and the N of M PASS you got.