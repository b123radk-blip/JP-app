> **Build from Qwen's own plan** (planning task 092-plan-abiru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 092: 浴びる "to dash over oneself; to take" (card w1547450), scene `q-shower3`

Card: w1547450
Model: basalt
Reviewer: local
Inspect: --loop 7.5

A new word card: 浴びる (あびる), meaning **to dash over oneself; to take** (the example sentence is さっとシャワーを浴びた,
"She grabbed a shower"). The scene plays to the right of the word (about 1u of room); the word itself stays in view.
This plan is in words, with **goals** in `plans/qwen/qplans/092-abiru/goals.json`, a **checked layout** in
`plans/qwen/qplans/092-abiru/layout.json` (plan-check: 18 of 18 goals PASS, no snap, no fault) and
`plans/qwen/qplans/092-abiru/objects.json`. Read `plans/qwen/CHEATSHEET.md` and the skill `plan-a-card` first.

## Ideas

1. [no person] **A shiba in a downpour shakes itself dry.** Rain falls all over a standing shiba; a beat later it
   shakes its head and ears and water flies off its fur. Scores: instant 2 (rain reads as 雨 first, 浴びる second),
   story 2 (the shaking is the only change), life 3 (the shake, the ears), new 3 (an animal, not a person acting) = **10**.
2. **A teen girl turns on a shower and the water dashes over her.** She stands beside a shower pipe, pushes its little
   red valve up, and water comes down over her head and body from above; she flinches back, puts a hand up under it,
   shivers, shakes her head; she pushes the valve back down and stands dripping. Scores: instant 3 (water falling from
   above *onto a person* is the whole meaning in one picture), story 3 (the valve up — the water — the valve down),
   life 3 (the flinch, the hand up, the shake), new 2 (a person, but doing something with a cause and a result) = **11**.
3. **A girl tips a bucket of water over her own head.** The clearest "over oneself" of the three, but the arm is short:
   the layout check said her hand reaches only to y 0.69 (a 0.78u teen) and the bucket had to go overhead, so the reach
   was TOO FAR by 0.2u and the bucket collided with her head where a short arm could put it. Scores: instant 3,
   story 3, life 2, new 3 = 11, but **not buildable as measured** — dropped.

**Pick: idea 2.** Same score as idea 3, and it is the one that measures: no reach past the arm, no prop where the body
is, and it is exactly the card's own sentence (シャワーを浴びる). A child who has never seen the word sees a girl push
something up, water come down all over her, and her flinch and shake — water dashing over herself.

Payoff: 1.6: the water starts falling over her. 0.2 s later (1.8) she flinches back and puts her right hand up under
the stream (1.8 to 3.2), and the water on her stays on screen until 4.6 (3 s of it) before the valve closes.

**Child test:** what is on screen *is* the meaning — she turns a valve, water pours down from above onto her head and
body, and she jumps back and shakes it off: the water is dashed over herself.

**Verb:** none of the verb templates (sweep, hand-over, wear-face, wear-head, unlock-open, leap, eat-drink) fits
"pour water over oneself"; the scene is a valve, a stream and a reaction, so no `Verb:` line. The motion goals carry
the beats (the valve up and down, the flinch).

## Code

- `src/effects/vignettes/q-shower3.js` is a stub: replace it with the scene `q-shower3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-shower3': VM(...)`). Name the model (`gal2`) and set the cost so
  the cost check passes (`node scripts/check-piece-costs.mjs vignette "^q-shower3$"`).
- Examples: `src/effects/vignettes/q-pour.js` (water and a stream), `plans/qwen/qplans/091-matsu/` (beats and goals of
  the same shape).

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `actor('gal2', TEEN * u)` (`TEEN` = 0.75, `q-common.js`), `who.group.name = 'gal2'` | feet at x 0.66, z 0.10, facing the learner (turn 0). Measured: 0.31 wide, 0.78 tall, 0.35 deep facing you; hips 0.23, chest 0.38, shoulders 0.46, top of the head 0.78; arm 0.23 (a hand reaches up to y 0.69) |
| the shower | `shower` (`shower.name = 'shower'`), one `solidProp`, grey 0xb8c0cc head 0x8a929e | a pipe rising from the ground at x 0.98, z −0.04 to y 0.94, an arm 0.28 long going −x along y 0.94, and a head disc (r 0.055 → 0.042, 0.022 thick) at x 0.71, y 0.93 |
| the valve | `knob` (`knob.name = 'knob'`), one `solidProp`, red 0xd04040 | on the pipe at x 0.92, z 0: a stem 0.05 tall and a lever 0.055 long pointing −x at y 0.5; it slides **up 0.045** when it is open. It is on the pipe, not on the ground: give the group `userData.flies = true` so the fault scan does not call a wall valve FLOATING |
| the water | `water` (`water.name = 'water'`), a `many()` pool of 16 drops (`DROP`-shaped spheres 0.02u, 0x66c4ff) | falls from y 0.86 down to the floor, scattered about x 0.70 ± 0.10, z 0.04 ± 0.08, so it covers her without hiding her. `water.userData.flies = true` (drops in the air are not a fault) |
| the puddle | `puddle` (`puddle.name = 'puddle'`), one flat `solidProp` (a squashed sphere 0.52 × 0.01 × 0.32), blue 0x4aa8e8 | on the ground at x 0.66, z 0.14: it grows under her feet while the water runs and soaks away again before the loop ends |

- **The water must stay sparse.** The layout's stand-in is 16 separate drops, not one cone: with a solid cone the seat
  measured the girl at 31% visible (the water covered her). Keep the drops apart (about 0.05u each, gaps between them)
  and spread over x and z (`rand(i, k)` per drop, a fixed fall time per drop) — a `spread` reading, not a line.
