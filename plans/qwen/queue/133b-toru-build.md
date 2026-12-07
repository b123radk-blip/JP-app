> **Build from Qwen's own plan** (planning task 133-plan-toru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `camera`, `photo1` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['camera'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 133: 撮る "to take (a photograph)" (card w1298790), new scene `q-photo3`

Card: w1298790
Wait: 133b-toru-build-obj-photo1.md
Model: basalt
Reviewer: local
Inspect: --loop 8

A word card (撮る, とる — "to take (a photograph)"). This plan is in words, with **goals** in
`plans/qwen/qplans/133-toru/goals.json`, the checked blockout in `plans/qwen/qplans/133-toru/layout.json` and the things
it depends on in `plans/qwen/qplans/133-toru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first (above all "Hold a
thing" and "People"). The scene plays on the word itself and just to its right; the word stays in view. Its earlier
plans and scenes (064, 074, `q-photo.js`, `q-photo2.js`) are not to be read or copied: this is a fresh scene.

**The idea a child should get:** a woman stands beside a low garden wall where a shiba dog sits. She holds a camera up
at her eye, pointed down at the dog, and **presses its shutter button** — a white flash pops at the lens, and the
camera **hands up its picture**: a printed snapshot of the dog pops out of the camera's top, arcs through the air and
settles hovering beside the dog; the shiba turns toward her at the click, and she lowers the camera and looks at the
picture. The thing everyone cares about is the flash and the picture the camera gives out of it: 撮る is to take a
photograph.

## Ideas
1. A woman holds a camera up at her eye, points it at a shiba sitting on a low garden wall and presses its shutter: a flash pops at the lens and the camera hands up its picture — a printed snapshot pops out of the camera's top, arcs through the air and settles hovering beside the dog, the shiba turns toward her at the click, and she lowers the camera and looks at the print. Scores: instant 3, story 3, life 3, new 3, sense 3 = 15
2. [no person] A camera propped on the low garden wall facing a shiba: its little light blinks twice, then a flash goes off, the dog turns and its tail lifts, and a snapshot of the dog appears above the wall. Scores: instant 2, story 3, life 3, new 3, sense 2 = 13
3. A man aims a camera at a bird on the wall; the flash goes and the bird flies away, and the snapshot that pops up shows the empty wall. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13

**Pick: idea 1**

How idea 1 was improved where the first judge found it weak (it rated the old idea 1 9 — "the plain action of a person
with a camera — the dog's turn is the only life and nothing is surprising"): the **surprise** is now the camera handing
up its own picture — the print pops out of the camera's top and flies to hover beside the dog, which no plain "person
photographs" scene has and which a child accepts because a camera giving a photo is how an instant camera works
(new 3); the **life** is no longer only the dog's turn — the print itself flies and settles in the air, the woman's
glance follows it from the lens to the air and her hand points at it, and the dog turns at the click (life 3); the
**story** has a real cause and result chain (press → flash → print out → dog turns → she checks it) instead of a
flash with nothing after it (story 3). Sense stays high: the dog reacts to the click like a dog, the camera gives a
print like the instant cameras children know, and she does exactly what a person photographing a dog does.

Payoff: 1.6 s: her thumb is on the shutter button from 1.25 and the **flash pops at the lens at 1.60**; the **print
pops out of the camera's top at 1.75** (0.15 s after the flash, inside 0.15-0.55 s of the cause) and arcs over to
settle beside the dog by 2.38, staying on screen from 2.38 to 6.8 (4.4 s, well over the 0.4 s a result must stay) while
the shiba turns toward her at 1.70 and she lowers the camera and looks at it.

Child test, one sentence: she really lifts a camera to her eye, really points it at the dog, really presses its button,
a flash really goes off, and a **printed picture of the very dog comes out of the camera** and stays in the air — what
is on screen IS the meaning (撮る, the card's own sentence これは私の妹を撮った写真です).

Skills: act-it-out, hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

No verb template fits: `plans/qwen/verbs/index.json` has sweep, hand-over, wear-face, wear-head, unlock-open, leap and
eat-drink, and none of them is a photographing action, so there is no `Verb:` line.

## Code

- `src/effects/vignettes/q-photo3.js` is a stub: replace it with the scene `q-photo3`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-photo3': VM(...)`). Keep the description; set the models
  (`['gal', 'shiba']`) and the cost so the cost check passes: `pdc('gal')` (6) + `pdc('shiba')` (6) + the camera
  object's 2 draw calls + the snapshot's own draw calls (read `objects.json`'s budget, 3) + the flash's 1.
- Imports line: `acts, timeline, bump, inOut, between` from `./timeline.js`; `actor` from `./model-kit.js`; `ADULT`,
  `pop` from `./q-common.js`; `burst` from `../pieces/kit-things.js`; `OBJECTS` from `../pieces/objects/index.js`. No
  other helper; every number below is a literal or comes from those.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal` at `ADULT` height (0.9u; the layout measures her 0.93u tall, shoulders y 0.55, head bone 0.64, arm 0.28u so a hand reaches up to about y 0.83) | feet at x 0.80, z −0.12, turned −18° (facing the learner, turned a little toward the dog); the layout keys sway her turn −18° → −21° (t+2.6) → −15° (t+4.8) → −19° (t+6.4) → −18° (t+8) |
| the shiba | `shiba` (`actor('shiba', 0.25 * u)`, clip `Idle` the whole loop, 6 draw calls) | sits **on the wall** at x 0.50, y 0.18, z 0.30, facing the learner, turned 8° toward her; 0.25u tall (a real shiba's head is about 0.4 m, so 0.21u: a little above real so the child sees it, as `q-cat` does its cat); its head bone is at y 0.39 |
| the low garden wall | `wall` — a plain stone box, 0.36 wide × 0.18 tall × 0.24 deep, #8d8577 | bottom middle at x 0.48, y 0, z 0.28 (it spans x 0.30-0.66, z 0.16-0.40); its top at y 0.18 is where the shiba sits. A plain shape on purpose: nothing goes into it and no contact depends on it |
| the camera | `camera` — the library object `camera` at scale 1.8 (`OBJECTS['camera'](u * 1.8)`) | 0.124 wide × 0.086 tall × 0.076 deep (real 0.13 × 0.09 × 0.08 m, shown 1.8x — see `objects.json`'s `scaleWhy`); held in her **right** hand; its origin (bottom middle) is at **(0.68, 0.60, 0.00) up at her eye** (its middle at y 0.643, turn −31°, pitch 36°, aimed down at the shiba) and at **(0.72, 0.42, −0.02) low at her chest** (middle y 0.463, turn 0°, pitch 0) |
| the snapshot | `photo` — the new object `photo1` at scale 1 (`OBJECTS['photo1'](u)`), in a group named `photo` | 0.17 wide × 0.22 tall × 0.006 deep (twice a real 16 × 21 cm print, see `scaleWhy`); white paper border, the shiba printed on its front (+z); it pops out of the camera's top at (0.64, 0.70, 0.05), arcs through (0.48, 0.62, 0.24) and settles at (0.30, 0.46, 0.38), turned 8° and pitched 12°, just above and left of the shiba's head, and stays there |
| the flash | `flash` — `burst(u, { s: 0.05, color: 0xffffff })`, `pop`ped | centred in front of the lens at (0.63, 0.59, 0.08) while the camera is up; `mesh.userData.flies = true` |

- **She holds the camera in one hand, the right, palm against its side — never inside it:** every frame
  `a.grip('R', <the camera's live middle>, <a point from her hand toward the camera>, 0.05 * u, k)` (the camera is
  0.124u across, so r 0.05u is about its half-width) and then `a.hold(camera, 'R', group, 0.05 * u)`. Grip **its live
  middle**, never a fixed point, because the camera moves with her hand.
- **The reach points** (what the layout measures): the camera's side at (0.75, 0.645, 0.05) while it is up (0.26u from
  her shoulder against a 0.28u arm — OK) and (0.80, 0.46, −0.02) at her chest (0.20u). The layout measures 0.006u from
  her hand's skin to the camera's surface there and no skin point inside it, so `touches` passes and `clear gal`
  passes too. Do not aim further into the camera (her fist would pass through it) and not further out (the skin would
  leave the surface).
