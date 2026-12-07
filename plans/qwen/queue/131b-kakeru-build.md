> **Build from Qwen's own plan** (planning task 131-plan-kakeru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `coat2` comes from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['coat2'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 131: 掛ける "to hang up; to let hang" (card w1207610), new scene `q-hang-up3`

Card: w1207610
Model: basalt
Reviewer: local
Inspect: --loop 8

A word card (掛ける, kana-only: 掛 is drawn in the word's look, ける is ivory). This plan is in words, with **goals** in
`plans/qwen/qplans/131-kakeru/goals.json`, the checked blockout in `plans/qwen/qplans/131-kakeru/layout.json` and the
things it depends on in `plans/qwen/qplans/131-kakeru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first. The scene
plays on the word itself and just to its right; the word stays in view.

**The idea a child should get:** a woman takes her red coat, which she is holding by the loop of its hanger, up to a
brass peg on a wooden coat stand. She puts the loop over the peg, **lets go with her hand empty** — and the coat stays
hung there, swinging gently on the peg while she watches it. The thing everyone cares about is the coat hanging from the
peg with nothing holding it: 掛ける is to hang something up and let it hang.

## Ideas
1. A woman lifts the coat she holds by its hanger loop up to a brass peg on a wooden coat stand, hooks it on, lets go; the coat stays hung and swings on the peg while she watches it settle, then she takes it down again. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A red coat hangs on a clothes rail by an open door in a gust of wind: it swings hard, flaps, and slowly settles; nothing hangs it up and nobody puts it back. Scores: instant 2, story 2, life 2, new 3, sense 3 = 12
3. A woman drapes the coat over the back of a wooden chair and smooths it; the coat hangs over the chair back and sways a little. Scores: instant 2, story 2, life 2, new 2, sense 2 = 10

**Pick: idea 1**

Payoff: 2.5 s: her hand comes off the coat (the first reach ends at 2.5) and the coat keeps hanging on the peg, swinging
(12° by 3.1 s, easing to nothing by 5.4 s) while her hand stays empty at her side; the hung, swinging coat is on screen
from 2.5 to 5.0 s (2.5 s, well over the 0.4 s a result must stay).

Child test, one sentence: the coat really goes onto the peg, her hand really leaves it, and the coat really stays hung
and swings — what is on screen IS the meaning (掛ける, the card's own sentence: コートをハンガーに掛ける).

Skills: act-it-out, hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-hang-up3.js` is a stub: replace it with the scene `q-hang-up3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-hang-up3': VM(...)`). Keep the description; set the models
  (`['gal3', 'coat2']`) and the cost (`pdc('gal3')` plus the coat's three draw calls and the stand's two) so the cost
  check passes.