- **Alive:** every frame, right after `who.pose('Idle', t)`, `who.alive(v, { loop, look, lookK })`: `look` is the
  shower head `[B.maxX + 0.71*u, 0.93*u, -0.04*u]` from 0.2 to 1.2, then the water's middle `[B.maxX + 0.7*u,
  0.45*u, 0.04*u]` from 1.9 to 3.2, then back to the head at 6.0. Nobody stands frozen 1.5 s.
- **No `looks` in the blockout on purpose:** plan-check reported a 117° head snap when the look target changed
  mid-action (the head jumps between two targets), so the glances are the builder's `alive` call above, eased with
  `lookK`, and the layout carries no `looks`.

## Timing (loop 7.5 s; nothing moves while the strokes draw)

- 0 to 0.9: `Idle`. She stands beside the pipe, no water, no puddle, her glance going to the shower head.
- 0.9 to 1.3: her **left** hand (on the learner's right, the side the pipe is on) reaches the valve:
  `who.handTo('L', W(0.9, 0.56, 0.035), k)` — 0.17u from her shoulder against an arm of 0.23u, so it is inside her reach.
- 1.2 to 1.6: she **pushes the valve up**: `knob` slides from y 0.5 to y 0.545 (`between(v, 1.2, 1.6)`, ease `out`).
- **Payoff 1.6:** the water starts. 1.6 to 4.6 `water.visible = true` and the drops fall (each drop's y = 0.86 −
  ((v − 1.6) * speed + rand(i, 3)) mod 0.9, so the stream never ends); the puddle grows under her feet from 1.9.
- 1.8 to 2.3: **she flinches back** from the cold water: her group z 0.10 → 0.04 by 2.05 and back to 0.10 by 2.4
  (ease `bump`, `bump(v, 1.85, 0.5)`), her feet staying on the ground — no y keys (a hop reports FLOATS ABOVE).
  Her right hand comes up under the stream: `who.handTo('R', W(0.6, 0.46, 0.2), k)` from 1.9 to 3.2 (0.2u from her
  shoulder: at the very end of her arm, so keep it there, do not push it further).
- 2.4 to 3.9: she **shivers and shakes her head**: `who.turn('Head', 0.3 * Math.sin(...))` — a head turn of at least
  30° over 3.1 to 3.9, and back; the water drops near her head fly off with it (they already carry `flies`).
- 4.0 to 4.4: her left hand is back on the valve and **pushes it down**: the knob slides back to y 0.5 between 4.4 and
  4.9; the last drops fall until 4.5 (`hidden` 4.5 on).
- 4.9 to 6.6: her hands drop back to `Idle`; the puddle soaks away (its scale goes to 0 between 5.6 and 6.6 — the loop
  must end where it started, so the water cannot stay on the floor).
- 6.6 to 7.5: `Idle`, her glance back at the shower head, no water: exactly the pose at t = 0, so the loop closes.

## Objects

`objects.json` is an empty list on purpose: **nothing this card rests on needs an object task.** The shower and the
valve are two small kit shapes (`solidProp` of cylinders and one box: a pipe, an arm, a disc, a stem and a lever), the
water is a `many()` drop pool and the puddle one flat solidProp — all described above with their sizes and colours, so
a box would lose nothing. The girl is a model. (`src/effects/pieces/objects/library.json` has nothing of this shape:
shoe3, coat2, bus2, tv2 and their older versions.)

## Skills

`animate-beats` (the beats, the loop closing, the drop fall), `pose-a-person` (the reach, the flinch, the head shake,
`alive`), `read-from-the-seat` (the water sparse enough that she stays visible).

## Goals and checks

- After every change: `check_goals` with card w1547450, goals `plans/qwen/qplans/092-abiru/goals.json`, loop 7.5.
- **Cause and result:** the valve slides up (`moves knob … up`) is the cause; the water over her
  (`offset water from gal2 head (middle)`) and her flinch (`moves gal2 hips … away`) are the result — no one of them
  passes with another taken away. The valve slides back down (`moves knob … down`) closes it.
- Two `probe` goals are the picture questions (one on the key moment, one strip over the payoff). **Write a probe's `t`
  as a list of at least two moments** (`[3.0, 3.2]`): `inspect.mjs` crashes on a single-number `t` for a probe goal
  (found while planning; the strip form is fine).
- The water is the meaning's carrier, so `big water` (min 6) and the `offset` goal on it both exist; `visible gal2` is
  asked twice (min 85 before the water, min 60 while it is on her) because a spray over her body necessarily covers
  part of her — keep the drops sparse and she measures 98%.
- **The checked layout:** 19 of 19 goals PASS, every reach inside the arm (0.17 and 0.2u against 0.23u), no snaps, no
  fault (the knob is marked `flies` because a wall valve is not on the ground), and every long move caused by a hand.
  The two probes are BUILD until the scene exists. Its hand-to-valve goal is a real `touches` (the fist against the lever at z 0.035: skin to surface within 0.015u). Two plan-lint WARNs are left on purpose and explained above: no `looks` goal (inspect does not filter it, so it would FAIL plan-check; the glances are in the beats and in `alive`), and the water drops inside the puddle's box (both hidden before t+1.6).
- Run the checks from the README in order: `node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-shower3$"`, then `motion`, `orbit`, `inspect --goals`, `seat`.

## Commit

`浴びる: a teen girl turns on a shower and the water dashes over her (plan 092)`, then the report as the README says.