- **The camera's aim:** the object's lens faces +z in its own frame, so the layout's `turn` and `pitch` keys point it.
  At her eye: turn −31°, pitch 36° — the lens then points down and to the left at the shiba's head, which sits 0.35u
  away horizontally and 0.25u below (the layout's own numbers: camera middle (0.68, 0.643, 0.00), shiba head bone
  (0.50, 0.39, 0.30)). At her chest: turn 0°, pitch 0. From the learner's seat the yaw is what shows: −31° still
  leaves 86% of the lens face turned toward the learner, so the round lens and the flash read. **Keep the yaw at
  about −31°:** the library camera's own lens glass reads as sunk into its body by the fault check at any yaw of about
  −40° or more (measured: clean at −31° and −35°, faulted at −40°, −45°, −52° at every pitch from 0° to 34°); the
  dog was staged on the wall where the aim needs only −31° for that reason, so do not push the dog further left or
  raise the yaw to "aim better".
- **The shutter press** is her thumb on the red button on the camera's top: while the camera is up that button is at
  about **(0.69, 0.68, 0.06)**. The press is a dip of the camera it own self, `0.004 * u * bump(v, 1.25, 0.25)` added
  to its y (down and back, gone by 1.5, and under the 0.02u the `still` goal allows), never a turn.
