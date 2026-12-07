# Plan 133: 撮る "to take (a photograph)" (card w1298790), new scene `q-photo3`

Card: w1298790
Model: basalt
Reviewer: local
Inspect: --loop 8

A word card (撮る, とる). This plan is in words, with **goals** in `plans/qwen/qplans/133-toru/goals.json`, the checked
blockout in `plans/qwen/qplans/133-toru/layout.json` and the things it depends on in
`plans/qwen/qplans/133-toru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first. The scene plays on the word itself and
just to its right; the word stays in view. (Its earlier plans and scenes are not to be read or copied.)

**The idea a child should get:** a woman crouches down beside a cat that sits on the ground in front of her. She lifts a
camera up to her eye, turns it to aim at the cat, and **presses the shutter** — a white flash pops at the lens, the cat
startles and turns toward her, and a **printed snapshot of the cat** pops up in the air beside it and stays there while
she lowers the camera and looks at the picture. The thing everyone cares about is the flash and the picture that comes
out of it: 撮る is to take a photograph.

## Ideas
1. A woman lifts a camera to her eye, aims it at a cat sitting in front of her and presses the shutter: a flash pops at the lens, the cat startles and turns, and a printed snapshot of the cat appears in the air beside it while she looks at it. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A camera propped on a low garden wall facing a cat: its little light blinks twice, then a flash goes off, the cat jumps up with its ears forward, and a snapshot of the cat appears above the wall. Scores: instant 2, story 3, life 3, new 3, sense 2 = 13
3. A man aims a camera at a bird on a fence; the flash goes and the bird flies away, and the snapshot that pops up shows the empty fence. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13

**Pick: idea 1**

Payoff: 3.0 s: her thumb is on the shutter button from 2.60 and the **flash pops at the lens at 3.00** (0.40 s after the
press, inside 0.15-0.55 s of the cause); the cat startles at 3.10 and the **snapshot of the cat pops up at 3.40** and
stays on screen from 3.40 to 6.40 (3.0 s, well over the 0.4 s a result must stay) while she lowers the camera and looks
at it.

Child test, one sentence: she really lifts a camera to her eye, really points it at the cat, really presses its button,
a flash really goes off, and a picture of the cat really appears — what is on screen IS the meaning (とる / 撮る: she
takes the cat's photograph, the card's own sentence これは私の妹を撮った写真です).

Skills: act-it-out, hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

No verb template fits (there is no photograph verb in `plans/qwen/verbs/index.json`), so no `Verb:` line.

## Code

- `src/effects/vignettes/q-photo3.js` is a stub: replace it with the scene `q-photo3`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-photo3': VM(...)`). Keep the description; set the models
  (`['gal', 'cat']`) and the cost so the cost check passes: `pdc('gal')` (6) + `pdc('cat')` (1) + the camera object's 2
  draw calls + the snapshot's draw calls + the flash's 1.
