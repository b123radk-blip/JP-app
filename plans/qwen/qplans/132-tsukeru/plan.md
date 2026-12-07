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
| the woman | `gal3` at `ADULT` height (0.9u, 0.93u tall; arm 0.28u, a hand reaches up to about y 0.83) | feet at x 0.80, z −0.22, turned −32° (facing the learner, turned a little toward the TV); measured in the layout: shoulders y 0.55, head bone 0.64, top 0.93 |
| the desk | `desk` — the library object `desk` at scale 1 (`OBJECTS['desk'](u)`) | 0.58 wide × 0.38 tall × 0.32 deep, bottom middle at x 0.34, z −0.16 (it spans x 0.05-0.63, z −0.32-0.00); wood |
| the TV | `tv` — the library object `tv2` at scale 1.2 (`OBJECTS['tv2'](u * 1.2, { on })`) | 0.50 wide × 0.38 tall × 0.14 deep; its base plate rests on the desk top, its origin at x 0.34, y 0.382, z −0.19; its screen faces the learner (+z) |

- **The TV is two instances of the same library object**, built once at setup and never edited:
  `tvOff` = `OBJECTS['tv2'](u * 1.2, { on: 0 })` (dark screen, red power light) and `tvOn` = `OBJECTS['tv2'](u * 1.2,
  { on: 1 })` (bright sky-and-hills screen, green power light), both in a group named `tv` at the same place, x 0.34,
  y 0.382, z −0.19. `tv2` takes `on` when it is built, so the switch is the two states, not an animated material.
  Name the group `tv.name = 'tv'` (the goals measure it by that name); the two inner groups may be named `tvOff` /
  `tvOn` but no goal looks for them.
- **Which one shows is a plain switch at 2.20 s** (a real TV switch is instant, so there is nothing to ease): every
  frame `tvOff.visible = v < 2.2 || v >= 7.0`, `tvOn.visible = !tvOff.visible`. A warm flash hides the flip:
  `burst(u * 0.16, { s: 0.05 })` (s·u wide, so 0.05·u of it is a soft puff, not a speck), centred on the screen at
  (0.34, 0.60, −0.16), shown from 2.20 to 2.55 with `pop`, and the same at 7.00 to 7.35 when it goes dark;
  `mesh.userData.flies = true` on it (a flash in the air is not a fault).
- **Her finger presses the power button, which `tv2` puts at the bezel's bottom-right corner**: the object's own light
  is at (0.19, 0.062, 0.014) of its 0.42 × 0.32 body, so at scale 1.2 with the origin at (0.34, 0.382, −0.19) the
  button is at **(0.568, 0.456, −0.173)**. Her hand rests **against the TV's front, never inside it**: aim the reach at
  (0.585, 0.46, −0.155) — the layout measures 19 of 475 skin points within 0.01u of the TV's surface there, and the
  goal `touches` passes. Do not aim further in (the hand would pass into the bezel) and do not aim further out (the
  `touches` goal then fails: at z −0.125 the gap is 0.029u).
- Her reach is 0.25u against a 0.28u arm (the layout's numbers), and she bows a little (`a.turn('Torso', 0.16, 0, 0)`,
  eased in and out over 0.4 s inside 1.4-2.7) so the button is comfortably in reach. **Do not move her feet.**
- Nothing else is worn or carried. Her left hand stays at her side all loop (only `a.alive` moves it).

## Timing (loop 8 s; the strokes draw until then, `v` is seconds into the loop)

- Every frame, right after `who.pose('Idle', t)`: `who.alive(v, { loop: 8, look: <the TV's screen point>, lookK })` —
  she looks at the TV before the press and at the lit screen after it; nobody stands frozen. The layout measures her
  face at most 51° off the TV in those windows, inside the 60° the `looks` goal allows.
- **0 to 1.2:** `Idle`, breathing and a weight shift; the TV dark, her hands at her sides; she looks at the TV.
- **1.2 to 1.6: the reach starts** (0.4 s of easing, so her hand is not "on" the button before 2.0): her right hand
  rises and reaches out across toward the button, her torso tipping 0.16 forward (`a.turn('Torso', ...)`). The hand
  moves up 0.18u and out 0.18u between 1.7 and 2.1 (a goal).
- **1.6 to 2.0:** the hand closes in on the button; it is at (0.585, 0.46, −0.155) from 2.0 on.
- **2.05 to 2.45: the press.** Her finger is against the TV at the button (`touches`, `point` goals). The screen flips
  to the bright one at **2.20** and the warm flash pops there from 2.20 to 2.55.
- **2.45 to 2.9: she lets go.** Her hand eases off the front and down to her side; her torso straightens back over the
  same 0.4 s. From 2.45 on nothing of hers touches the TV.