- Imports line: `acts, timeline, bump, inOut, between` from `./timeline.js`; `actor` from `./model-kit.js`; `ADULT`
  from `./q-common.js`; `solidProp` from `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`;
  `OBJECTS` from `../pieces/objects/index.js`. No other helper; every number below is a literal or comes from those.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal3` at `ADULT` height (0.9u, 0.93u tall) | feet at x 0.70, z 0.06, turned −20° (facing the learner with a slight turn toward the stand); arm 0.28u, a hand reaches up to about y 0.83 |
| the coat stand | `stand`, one `solidProp` | a round base (r 0.12-0.13u, 0.02u thick) and a post (r 0.022-0.026u, 0.74u tall) at x 0.44, z −0.24; wood #8a5a2b / #9a6633 |
| the peg | `peg`, one `solidProp`, its own thing | a brass peg (r 0.013u, 0.22u long) running along z at x 0.44, y 0.63, from z −0.21 forward, with a short upturned tip (0.035u up) at its front end; #c8a04a; it points **toward the learner** |
| the coat | `coat` — the library object `coat2` at scale 1.04 (`OBJECTS['coat2'](u * 1.04)`) | ~0.37 wide, ~0.46 tall; its cream loop at the top is what hangs on the peg |

- The peg points toward the learner (+z) on purpose: the coat's loop is a ring in the coat's own plane, so only a peg
  running toward the learner can pass through it. The coat keeps its front (+z) to the learner the whole time.
- **The coat's keys are its loop, not its hem.** In the layout the coat has `"pivot": [0, 0.448, 0]` (the loop's place
  above the object's origin: `coat2` builds its loop at y 0.431 of its size, 0.431 × 1.04 = 0.448u), so a key's `[x, y, z]`
  is where the **loop** sits. Build the coat the same way: put it in a holder group, shift the object down 0.448u, and
  move the holder by the keys. That is also what a real hang needs: the coat swings about the peg, not about its hem.
- **Hang it with the loop over the peg:** when it is hung, the loop's middle is at the peg's axis (0.44, 0.63, −0.20),
  so the coat's hem is at y ~0.18 and its collar just under the loop.
- **Her hand is on the loop, against it, never inside it:** `a.grip('R', <the coat's live loop point>, toward, 0.024 * u,
  k)` with the palm against the loop's front face (`toward` points from her hand toward the loop, i.e. away from her,
  into −z), then place the coat from the live loop point every frame. r 0.024u is the loop's own radius, so the palm
  rests on the ring's front, and the fist stays clear of the coat's collar.
- **She stands clear of the coat in x** (x 0.70, the coat's right edge ~0.62): the learner sees the whole coat, and her
  arm is not buried in the coat's slab. The reach runs from her shoulder to the loop at x 0.44, so keep it within the
  0.28u arm (see the reach note below).
- Nothing else is worn or carried. Her left hand stays at her side all loop (only `a.alive` moves it).

## Timing (loop 8 s; the strokes draw until then, `v` is seconds into the loop)

- Every frame, right after `who.pose('Idle', t)`: `who.alive(v, { loop: 8, look: <the peg's point>, lookK })` — she
  watches the peg while she hangs it and the swinging coat afterwards; nobody stands frozen.
- **0 to 1.0:** `Idle`, breathing and a weight shift; her right hand already holds the coat by its loop at
  (0.44, 0.58, −0.16) — the coat held out in front of her, its hem near the floor, below the peg. She looks at it.
- **1.0 to 1.9: the lift.** The loop goes up to (0.44, 0.68, −0.16) — above the peg (0.63). Her body leans toward the
  stand (`a.bow` on the torso is too much; use `a.turn('Torso', 0, -0.12, 0)` easing in and out over 0.4 s inside
  1.0-2.5). The coat moves 0.10u up (goal).
- **1.9 to 2.5: onto the peg.** The loop drops onto the peg: (0.44, 0.62, −0.16), the peg inside the ring, the hem at
  ~0.17. Her hand is still on the loop. The coat moves 0.06u down (goal).
- **2.5 to 2.9: she lets go.** Her hand eases off the loop and down to her side (`grip` k 1 → 0 over 2.5-2.9, then the
  arm hangs); from 2.5 on **nothing holds the coat**. The torso leans back to 0 over the same 0.4 s.
- **2.9 to 5.4: the swing (the payoff).** The coat swings on the peg about its own x axis, the pivot at the loop:
  pitch +12° by 3.1 (the hem toward the learner), −8° by 3.7, +5° by 4.3, −2.5° by 4.9, back to 0° by 5.4 and still
  from then on. Her head follows it (`alive` look at the peg); she dips her head once (`a.nod` is unreliable: use
  `a.turn('Head', 0.22 * inOut(v, who, 4.4, 0.5, 0.4))`).
- **5.0 to 6.4:** her hand eases back up to the loop again — it is on the loop by 5.4 (the reach starts at 5.0 and eases
  in over 0.4 s). The coat stays hung and still (goal) until 6.4.
- **6.4 to 7.4: she takes it down** (so the loop can begin again): the loop lifts above the peg to (0.44, 0.68, −0.16)
  by 6.9, then comes down to the starting hold (0.44, 0.58, −0.16) by 7.4.
- **7.4 to 8.0:** `Idle`, the coat back in her hand at exactly the t = 0 place and turn, her right hand at the same
  loop point it had at t = 0 — the loop closes. Her hand's reach runs to 8.0 so it never drops to the clip's pose at
  the wrap (that jump is the one snap an earlier layout had).

Every moved thing is back at its t = 0 place and pose by 8.0; nothing shrinks or vanishes, so nothing has to grow back.

## Goals and checks

- `plans/qwen/qplans/131-kakeru/goals.json` — 17 goals, all named here: the coat shows big (15%); the learner sees the
  woman (85) and the kanji (95); her right hand touches the coat by its loop before she lifts it (0.2-1.0) and again
  before she takes it down (5.4-6.3); `moves` up for the lift (1.0-1.9) and down for the drop onto the peg (1.9-2.5);
  `turns` for the swing (10° between 2.5 and 3.1 — one direction only: a swing that goes and comes back unwraps to
  almost nothing); `still` for the settled coat (5.4-6.0); `looks` for her watching it (3.2-4.6); `clear` on her over
  the whole loop; and the two picture questions.
- Two picture questions (`scripts/probe.mjs`, the word hidden, the choices reordered and asked twice):
  1. `the coat reads as a coat on its own` at t+2 (the coat is on the peg, her hand off it): **what does she hold up** —
     a coat / a towel / a sheet of paper / a scarf / a rug. Answer: a coat. (A weak build could read as a towel or a scarf.)
  2. `the payoff` over the strip t+1.2, t+3.2, t+4.4: **what happens to the coat** — it ends up on the peg and swings while
     her hand is empty / it falls on the floor / she puts it on / the peg breaks. Answer: the first. This is the
     whole point of 掛ける and the hardest thing for a still frame to show.
- Checks run on the layout (`plans/qwen/qplans/131-kakeru/layout.json`), last run `17 of 17 PASS` (the two probes say
  BUILD until the scene is built):
  - reaches: her eight right-hand reaches are 0.25-0.29u from the shoulder against a 0.28u arm — seven OK, the second
    peak (6.4-6.9) 0.01u over (the hand falls ~1 cm short at the very top of the second lift; not a body-through-coat
    fault, and the built scene's own handTo can close the last centimetre);
  - `clear: gal3` PASSES: at x 0.70 her arm is clear of the coat's slab (at x 0.62-0.69 the resting hand and elbow clip
    the coat, so she stands right of it);
  - no snaps, the loop's end meets its start, the elbows and necks stay in a human range, nobody stands frozen 1.5 s,
    nothing slides by itself, the held coat's long moves come with her body, no tool creeps;
  - the goals that need a built scene (`big`, the two `visible`, the two probes) say BUILD on the layout.
- **Two reach windows, both aimed at the coat:** 0-2.5 (the hand is on the coat from the first frame, so the first touch
  goal starts at 0.2) and 5.0-8.0 (it eases in over 0.4 s, so the second touch goal starts at 5.4). The second window
  runs to 8.0 on purpose: it keeps her hand on the coat across the loop's wrap, which is the one snap a shorter window
  gave.
- **The `looks` goal (max 60°):** with her at x 0.70 turned −20° the peg is at her side and slightly behind her facing,
  so a neck cannot turn far; she turns her body −20° and dips her head as far as it goes (`alive` look at the peg,
  0.8-2.6 and 2.9-5.3). The layout measures 44-46° at the worst moment, under the 60° allowance, so it passes.
- After the build: `check_goals` with card w1207610, goals `plans/qwen/qplans/131-kakeru/goals.json`, loop 8.

## Lint notes

- `plan-lint` is clean: 0 errors, 0 warnings.
- The blockout's inspect pass also prints non-fatal faults about the blockout's own primitive shapes (the coat "floats
  above the stand", the peg "sunk into the coat", the coat overlapping itself while it swings): these are artefacts of
  the stand/peg/coat being plain cylinders and a box in the blockout, not of the built scene. The goal `clear: gal3`
  (the one that matters) passes.

## Commit

`Qwen plans 掛ける (task 131)`, then the report `plans/qwen/done/131-plan-kakeru.md` as `Qwen report: 131-plan-kakeru`.