> **Build from Qwen's own plan** (planning task 132-plan-tsukeru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `tv2`, `desk` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['tv2'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 132: つける "to turn on; to switch on" (card w1610400), new scene `q-switch-on3`

Card: w1610400
Model: basalt
Reviewer: local
Inspect: --loop 8

A word card (つける, kana-only: the word is drawn in the word's look). This plan is in words, with **goals** in
`plans/qwen/qplans/132-tsukeru/goals.json`, the checked blockout in `plans/qwen/qplans/132-tsukeru/layout.json` and the
things it depends on in `plans/qwen/qplans/132-tsukeru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first. The scene
plays on the word itself and just to its right; the word stays in view.

**The idea a child should get:** a woman stands beside a low wooden desk with a flat TV on it, its screen dark. She
reaches out and **presses the TV's power button with one finger** — and the screen lights up at once with a bright
picture (a blue sky, a sun, green hills) while the little power light turns from red to green. She takes her hand off,
watches the picture and nods. The thing everyone cares about is the screen going from dark to bright: つける is to turn
something on.

## Ideas
1. A woman beside a desk with a flat TV on it presses its power button with one finger; the dark screen lights up with a bright picture and she takes her hand off and watches it. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A dark TV on a desk in a night room: its screen stays dark for a while, then lights up by itself with a bright picture and stays lit while the room around it brightens. Scores: instant 3, story 2, life 1, new 3, sense 2 = 11
3. A woman flicks a wall switch by a door with one finger; a hanging bulb over the table lights up and she smiles at it. Scores: instant 3, story 3, life 3, new 1, sense 3 = 13

**Pick: idea 1**

Payoff: 2.2 s: her finger is on the button from 2.05 and the screen goes dark → bright at 2.20 (0.15 s after the touch
lands, inside 0.15-0.55 s of the cause); the lit screen then stays on screen from 2.20 to 7.00 s (4.8 s, well over the
0.4 s a result must stay) while her hand is empty at her side and she watches it.

Child test, one sentence: she really presses the button, the dark screen really lights up with a picture, and her hand
really leaves it — what is on screen IS the meaning (つける, the card's own sentence: テレビをつけて).

Skills: act-it-out, hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-switch-on3.js` is a stub: replace it with the scene `q-switch-on3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-switch-on3': VM(...)`). Keep the description; set the models
  (`['gal3', 'tv2', 'desk']`) and the cost so the cost check passes: `pdc('gal3')` plus the two TV instances' four draw
  calls (`tv2` is 2 dc each, off and on) plus the desk's draw calls (`VM` counts them; read the object's own file).