- Imports line: `acts, timeline, bump, inOut, between` from `./timeline.js`; `actor` from `./model-kit.js`; `ADULT` from
  `./q-common.js`; `pop` from `./q-common.js`; `burst` from `../pieces/kit-things.js`; `OBJECTS` from
  `../pieces/objects/index.js`. No other helper; every number below is a literal or comes from those.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal` at `ADULT` height (0.9u; arm 0.28u, a hand reaches up to about y 0.80) | feet at x 0.72, z −0.20, turned −16° (facing the learner, turned a little toward the cat); the layout keys sway her turn −16° → −20° → −16° |
| the cat | `cat` (the model, `createModel('cat', { height: 0.2 * u })`, 1 draw call, clip `static`) | sits at x 0.44, z 0.22, facing the learner, turned 6° toward her; 0.2u tall (a little above its real 0.15u so the child sees it beside the woman, as `q-cat` does) |
| the camera | `camera` — the library object `camera` at scale 1.8 (`OBJECTS['camera'](u * 1.8)`) | 0.124 wide × 0.086 tall × 0.076 deep (real 0.13 × 0.09 × 0.08 m, shown 1.8x — see `objects.json`'s `scaleWhy`); held in her **right** hand, its origin (bottom middle) at (0.64, 0.46, 0.00) low and at (0.62, 0.66, 0.02) up at the eye |
| the snapshot | `photo` — the new object `photo1` at scale 1 (`OBJECTS['photo1'](u)`) | 0.18 wide × 0.24 tall × 0.012 deep (twice a real 3.5 × 5 print, see `scaleWhy`); white paper border, the cat printed on its front (+z); it pops up in the air at (0.26, 0.42, 0.30), tilted 12° toward the learner |
| the flash | `flash` — `burst(u, { s: 0.05, color: 0xffffff })`, `pop`ped | centred on the camera's lens, at (0.60, 0.68, 0.06) while it is up; `userData.flies = true` |

- **She holds the camera in one hand, the right:** `a.grip('R', <the camera's live middle every frame>, <a point from
  her hand to the camera>, 0.05 * u, k)` — the palm against the camera's side, never inside it (the camera is 0.124
  across, so r 0.05u is about its half-width) — then `a.hold(camera, 'R', group, 0.05 * u)`. Because the camera is held,
  set its position and turn from the layout's keys as the plan says and grip it at **its live middle**, never at a fixed
  point.
- **The camera's aim:** its lens faces +z in the object's own frame, so the layout's `turn` and `pitch` keys point it.
  Low at her chest: turn −8°, pitch 0. Up at her eye and aimed at the cat: turn −38°, pitch 40° (the lens then points
  down and to the left at the cat, which sits 0.4u away and 0.5u below). From the learner's seat the yaw is what shows:
  −38° still leaves 79% of the lens face turned toward the learner, so the round lens and the flash read.
- **The shutter press** is her thumb on the red button on the camera's top: at the eye pose the button is at
  **(0.60, 0.71, 0.03)**, so her hand stays at (0.68, 0.70, 0.03) — the camera's right-hand side, palm against it.
- **The snapshot** is a real object (never kit shapes): `OBJECTS['photo1'](u)`, in a group named `photo`. It is shown by
  `pop(photo, k, 0.26, 0.42, 0.30)` from 3.40 to 3.90 (k 0 → 1) and back to 0 from 6.40 to 6.90, so it grows out of
  nothing and shrinks away; nothing else of its own moves while it is up (`still` goal, ≤ 0.02u).
- **The flash** is one `burst`: `pop(flash, k, 0.60, 0.68, 0.06)` with k up over 3.00-3.15 and down over 3.15-3.45, so it
  is a soft puff (s·u wide: 0.05·u), never a speck, and never over anyone's eyes.
- Nothing is worn. Her left hand stays at her side all loop except one gesture (below); `a.alive` moves it otherwise.

## Timing (loop 8 s; the strokes draw until then, `v` is seconds into the loop)

Every frame, in this order: `who.pose('Idle', t)`, then `who.alive(v, { loop: 8 })`, then her bow, then her look, then
her hand reach, then the camera's own place from the keys, then the snapshot's pop, then the flash's pop.

- **0 to 1.0:** `Idle`. She holds the camera low at her chest, its lens level, and looks at the cat (`looks` window
  0.4-1.2); the cat sits facing the learner; her body breathes and shifts its weight (the layout's turn keys).
- **1.0 to 1.8: the lift.** She raises the camera from her chest to her eye (its middle from y 0.50 to y 0.70, 0.20u up)
  and turns it from −8° to −38° (30°) toward the cat while it tips down 40° to aim at it; her torso tips forward a
  little (`a.bow(0.15)` eased in and out over 0.4 s inside 1.2-3.6) so she looks over the top. Her right hand goes up
  with it (the `moves up` goal measures 1.1-1.8, ≥ 0.08u of its 0.20u).
- **1.8 to 2.6: aiming.** She holds still and looks through the camera (`still` on the camera, ≤ 0.02u); her glance stays
  on the cat.
- **2.6 to 2.8: the press.** Her thumb presses the red shutter button on the camera's top at (0.60, 0.71, 0.03); the
  button goes down 0.004u and comes back (a `bump(v, 2.62, 0.2)` on the camera's own y, so the camera dips a hair and
  returns — under the 0.02u `still` bar of the aiming window and back at 0 by 2.9).
- **3.0: the flash** (0.40 s after the press): the white burst pops at the lens from 3.00 to 3.45.
- **3.1 to 3.7: the cat startles.** It lifts 0.03u off the ground and turns from 6° to 22° (toward the learner and her),
  then settles back to 6° by 4.6 (`moves up` on the cat, 3.2-3.7, ≥ 0.02u).
- **3.4 to 3.9: the snapshot pops up** beside the cat at (0.26, 0.42, 0.30), tilted 12° toward the learner, showing the
  cat's picture. It stays until 6.40.
- **3.9 to 5.0: she lowers the camera** back to her chest (turn −38° → −8°, pitch 40° → 0, 3.9-4.8) and **looks at the
  picture** (`looks` window 4.2-6.0; the layout turns her head to it) and dips her head once toward it (a forward tilt
  of the Head bone about 0.2 rad, eased in and out over 0.4 s inside 4.6-5.2; `a.nod` oscillates, so drive the Head bone
  by hand). Her left hand comes up to chest height in front of her at (0.80, 0.56, 0.02) over 4.4-5.2 and down again
  (0.24u from her shoulder against a 0.28u arm) as if pointing at the picture.
- **5.0 to 6.4:** she goes on looking at the picture; the cat turns back to face the learner (22° → 6° over 5.0-6.0);
  the snapshot stays up.
- **6.4 to 7.0:** the snapshot shrinks away (6.40-6.90) and her glance eases back toward the front (the look window ends
  at 6.0).
- **7.0 to 8.0:** `Idle`, the camera low at her chest, the cat facing the learner, nothing in the air: the loop ends
  exactly where it started.

Every moved thing is back at its t = 0 place and pose by 8.0; the snapshot shrinks to nothing and is not needed again,
so nothing has to grow back.

## Goals and checks

- `plans/qwen/qplans/133-toru/goals.json` — the checks below, all named here: the learner sees the woman (85), the cat
  (60) and the kanji (95); her hand is on the camera while she aims (1.9-2.7); her hand goes up as she lifts it
  (1.1-1.8); the camera turns toward the cat as she lifts it (1.1-1.8, ≥ 25°); the camera is steady while she aims
  (2.0-2.6); the cat lifts as the flash goes (3.2-3.7); nothing passes through her or the cat; she watches the snapshot
  after it appears (4.2-6.0); and the two picture questions.
- **No `big` goal on the camera or the snapshot, and why:** `big` measures a thing's seen box **area** against the
  kanji's. A real compact camera is 0.13 × 0.09 m = 0.069 × 0.048 u and even at 1.8x it covers about 1% of the kanji's
  box, and a print at twice real size about 3%: both are far under the 5% floor a `big` goal may have, so a `big` goal
  here would be noise. The camera and the snapshot are therefore measured by `visible` (they are in the learner's
  picture), by their own motion goals and by the two picture questions, and the woman herself is the big thing in view.
- Two picture questions (`scripts/probe.mjs`, the word hidden, the choices reordered and asked twice). Each moment is a
  list (`"t": [2.2, 2.2]` for one moment, several numbers for a strip); a bare scalar `t` crashes the inspector:
  1. `the camera reads as a camera` at t+2.2: **what is up at the woman's face** — a camera / a telephone / a book / a
     bowl of rice / a hairbrush. Answer: a camera. (A weak build could read as a phone held up; the object's own task
     checks `camera` alone.)
  2. `the payoff` over the strip t+1.0, t+3.6, t+5.4: **what changes from picture 1 to picture 3** — a flash goes off and a
     printed picture of the cat appears in the air / the cat runs away / the woman puts the camera down on the ground /
     the woman gives the cat a fish. Answer: the first. This is the whole point of 撮る.
- Checks run on the layout (`plans/qwen/qplans/133-toru/layout.json`) — see the last report's numbers in the report
  file; every goal the blockout can measure passes, the two picture questions say BUILD until the scene is built.
- After the build: `check_goals` with card w1298790, goals `plans/qwen/qplans/133-toru/goals.json`, loop 8; then the
  usual checks from the README (`node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-photo3$"`), one full inspect run and the orbit render. Ask yourself:
  would a child see a camera go up, a flash go off, and a picture of the cat appear?

## Lint notes

- (filled in after `plan-lint` runs)

## Commit

`Qwen plans 撮る (task 133)`, then the report `plans/qwen/done/133-plan-toru.md` as `Qwen report: 133-plan-toru`.