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
brass peg on a wooden coat stand. She puts the loop over the peg, **lets go with both hands empty** — and the coat stays
hung there, swinging gently on the peg while she watches it. The thing everyone cares about is the coat hanging from the
peg with nothing holding it: 掛ける is to hang something up and let it hang.

## Ideas
1. A woman lifts the coat she holds by its hanger loop up to a brass peg on a wooden coat stand, hooks it on, lets go; the coat stays hung and swings on the peg while she watches it settle, then she takes it down again. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A red coat hangs on a clothes rail by an open door in a gust of wind: it swings hard, flaps, and slowly settles; nothing hangs it up and nobody puts it back. Scores: instant 2, story 2, life 2, new 3, sense 3 = 12
3. A woman drapes the coat over the back of a wooden chair and smooths it; the coat hangs over the chair back and sways a little. Scores: instant 2, story 2, life 2, new 2, sense 2 = 10

**Pick: idea 1**

Payoff: 2.6 s: her hands come off the coat (the reach ends at 2.6) and the coat keeps hanging on the peg, swinging
(12° by 3.1 s, easing to nothing by 5.4 s) while her hands hang empty at her sides; the hung, swinging coat is on screen
from 2.6 to 5.4 s (2.8 s, well over the 0.4 s a result must stay).

Child test, one sentence: the coat really goes onto the peg, her hands really leave it, and the coat really stays hung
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
| the woman | `gal3` at `ADULT` height (0.9u, 0.93u tall) | feet at x 0.60, z 0.20, facing the learner (`turn` 0); arm 0.28u, a hand reaches up to about y 0.83 |
| the coat stand | `stand`, one `solidProp` | a round base (r 0.12-0.13u, 0.02u thick) and a post (r 0.022-0.026u, 0.74u tall) at x 0.40, z −0.10; wood #8a5a2b / #9a6633 |
| the peg | `peg`, one `solidProp`, its own thing | a brass peg (r 0.013u) running along z from the post at z −0.10 to z 0.06 at y 0.72, with a short upturned tip (0.035u up) at its front end; #c8a04a; it points **at the learner** |
| the coat | `coat` — the library object `coat2` at scale 1.04 (`OBJECTS['coat2'](u * 1.04)`) | 0.38 wide, 0.47 tall, 0.08 deep; its cream loop at the top is what hangs on the peg |

- The peg points toward the learner (+z) on purpose: the coat's loop is a ring in the coat's own plane, so only a peg
  running toward the learner can pass through it. The coat keeps its front (+z) to the learner the whole time.
- **The coat's keys are its loop, not its hem.** In the layout the coat has `"pivot": [0, 0.448, 0]` (the loop's place
  above the object's origin: `coat2` builds its loop at y 0.431 of its size, 0.431 × 1.04 = 0.448u), so a key's `[x, y, z]`
  is where the **loop** sits. Build the coat the same way: put it in a holder group, shift the object down 0.448u, and
  move the holder by the keys. That is also what a real hang needs: the coat swings about the peg, not about its hem.
- **Hang it with the loop over the peg:** when it is hung, the loop's middle is at the peg's axis (0.40, 0.72, 0.00),
  so the coat's hem is at y 0.27 and its collar at 0.68.