- Imports line: `acts, timeline, bump, inOut, between` from `./timeline.js`; `actor` from `./model-kit.js`; `ADULT`
  from `./q-common.js`; `burst` from `../pieces/kit-things.js`; `OBJECTS` from `../pieces/objects/index.js`. No other
  helper; every number below is a literal or comes from those.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal3` at `ADULT` height (0.9u, 0.93u tall; arm 0.28u, a hand reaches up to about y 0.83) | feet at x 0.80, z −0.12, turned −32° (facing the learner, turned a little toward the TV); measured in the layout: shoulders y 0.55, head bone 0.64, top 0.93 |
| the desk | `desk` — the library object `desk` at scale 0.9 (`OBJECTS['desk'](u * 0.9)`) | 0.525 wide × 0.344 tall × 0.286 deep (the object is 0.583 × 0.382 × 0.318 at scale 1), bottom middle at x 0.29, z −0.16 (it spans x 0.03-0.55, z −0.30-0.02), top surface at y 0.344; wood |
| the TV | `tv` — the library object `tv2` at scale 1.2 (`OBJECTS['tv2'](u * 1.2, { on })`) | 0.50 wide × 0.38 tall × 0.14 deep; its base plate rests on the desk top, its origin at x 0.29, y 0.344, z −0.19; its screen faces the learner (+z) |

- **The TV is two instances of the same library object**, built once at setup and never edited:
  `tvOff` = `OBJECTS['tv2'](u * 1.2, { on: 0 })` (dark screen, red power light) and `tvOn` = `OBJECTS['tv2'](u * 1.2,
  { on: 1 })` (bright sky-and-hills screen, green power light), both in a group named `tv` at the same place, x 0.29,
  y 0.344, z −0.19. `tv2` takes `on` when it is built, so the switch is the two states, not an animated material.
  Name the group `tv.name = 'tv'` (the goals measure it by that name); the two inner groups may be named `tvOff` /
  `tvOn` but no goal looks for them.
- **Which one shows is a plain switch at 2.20 s** (a real TV switch is instant, so there is nothing to ease): every
  frame `tvOff.visible = v < 2.2 || v >= 7.0`, `tvOn.visible = !tvOff.visible`. A warm flash hides the flip:
  `burst(u * 0.16, { s: 0.05 })` (s·u wide, so 0.05·u of it is a soft puff, not a speck), centred on the screen at
  (0.29, 0.56, −0.165), shown from 2.20 to 2.55 with `pop`, and the same at 7.00 to 7.35 when it goes dark;
  `mesh.userData.flies = true` on it (a flash in the air is not a fault).
- **Her finger presses the power button, which `tv2` puts at the bezel's bottom-right corner**: the object's own light
  is at (0.19, 0.062, 0.014) of its 0.42 × 0.32 body, so at scale 1.2 with the origin at (0.29, 0.344, −0.19) the
  button is at **(0.518, 0.418, −0.173)**. Her hand rests **against the TV's front, never inside it**: aim the reach at
  (0.535, 0.42, −0.14) — the layout measures 0.008u from the hand's skin to the TV's surface there (12 of 475 skin
  points within 0.01u), and the `touches` goal passes. Do not aim further in (the hand would pass into the bezel) and
  do not aim further out toward the learner (the skin leaves the surface and the `touches` goal then fails).
- Her reach is 0.27-0.28u against a 0.28u arm (the layout's numbers), and she bows forward from the waist so the button
  is comfortably in reach: `a.bow(0.3)` eased in and out over 0.4 s inside 1.4-2.7 for the first press, and a smaller
  `a.bow(0.2)` inside 6.1-7.6 for the loop's second reach. **Do not move her feet.**
- Nothing else is worn or carried. Her left hand stays at her side all loop except for one gesture (below); only
  `a.alive` moves it otherwise.

## Timing (loop 8 s; the strokes draw until then, `v` is seconds into the loop)

- Every frame, in this order (the blockout's order): `who.pose('Idle', t)`, then `who.alive(v, { loop: 8, glanceK: 1 - lookK })`
  for breath and weight shift, then her bow, then `who.lookAt(<the screen's centre, (0.29, 0.56, −0.165)>, lookK)` so
  her head turns to the screen from its bowed position, then her hand reaches (`handTo`). `lookK` eases in and out over
  0.4 s inside each look window and the two windows do not overlap, so
  `lookK = inOut(v, 0.4, 0.4, 1.2, 0.4) + inOut(v, 2.6, 0.4, 5.4, 0.4)`: she looks at the TV before the press
  (0.4-1.6) and at the lit screen after it (2.6-5.8). The layout measures her face at most 1° off the TV inside the
  `looks` goal's window (3.0-5.4), far inside the 60° it allows.
- **0 to 1.2:** `Idle`, breathing and a weight shift; the TV dark, her hands at her sides; she looks at the TV.
- **1.2 to 1.6: the reach starts** (0.4 s of easing, so her hand is not "on" the button before 2.0): her right hand
  rises and reaches out across toward the button while her torso tips forward (`a.bow(0.3)` from 1.4). The hand moves
  up 0.14u, toward the kanji 0.17u and toward you 0.11u between 1.7 and 2.1 (the `moves up` goal needs ≥ 0.08u up).
- **1.6 to 2.0:** the hand closes in on the button; it is at (0.535, 0.42, −0.14) from 2.0 on.
- **2.05 to 2.45: the press.** Her finger is against the TV at the button (`touches`, `point` goals). The screen flips
  to the bright one at **2.20** and the warm flash pops there from 2.20 to 2.55.
- **2.45 to 2.9: she lets go.** Her hand eases off the front and down to her side (the reach ends at 2.5); her bow
  straightens back (it eases out over 2.3-2.7). From 2.45 on nothing of hers touches the TV.
- **2.9 to 5.4: she watches the picture (the payoff).** She looks at the screen (`looks` goal, 3.0-5.4; the layout
  measures her face at most 1° off it), her body sways a little (its turn goes −32° at 0 → −36° at 3 → −33° at 4.6 →
  −36° at 6 → −32° at 8, all inside the layout's keys, back at the start), her left hand comes up to chest height in
  front of her at (0.75, 0.60, 0.14) over 3.3-4.3 (`a.handTo('L', that point, k)`, 0.28u from her shoulder — the arm's
  length) as if showing the picture, then down again, and she dips her head once toward the screen (a small forward
  tilt of the Head bone, about 0.2 rad, eased in and out over 0.4 s around 4.3-4.7; `a.nod` oscillates, so drive the
  Head bone by hand). The lit screen stays on from 2.20 to 7.00.
- **5.4 to 6.1:** her glance eases back to the front (the look window ends at 5.8, so over 5.4-5.8 her head returns
  from the screen to a point in front of her); her hand is at her side, her body still swaying (the keys above).
- **6.1 to 7.3: the loop comes back.** A smaller bow (`a.bow(0.2)`, 6.1-7.6) tips her forward again and her right hand
  rises to the button (the reach runs 6.4-7.3, so it is on the button by 6.8) and presses once more: the screen goes
  dark at **7.00** with the same flash (7.00-7.35). This is only the loop returning to its start — the meaning lands at
  2.20 — and it is why t = 8 looks exactly like t = 0.
- **7.3 to 8.0:** her hand back at her side, `Idle`, the dark TV, her body at its t = 0 turn: the loop closes.

Every moved thing is back at its t = 0 place and pose by 8.0; nothing shrinks or vanishes for good, so nothing has to
grow back.

## Goals and checks

- `plans/qwen/qplans/132-tsukeru/goals.json` — 10 goals, all named here: the TV shows big (12%); the learner sees the
  woman (85) and the kanji (95); her finger is at the button (2.0-2.4) and her hand really touches the TV there
  (2.1-2.4, i.e. from the reach's start 1.6 + the 0.4 s ease); her hand moves up as it reaches (1.7-2.1, ≥ 0.08u); she
  watches the lit screen (3.0-5.4, at most 60°); nothing passes through her; and the two picture questions.
- Two picture questions (`scripts/probe.mjs`, the word hidden, the choices reordered and asked twice). Each moment is
  written as a list — `"t": [3.2, 3.2]` for one moment, `"t": [1.2, 3.4, 5]` for a strip — a bare scalar `t` crashes
  the inspector (`inspect.mjs` reads `g.t[0]` and `g.t[1]`):
  1. `the TV reads as a TV on its own` at t+3.2: **what is standing on the desk next to the woman** — a television / a
     radio / a laptop / a picture frame / a microwave. Answer: a television. (A weak build could read as a radio or a
     picture frame; `tv2` is checked alone by its own object task.)
  2. `the payoff` over the strip t+1.2, t+3.4, t+5.0: **what changes from picture 1 to picture 3** — the screen lights
     up with a bright picture on it / the desk tips over / the woman switches the TV off / the TV moves onto the floor.
     Answer: the first. This is the whole point of つける and the hardest thing for a still frame to show.
- Checks run on the layout (`plans/qwen/qplans/132-tsukeru/layout.json`), last run **14 of 14 PASS (2 more only once
  built)** — every goal the blockout can measure passes; the two picture questions say BUILD until the scene is built:
  - reaches: the two right-hand reaches (1.6-2.5 and 6.4-7.3) are 0.27-0.28u from the shoulder and the left hand's
    gesture (3.3-4.3) is 0.28u, all against a 0.28u arm — OK, no TOO FAR;
  - `touches: tv` PASSes (0.008u from skin to surface, 12 of 475 skin points within 0.01u) at the aim point above;
  - `looks` PASSes at 1° worst (she stands at x 0.80 turned −32°, behind the desk's front line, so the screen is in
    front of her body plane and her neck does not have to twist);
  - no snaps, the loop's end meets its start, every elbow and neck stays in a human range, nobody stands frozen 1.5 s,
    nothing slides by itself, no held thing creeps;
  - `seat.jpg` (the blockout's own learner's view at plan-check's default moments t+1, t+3, t+5) shows the desk and TV
    on the word's right with the woman beside them and the word clear.
- After the build: `check_goals` with card w1610400, goals `plans/qwen/qplans/132-tsukeru/goals.json`, loop 8; then the
  usual checks from the README (`node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-switch-on3$"`), one full inspect run and the orbit render. Ask
  yourself: would a child see a dark screen light up when she presses it?

## Lint notes

- `plan-lint` on this plan: **0 errors, 0 warnings**. (It wants the `touches` goal inside the reach's eased window —
  1.6 + 0.4 = 2.0 to 2.5 — so it is 2.1-2.4, and it needs the layout's `tv` to carry a `box` [0.5, 0.38, 0.14] so a
  hand goal on a library object can be checked; both are in the files.)
- The idle warning is answered by the beats, not by a note: the action runs 1.2-7.3 with her body swaying in between
  (the layout's keys), so no 3 s stretch is still.
- The blockout's inspect pass prints one fault, `mesh tv (white): FLOATS ABOVE mesh tv (grey/dark brown) (gap 0.03u)`.
  It is the `tv2` object's own screen decal: `tv2` draws the screen as a flat decal stuck to the bezel's front
  (z 0.015 local), inset within the bezel frame, so the decal's bottom edge sits 0.03u above the bezel's bottom edge.
  The support check measures vertical gaps, so a decal on a vertical face always reads as floating above whatever is
  below it. The built scene shows the same line (the object is built as-is); it is not a placement error — do not move
  the decal into the bezel (it would z-fight or hide the screen).

## Commit

`Qwen plans つける (task 132)`, then the report `plans/qwen/done/132-plan-tsukeru.md` as `Qwen report: 132-plan-tsukeru`.