- **The snapshot** is a real object (never kit shapes): `OBJECTS['photo1'](u)`, group `photo.name = 'photo'`. It is
  out of sight (`scale 0`) until 1.75, then pops in at the camera's top at (0.64, 0.70, 0.05) (scale 0 → 1 over
  1.75-1.85), flies to (0.48, 0.62, 0.24) by 2.05 and settles at (0.30, 0.46, 0.38), turned 8° and pitched 12°, by
  2.38; nothing else of its own moves while it is up (the `still`-free window 2.38-6.2 keeps it fixed); it shrinks to
  nothing over 6.20-6.80.
- **The flash** is one `burst`: `pop(flash, k, 0.63, 0.59, 0.08)`, k 0 → 1 over 1.60-1.75 and 1 → 0 over 1.75-2.05, so
  it is a soft puff (s·u wide: 0.05u of it), never a speck, and never over anyone's eyes.
- Nothing is worn. Her left hand stays at her side all loop except one gesture (below); `a.alive` moves it otherwise.

## Timing (loop 8 s; the strokes draw until then, `v` is seconds into the loop)

Every frame, in this order: `who.pose('Idle', t)`, then `who.alive(v, { loop: 8 })`, then her bow, then her look, then
her hand reach, then the camera's own place from the keys, then the snapshot's pop and flight, then the flash's pop.

- **0 to 1.2: the aim.** She already holds the camera up at her eye, turned toward the shiba, and looks at it (the
  layout's look window 0.2-1.4; the shiba's head at (0.50, 0.39, 0.30) is the point she looks at). Her torso tips
  forward a little (`a.bow(0.12)` eased in and out over 0.4 s inside 0.2-2.6) so she looks over the top. The camera is
  steady here (the `still` goal measures 0.4-1.2: 0u of drift).
- **1.25 to 1.5: the press.** Her thumb pushes the red shutter button down: the camera dips `0.004 * u` and is back at
  its place by 1.5.
- **1.60 to 2.05: the flash** (0.35 s after the press, 0.15 s before the print leaves): the white burst pops in front
  of the lens.