- **2.9 to 5.6: she watches the picture (the payoff).** She looks at the screen (`looks` goal, 3.0-5.4; the layout
  measures her face at most 49° off it), her body sways a little (its turn goes −32° at 3.0 → −36° → −33° at 4.6 →
  −36° at 6.0 → −32° at 8.0, all inside the layout's keys, back at the start), her left hand comes up to chest height
  in front of her at (0.75, 0.60, 0.05) — `a.handTo('L', that point, inOut(v, who, 3.3, 1, 0.4))`, 0.28u from her
  shoulder, the arm's length — as if showing the picture, then down again by 4.6, and she dips her head once
  (`a.nod` is unreliable: use `a.turn('Head', 0.2 * inOut(v, who, 4.3, 0.5, 0.4))`). The lit screen stays on from
  2.20 to 7.00.
- **5.6 to 6.4:** her glance eases back to the front (the `alive` look point blends from the screen to a point in front
  of her at chest height); her hand is at her side, her body still swaying (the keys above).
- **6.4 to 7.0: the loop comes back.** Her right hand rises again to the button (the reach runs 6.4-7.3, so it is on the
  button by 6.8) and presses once more: the screen goes dark at **7.00** with the same flash (7.00-7.35). This is only
  the loop returning to its start — the meaning lands at 2.20 — and it is why t = 8 looks exactly like t = 0.
- **7.3 to 8.0:** her hand back at her side, `Idle`, the dark TV, her body at its t = 0 turn: the loop closes.

Every moved thing is back at its t = 0 place and pose by 8.0; nothing shrinks or vanishes for good, so nothing has to
grow back.

## Goals and checks

- `plans/qwen/qplans/132-tsukeru/goals.json` — 10 goals, all named here: the TV shows big (12%); the learner sees the
  woman (85) and the kanji (95); her finger is at the button (2.0-2.4) and her hand really touches the TV there
  (2.1-2.4, i.e. from the reach's start 1.6 + the 0.4 s ease to its end 2.5); her hand moves up as it reaches
  (1.7-2.1); she watches the lit screen (3.0-5.4, at most 60°); nothing passes through her; and the two picture
  questions.
- Two picture questions (`scripts/probe.mjs`, the word hidden, the choices reordered and asked twice):
  1. `the TV reads as a TV on its own` at t+3.2: **what is standing on the desk next to the woman** — a television / a
     radio / a laptop / a picture frame / a microwave. Answer: a television. (A weak build could read as a radio or a
     picture frame; `tv2` is checked alone by its own object task.)
  2. `the payoff` over the strip t+1.2, t+3.4, t+5.0: **what changes from picture 1 to picture 3** — the screen lights
     up with a bright picture on it / the desk tips over / the woman switches the TV off / the TV moves onto the floor.
     Answer: the first. This is the whole point of つける and the hardest thing for a still frame to show.
- Checks run on the layout (`plans/qwen/qplans/132-tsukeru/layout.json`), last run `9 of 9 PASS` for every goal the
  blockout can measure (the `big`, the two `visible`, the button `point`, `clear` and the two probes say BUILD until
  the scene is built):
  - reaches: the two right-hand reaches (1.6-2.5 and 6.4-7.3) are 0.25-0.28u from the shoulder and the left hand's
    gesture (3.3-4.3) is 0.28u, all against a 0.28u arm — OK, no TOO FAR;
  - `touches: tv` PASSes (20 of 475 skin points within 0.01u) at the aim point above;
  - `looks` PASSes at 49° worst (she stands at x 0.80 turned −32°, behind the desk's front line, so the screen is in
    front of her body plane and her neck does not have to twist);
  - no snaps, the loop's end meets its start, every elbow and neck stays in a human range, nobody stands frozen 1.5 s,
    nothing slides by itself, no held thing creeps;
  - `seat.jpg` (the blockout's own learner's view at t+1, t+2.2, t+3.4) shows the desk and TV on the word's right with
    the woman beside them and the word clear.
- **One tooling note for the builder, not a plan problem:** on this card `node scripts/inspect.mjs w1610400 --recipe
  <the blockout> --goals <goals.json> --times <moments>` crashes inside the app's own kanji reveal (`reveal.js` →
  `tube.js` `pointAt`; a kana-only word card), so `plan-check`'s picture pass reports `inspect did not finish` while
  its goals, reaches, motion and realism lines all pass and `seat.jpg` is written. The same inspect runs fine
  **without `--goals`**, fine **with `--scan 0.5` and the goals**, and fine with a single `--times` moment. So for the
  built scene use `check_goals` (numbers) plus `node scripts/inspect.mjs w1610400 --goals … --scan 0.5 --loop 8`
  (the pictures) and, if that still crashes, inspect without `--goals`.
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
- The blockout's inspect pass prints faults about its own primitive placement (the TV's base plate on the desk top, a
  hand resting on the TV's front while it presses): artefacts of a blockout, not of the built scene.

## Commit

`Qwen plans つける (task 132)`, then the report `plans/qwen/done/132-plan-tsukeru.md` as `Qwen report: 132-plan-tsukeru`.