- **Her hand is on the loop, against it, never inside it:** `a.grip('R', <the coat's live loop point>, toward, 0.024 * u,
  k)` with the palm against the loop's front face (`toward` points from her hand toward the loop, i.e. away from her,
  into −z), then place the coat from the live loop point every frame. r 0.024u is the loop's own radius, so the palm
  rests on the ring's front, and the fist stays clear of the coat's collar (0.04u below the loop's middle).
- Nothing else is worn or carried. Her left hand stays at her side all loop (only `a.alive` moves it).

## Timing (loop 8 s; the strokes draw until then, `v` is seconds into the loop)

- Every frame, right after `who.pose('Idle', t)`: `who.alive(v, { loop: 8, look: <the peg's point>, lookK })` — she
  watches the peg while she hangs it and the swinging coat afterwards; nobody stands frozen.
- **0 to 1.0:** `Idle`, breathing and a weight shift; her right hand already holds the coat by its loop at
  (0.44, 0.58, 0.12) — the coat held out in front of her, its hem 0.13 above the floor, below the peg. She looks at it.
- **1.0 to 1.9: the lift.** The loop goes up and a little toward the kanji to (0.43, 0.80, 0.10) — above the peg
  (0.72). Her body leans 0.12 toward the stand (`a.bow` on the torso is too much; use `a.turn('Torso', 0, -0.12, 0)`
  easing in and out over 0.4 s inside 1.0-2.5). The coat moves 0.22u up (goal).
- **1.9 to 2.5: onto the peg.** The loop drops back and forward onto the peg: (0.42, 0.72, 0.00), the peg inside the
  ring, the hem at 0.27. Her hand is still on the loop. The coat moves 0.08u down (goal).
- **2.5 to 2.9: she lets go.** Her hand eases off the loop and down to her side (`grip` k 1 → 0 over 2.5-2.9, then the
  arm hangs); from 2.6 on **nothing holds the coat**. The torso leans back to 0 over the same 0.4 s.
- **2.9 to 5.4: the swing (the payoff).** The coat swings on the peg about its own x axis, the pivot at the loop:
  pitch +12° by 3.1 (the hem toward the learner), −8° by 3.7, +5° by 4.3, −2.5° by 4.9, back to 0° by 5.4 and still
  from then on. Her head follows it (`alive` look at the peg); she nods once at 4.5 (`a.nod` is unreliable: use
  `a.turn('Head', 0.22 * inOut(v, who, 4.4, 0.5, 0.4))`).
- **5.4 to 6.4:** she looks at it a moment longer, then reaches up: her hand is on the loop again by 5.9 (its reach
  starts at 5.4 and eases in over 0.4 s). The coat stays hung and still (goal) until 6.4.
- **6.4 to 7.4: she takes it down** (so the loop can begin again): the loop lifts above the peg to (0.43, 0.80, 0.10)
  by 6.9, then comes down and forward to the starting hold (0.44, 0.58, 0.12) by 7.4.
- **7.4 to 8.0:** `Idle`, the coat back in her hand at exactly the t = 0 place and turn, her right hand at the same
  loop point it had at t = 0 — the loop closes. Her hand's reach runs to 8.0 so it never drops to the clip's pose at
  the wrap (that jump is the one snap this layout had).

Every moved thing is back at its t = 0 place and pose by 8.0; nothing shrinks or vanishes, so nothing has to grow back.

## Goals and checks

- `plans/qwen/qplans/131-kakeru/goals.json` — 13 goals, all named here: the coat shows big (15%); the learner sees the
  woman (85) and the kanji (95); her right hand touches the coat while she lifts it (0.2-2.4) and again when she takes
  it down (5.9-7.8); `moves` up for the lift and down for the drop onto the peg; `turns` for the swing (10° between
  2.5 and 3.1 — one direction only: a swing that goes and comes back unwraps to almost nothing); `still` for the
  settled coat (5.4-6.0); `looks` for her watching it; `clear` on her over the whole loop; and the two picture
  questions.
- Two picture questions (`scripts/probe.mjs`, the word hidden, the choices reordered and asked twice):
  1. `the coat reads as a coat on its own` at t+2 (the coat is on the peg, her hands off it): **what does she hold up** — a coat / a towel
     / a sheet of paper / a scarf / a rug. Answer: a coat. (A weak build could read as a towel or a scarf.)
  2. `the payoff` over the strip t+1.2, t+3.2, t+4.4: **what happens to the coat** — it ends up on the peg and swings while
     her hands are empty / it falls on the floor / she puts it on / the peg breaks. Answer: the first. This is the
     whole point of 掛ける and the hardest thing for a still frame to show.
- Checks run on the layout (`plans/qwen/qplans/131-kakeru/layout.json`), last run `12 of 13 PASS`:
  - reaches: both of her right-hand reaches are 0.12-0.13u from the shoulder against a 0.28u arm — OK, nothing TOO FAR;
  - no snaps, the loop's end meets its start, the elbows and necks stay in a human range, nobody stands frozen 1.5 s,
    nothing slides by itself, the held coat's long moves come with her body, no tool creeps;
  - the six goals that need a built scene (`big`, the two `visible`, `clear`, the two probes) say BUILD on the layout.
- **One goal the layout cannot pass, and why:** `she watches the coat swing` (`looks`, `at: "peg"`, `max: 60`) measured
  **58°** in the checked layout. The coat and the peg hang beside her and slightly *behind* her facing (the peg is at
  z −0.02 while she stands at z +0.20 and faces the learner), so a neck simply cannot turn that far: standing where the
  coat must be seen (clear of it in x, so the learner sees the whole coat) puts the peg at her shoulder's side. She
  does turn and dip her head as far as it goes (`alive` look at the peg, 0.8-2.6 and 2.9-5.3). The goal allows 60°;
  if the built scene measures under it, it passes; a tighter number here would fail for a pose no body can make.
- After the build: `check_goals` with card w1207610, goals `plans/qwen/qplans/131-kakeru/goals.json`, loop 8. Her right
  hand has two reach windows, both aimed at the coat: 0-2.6 (so the hand is on the coat from the first frame, and the
  lift goal starts at 0.2) and 5.4-8 (it eases in over 0.4 s, so the second touch goal starts at 5.9). The second window
  runs to 8.0 on purpose: it keeps her hand on the coat across the loop's wrap, which is the one snap a shorter window
  gave.
- Note for the builder: `plan-check`'s own inspect pass ends with an internal error on this card
  (`tube.js pointAt` inside `reveal.js`) after it has measured everything and printed the goals; the card itself inspects
  cleanly (`node scripts/inspect.mjs w1207610 --quick`). If your run stops there, read the goals it printed before it.

## Lint notes

- `looks max 60`: see the goal note above — 58° is what a neck can do with the peg at her side and slightly behind
  her; the alternative is a person whose body hides the coat.

## Commit

`Qwen plans 掛ける (task 131)`, then the report `plans/qwen/done/131-plan-kakeru.md` as `Qwen report: 131-plan-kakeru`.