- **1.70 to 2.40: the shiba turns.** It turns from 8° to 26° (toward the learner and her, as if it heard the click),
  holds until 2.8 and turns back to 8° by 3.4 (the `turns` goal measures 18° over 1.7-2.4 against the 15° it asks).
  Its feet never leave the wall, so nothing floats. (It is back at 8° before 3.5 on purpose: while it stands at 26°
  its body covers the lowered camera in the learner's picture — the layout's `visible` goal measured 68% there.)
- **1.75 to 2.38: the snapshot pops out of the camera's top.** It appears at (0.64, 0.70, 0.05) just above the tilted
  camera's top face, flies up and over through (0.48, 0.62, 0.24) at 2.05 and settles at (0.30, 0.46, 0.38), turned 8°
  and pitched 12° toward the learner, showing the shiba's picture beside the shiba. It stays until 6.80. (The layout
  measures it 100% visible and 10% as big as the kanji while it is up, and 0.13u from the camera at t+2.0 — the
  `near` goal "the print comes out of the camera".)
- **2.50 to 3.40: she lowers the camera** to her chest: its middle goes from (0.68, 0.643, 0.00) to (0.72, 0.463,
  −0.02), its turn from −31° to 0° and its pitch from 36° to 0; her right hand goes with it (the layout's reach
  windows: up 0-2.5, chest 2.5-6.8). Her glance leaves the dog for the print as the print settles (the layout's look
  window 2.6-6.2 on `photo`).
- **What `grip` really does here** (tried on the real model, `gal` at 0.80, 0, −0.12 turned −18°, `a.bow(0.12)`, the
  camera at its eye pose): `a.grip('R', W(0.75, 0.645, 0.05), new THREE.Vector3(-0.81, 0, -0.59), 0.05 * u, 1)` puts
  her right hand at **(0.793, 0.632, 0.058)** — the fist's centre about 0.05u outside the point given, which is what
  "the palm against the side" means (the camera's side there is the point (0.733, 0.643, 0.032), its normal
  (0.857, 0, 0.515)) — and the arm makes it easily (0.26u of a 0.28u arm). So the reach point above is where the
  **palm** rests, not where the fist ends up; keep r at 0.05 * u and pass the camera's live middle every frame. At
  her chest the grip direction is (-1, 0, 0) (the camera faces the learner, its side straight at her hand).
- **3.40 to 6.20: she looks at the picture.** Her glance stays on the snapshot (the layout's look window 2.6-6.2; it
  measures her face at most 20° off it, inside the 60° the goal allows), she dips her head once toward it (a forward
  tilt of the Head bone about 0.2 rad, eased in and out over 0.4 s inside 4.6-5.2 — `a.nod` oscillates, so drive the
  Head bone by hand), and her left hand comes up to chest height in front of her at (0.86, 0.56, 0.06) over 4.0-4.8
  (0.19u from her shoulder against a 0.28u arm) as if pointing at it, then down again. Her body keeps its slow sway
  (the turn keys above).
- **6.20 to 6.80: the snapshot shrinks away.**
- **6.80 to 8.00: the loop comes back.** She raises the camera from her chest up to her eye again (its middle 0.15u
  up, the `moves up` goal measures 0.16u over 6.9-7.7) and turns it back to aim at the shiba (42° of turn over the
  same window, the `turns` goal), her glance leaving the picture for the dog as the look window ends at 6.2. At t = 8
  she is in exactly the pose of t = 0: the camera up and aimed, the shiba facing the learner, nothing in the air.

Every moved thing is back at its t = 0 place and pose by 8.0; the snapshot shrinks to nothing and is not needed again,
so nothing has to grow back.

## Goals and checks

- `plans/qwen/qplans/133-toru/goals.json` — 16 goals, all named here: the learner sees the woman (85), the shiba (60),
  the camera (70) and the kanji (95); the snapshot shows at least 5% of the kanji while it is up (2.4-6.0); her hand is
  on the camera while she aims (0.4-2.4, `touches` within 0.02); the camera is steady while she aims (0.4-1.2); the
  print starts at the camera (1.8-2.0, within 0.15u — cause and result: the flash and then the picture coming out of
  the camera); the shiba turns as the flash goes (1.7-2.4, ≥ 15°); her hand lifts the camera up again at the end
  (6.9-7.7, ≥ 0.08u) and turns it back to aim (6.9-7.7, ≥ 25°); nothing passes through her or the shiba; she watches
  the snapshot after it appears (3.6-6.0, at most 60° off); and the two picture questions.
