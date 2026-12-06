# Plan 057: 掃除 "cleaning; sweeping" (card w1399790), scene `q-sweep`

Card: w1399790
Model: basalt
Reviewer: local
Inspect: --loop 7
Verb: sweep

A new card (the meaning is "cleaning; sweeping": the sweep verb's goals are copied into
`plans/qwen/qplans/057-souji/goals.json`). You write the code; this plan gives every number. The layout is checked
with the real models and the goals (`plans/qwen/qplans/057-souji/layout.json`; there the broom and the dustpan are
made from kit code at their real sizes and the hand reaches for points, so a hand-vs-handle fault there means nothing
— yours must have none). Skills: `act-it-out, hold-a-prop, pose-a-person, animate-beats, read-from-the-seat`.

**The idea a child should get:** a man stands hunched over a broom in one hand, a dustpan on the floor in front of
him. Stroke by stroke he sweeps a little pile of grey dust across the floor — out and back, out and back — and with
the third, longer stroke pushes the dust into the dustpan's mouth. Then he nods, satisfied: the floor is clean. What
makes it read: the broom moving side to side along the floor and the dust travelling with it into the pan.

## Code

- `src/effects/vignettes/q-sweep.js` is a stub: replace it with the scene `q-sweep`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat (below). It is already registered and the card already uses it.
- Its catalog line already exists in `src/effects/vcat-qw.js`
  (`'q-sweep': VM(pdc('guy2') + 5, '掃除 (guy2): a man sweeps a little pile of dust ...', ['guy2'])`): keep the
  description and the model, and change the cost to `pdc('guy2') + 4` (the scene adds 4 draw calls: broom 2 — the
  handle and the bristles are separate named meshes — dustpan 1, dust 1), so
  `node scripts/check-piece-costs.mjs vignette "^q-sweep$"` says 0 mismatches.
- Imports (name them all): `acts, timeline, inOut` from `./timeline.js`; `actor` from `./model-kit.js`; `ADULT` from
  `./q-common.js`; `G, mesh, solid, merge` from `../pieces/shape-kit.js`. No other helpers.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | What and where |