- **Why there is no `big` goal on the camera:** `big` measures a thing's seen box **area** against the kanji's box. A
  real compact camera is 0.13 × 0.09 m and even at 1.8x covers about 2% of the kanji's box (the layout measures the
  woman at 47% and the shiba at 7-9%), so any `big` min a camera could pass would be noise. The snapshot, at twice a
  real print, does show 10% and carries the goal; the camera is measured by `visible` and by the two picture
  questions instead.
- Two picture questions (`scripts/probe.mjs`, the word hidden, the choices reordered and asked twice). Each moment is
  a list (`"t": [0.8, 0.8]` for one moment, several numbers for a strip); a bare scalar `t` crashes the inspector:
  1. `the camera reads as a camera` at t+0.8: **what is up at the woman's face** — a camera / a telephone / a book / a
     bowl of rice / a hairbrush. Answer: a camera. (A weak build could read as a phone held up; the object's own task
     checks `camera` alone against a phone, a radio, a toaster.)
  2. `the payoff` over the strip t+1.0, t+2.6, t+5.0: **what changes from picture 1 to picture 3** — a flash goes off
     and the camera hands up a printed picture of the dog that floats up beside it / the dog runs away / the woman
     puts the camera down on the wall / the woman gives the dog a bone. Answer: the first. This is the whole point of
     撮る, and the flying print is what makes it surprising.
- **Checks run on the layout** (`plans/qwen/qplans/133-toru/layout.json`), last run
  `node scripts/plan-check.mjs w1298790 plans/qwen/qplans/133-toru/layout.json --goals .../goals.json`:
  **20 of 20 PASS (2 more only once built — the two picture questions), and no faults over the whole loop**: the
  woman 91% visible, the shiba 95%, the camera 100%, the kanji 100%, the snapshot 10% as big as the kanji while it is
  up, `touches` 0.006u, the print 0.13u from the camera at t+2.0, `looks` 20° worst, the shiba turns 18°, her hand
  lifts 0.16u and the camera turns 42° at the end, no snaps and the loop ends where it starts, every elbow and neck in
  a human range, nobody frozen, nothing slides by itself and the held camera's long move comes with her body. The
  reaches are 0.26, 0.20, 0.27 and 0.19u against a 0.28u arm (no TOO FAR). The old fault (the library camera's lens
  glass reading SUNK INTO its own body while it was aimed) is gone: it came of the camera's yaw, which this staging
  keeps at −31° (see the aim note above), not of the pitch.
- After the build: `check_goals` with card w1298790, goals `plans/qwen/qplans/133-toru/goals.json`, loop 8; then the
  usual checks from the README (`node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-photo3$"`), one full inspect run and the orbit render. Ask yourself:
  would a child see a camera go up, a flash go off and a picture of the dog come out of it and float beside it?

## Lint notes

- `flies: flash (flies) is inside camera's box at 0 s`: the check compares the two things' boxes at every 0.1 s of the
  loop and does not read `hidden`. The flash is out of sight except 1.60-2.05 and then sits right in front of the lens
  (0.63, 0.59, 0.08 against a lens at about (0.65, 0.60, 0.05)): a flash that is 0.1u away from the lens it came out
  of would not read as the camera's flash. `plan-check`'s own fault list over the whole loop is clean of it (the flash
  is `userData.flies`, and it never shows while the camera is at her chest). The snapshot's pop-out point (0.64,
  0.70, 0.05) is above the camera's top face and 0.05u in front of it, so it does not trip the same check.

## Commit

`Qwen plans 撮る (task 133)`, then the report `plans/qwen/done/133-plan-toru.md` as `Qwen report: 133-plan-toru`.