|---|---|---|
| the man | `guy2` | `actor('guy2', ADULT * u)` (ADULT 0.9), feet at (0.36, 0, 0), facing the learner (turn 0), clip `Idle` the whole loop, and **bowed 0.45 the whole loop** (`a.bow(0.45)` every frame after `a.pose('Idle', t)`): he works hunched over the broom. His left arm hangs by his side (no hand key for it) — he sweeps one-handed |
| the broom | group `broom`, parts `handle` and `bristles` | origin at the **right hand's grip point on the handle** (0.58 along the handle from the bristles' end), world (broomX, 0.469, 0.20) — the broom's x keys below are exactly the hand's waypoints; the sweep plane is z 0.20; the whole broom is turned `roll = 36°` about its own z (the holder's rotation order YXZ): the handle then stands **54° above the floor**, leaning back over the man's side |
| — handle | `handle.name = 'handle'` | cylinder r 0.010 (top) / 0.013 (bottom), length 0.67, from local y −0.56 to 0.11 (middle −0.225; the bottom end sits inside the bristles so nothing floats), wood `#b5854a` |
| — bristles | `bristles.name = 'bristles'` | box 0.10 (x) × 0.085 (y) × 0.045 (z), straw `#d9c48e`; the geometry is centred on the origin and the mesh sits at `position (0.025 * u, −0.545 * u, 0)` with its **own** `rotation.z = −36°` (about its own middle, so set position first), which cancels the broom's roll: the bristles stay upright and flat on the floor while the handle leans |
| the dustpan | `dustpan` | one merged mesh (merge the five boxes, one `solid`), origin at the **floor's bottom middle**, placed at (0.87, 0, 0.20), lying flat on the floor, blue `#4a7fa8`: floor box 0.16 × 0.008 × 0.13 (middle y 0.004); back wall 0.014 × 0.055 × 0.13 at x +0.073 (middle y 0.0275); two side walls 0.16 × 0.028 × 0.012 at z ±0.059 (middle y 0.014); a grip rising from the back wall, box 0.018 × 0.13 × 0.05 at x +0.073, middle y 0.12. The floor spans x 0.79 – 0.95; the front (x 0.79) is the open scoop mouth — no front wall |
| the dust | `dust` | one flat dome: `G.sphere(0.03 * u, 0, 0.01 * u, 0, 1, 0.334, 0.85)` — 0.06 wide, 0.051 deep, 0.02 high, its bottom on the floor — grey `#a89f90`, `dust.name = 'dust'`; it starts at (0.61, 0, 0.20) |

- **The right hand is on the handle the whole loop**, at one fixed point 0.58 along the handle from the origin
  (0.11 below its top end): world **(broomX, 0.469, 0.20)** every frame. Move the broom first, then
  `a.grip('R', W(broomX * u, 0.469 * u, 0.20 * u), palmToward, 0.013 * u, 1)` — pass the broom's **live** origin
  every frame; the palm faces the handle (from the hand toward the handle's axis), r = the handle's radius, so
  the skin rests against it and the fist never closes inside. The reach is 0.24–0.26u from the (bowed) shoulder,
  arm 0.28: comfortable. The goal checks skin-to-surface ≤ 0.015 (`touches`), never a point goal.
- **The broom never lifts.** It slides back on the floor between strokes (it is held, so that is allowed), and the
  bristles' front edge (`broomX + 0.391`) ends each stroke exactly at the dust pile's back edge, so the pile is never
  dragged back. The front edge stops at 0.77 on the long stroke — the pan's lip is at 0.79, so the bristles
  never cross over the pan floor.
- **The dust is pushed, never dragged** (skill `act-it-out`): write its x as a pure function of the broom's front
  edge — `dustX(v) = max(0.61, max(front1(v), front3(v)) + 0.03)` where `front1 = 0.57 + 0.12·e1(v)` and
  `front3 = 0.57 + 0.20·e3(v)`, each `e` the 0..1 smoothstep progress of stroke 1 / stroke 3 (0 before the stroke,
  1 after). The pile only ever moves right, and stops when the front edge stops.

## Timing (loop 7 s; nothing moves while the strokes draw)

Every move eases with the **smoothstep** `τ²(3−2τ)` over 0.4 s from the beat's start, then holds — the hand's reach
eases exactly that way, so the broom's x keys below are that ease sampled every 0.1 s. If you use `timeline(v, { beat })`
instead, make sure its ease is the same smoothstep, or keep the sampled keys.

| s | what happens | where things end |
|---|---|---|
| 0 – 0.8 | rest: `Idle` but bowed 0.45, right hand on the handle, broom at rest | broom x 0.179; dust 0.61 |
| 0.8 – 1.2 | **stroke 1 out**: broom 0.179 → 0.299 (leg 0.12, smoothstep, holds to 1.3). At v 0.9 the front edge (0.589) reaches the pile's back (0.58) and pushes it | broom 0.299; dust 0.72 |
| 1.3 – 1.7 | **stroke 1 back**: broom 0.299 → 0.179, sliding on the floor (held); the front edge retreats from the pile's back (0.69) without touching it again | broom 0.179; pile stays 0.72 |
| 1.8 – 2.2 | **stroke 2 out**: 0.179 → 0.299; the front edge meets the pile's back (0.69) exactly at the end and pushes nothing | — |
| 2.3 – 2.7 | **stroke 2 back**: return | — |
| 2.8 – 3.2 | **stroke 3 out, the long sweep**: 0.179 → 0.379 (leg 0.20, holds to 3.5). At v ≈ 3.03 the front edge reaches the pile's back and pushes it across the floor; the front edge ends at 0.77, just short of the lip (0.79) | broom 0.379; dust 0.80 |
| 3.5 – 3.9 | **stroke 3 back**: 0.379 → 0.179; the front edge retreats from the pile's back (0.77) | broom at rest |
| 3.9 – 4.9 | rest, satisfied: he nods once (`a.turn('Head', 0.25 * inOut(v, 3.9, 0.15, 4.6, 0.15))`), the dust lies in the pan's mouth | — |
| 4.9 – 5.3 | the dust **shrinks to nothing** in the pan (scale 1 → 0, middle stays) | dust scale 0 at 0.80 |
| 5.3 – 5.7 | invisible (while invisible it goes back to its start, x 0.61) | — |
| 5.7 – 6.1 | the dust **grows back** at (0.61, 0, 0.20) (scale 0 → 1) | dust at rest |
| 6.1 – 7.0 | rest: everything as at t 0, so the loop ends where it started | — |

The broom's x keys (all at y 0.469, z 0.20, turn 0, pitch 0, roll 36):
`0: 0.179, 0.8: 0.179, 0.9: 0.198, 1.0: 0.239, 1.1: 0.28, 1.2: 0.299, 1.3: 0.299, 1.4: 0.28, 1.5: 0.239,
1.6: 0.198, 1.7: 0.179, 1.8: 0.179, 1.9: 0.198, 2.0: 0.239, 2.1: 0.28, 2.2: 0.299, 2.3: 0.299, 2.4: 0.28,
2.5: 0.239, 2.6: 0.198, 2.7: 0.179, 2.8: 0.179, 2.9: 0.21, 3.0: 0.279, 3.1: 0.348, 3.2: 0.379, 3.5: 0.379,
3.6: 0.348, 3.7: 0.279, 3.8: 0.21, 3.9: 0.179, 7: 0.179`.
The dust's keys (y 0, z 0.20 throughout): `0: 0.61, 0.8: 0.61, 0.9: 0.619, 1.0: 0.66, 1.1: 0.701, 1.2: 0.72,
3.05: 0.72, 3.1: 0.769, 3.15: 0.785, 3.2: 0.8, 4.9: 0.8, 5.3: 0.8 (then scale 0 by 5.3), 5.7: 0.61 (scale 0, grows
to 1 by 6.1), 7: 0.61`.

## Goals and checks

- Goals file: `plans/qwen/qplans/057-souji/goals.json` — the three `sweep` verb goals (handle 35–60°, 3 strokes of
  0.12–0.35u, ≥ 80% of the dust on the pan), plus: the dust travels right ≥ 0.15u; the right hand touches the broom
  (`touches: "broom"`, within 0.015, the whole loop — the palm rests on the handle); nothing passes through the man;
  the man and the kanji are visible; the man shows big (≥ 15%); the dustpan is visible.
- The layout passes all 14 goals with no faults, no snaps and every reach OK (`plan_check`, t 1.05/3.15/4.5/5.5).
- After building: `check_goals` with card w1399790, goals `plans/qwen/qplans/057-souji/goals.json`, loop 7. If the
  `strokes` goal reads too few or too short, the legs are the numbers in the broom's x keys (0.12, 0.12, 0.20); if
  `in` fails, `measure` the dust and the pan and check the pile's final x (0.80, over the floor 0.79 – 0.95); if
  `touches` fails, the grip point is (broomX, 0.469, 0.20) and the palm must face the handle.
- Then the usual checks from the README: `node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-sweep$"`, one full inspect with
  `--goals plans/qwen/qplans/057-souji/goals.json --loop 7 --times 0.5,1.1,3.1,4.2,5.9 --out plans/qwen/renders/057-souji`,
  and the orbit render. Ask: would a child see a man sweeping dust into a dustpan, stroke by stroke?

## Commit

`掃除: a man sweeps a dust pile into a dustpan, stroke by stroke (plan 057)`, then the report as the README says.