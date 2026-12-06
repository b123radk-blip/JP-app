> **Build from Qwen's own plan** (planning task 064-plan-toru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 064: 撮る "to take (a photograph)" (card w1298790), scene `q-photo`

Card: w1298790
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a woman stands beside the word with a camera at her eye. She turns toward the little dog
in front of her, aims down at it, and **clicks** — a flash pops at the lens. The dog is delighted and turns to look at
her, and **a photograph of the dog appears in the air above it**: a white-framed print with the dog's brown face in it.
She turns back to the learner. The thing that says 撮る is the whole chain in one look: **camera at the eye → a subject →
the flash → a picture of that subject**. Nothing is given, worn, swept or unlocked; the camera never leaves her hands.

It is a different story from every other card in this batch: nobody puts anything down (置く), nobody hands anything over
(借りる), nobody sweeps (掃除), nothing is worn on a head or face (帽子, 眼鏡), no key and no door (鍵), and there is no
cup, table, book or headwear anywhere. The subject here is an animal that is photographed, not fed or walked.

Skills: hold-a-prop (both hands on the camera: one by its side, one under it, never a fist inside it), pose-a-person
(the turn to the dog, the steady aim, the small press), animate-beats (the camera's aim, the flash, the print popping in
and away, the loop closing). No `Verb:` — nothing in `plans/qwen/verbs/index.json` covers "take a photograph", and there
is no stroke, tilt or "into" action here, so there are no `tilt` / `strokes` / `in` goals.

## Code

- The scene is `q-photo`: replace the stub `src/effects/vignettes/q-photo.js` (it already exports `SCENES`, is already
  registered in `qwen-batch.js`, and the card `content/cards/w1298790.json` already points at `{ "type": "q-photo" }`).
  Start the file with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`, `sky:day`)
  stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-photo': VM(1, ...)` in `src/effects/vcat-qw.js` (line 23 is the stub). Write it as
  `VM(pdc('gal3') + 6, ...)` — the woman (6 dc) plus the camera, the print (one `solidProp` each), the flash burst and
  the dog model (5 dc) — and the models `['gal3', 'dog']`, so
  `node scripts/check-piece-costs.mjs vignette "^q-photo$"` says `0 cost mismatches`. The description, for example:
  `撮る (gal3): a woman holds a camera to her eye, turns to aim it down at a little dog, clicks (a flash pops at the lens)
  and a white-framed photograph of the dog appears in the air above it while the dog turns to look at her`.
- Imports: `THREE`; `acts`, `timeline`, `inOut`, `bump`, `between` from `./timeline.js` (`between` also from
  `./helpers.js`); `actor` from `./model-kit.js`; `createModel` from `../models.js`; `ADULT`, `pop`, `lerp` from
  `./q-common.js`; `G` from `../pieces/shape-kit.js`; `solidProp` from `../pieces/kit-rig.js`; `burst` from
  `../pieces/kit-things.js`. No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal3`: `actor('gal3', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`). Measured on the real model: 0.37 wide × 0.93 tall × 0.42 deep facing the learner, hips 0.28, chest 0.46, shoulders 0.55, head bone 0.64, top 0.93, **arm 0.28** | feet at `(0.80, 0, -0.02)`; she faces the learner (turn 0) at the start and end and **−45°** while she aims at the dog (+° turns toward +x). She never walks: her feet stay there for the whole loop (a goal checks it) |
| the dog | `createModel('dog', { height: 0.5 * u })`, clips `idle` → `dance` → `idle` | stands at `(0.38, 0, 0.30)` (a little toward the learner, in front of her), turned +20° at rest; after the click it turns to +70° to look at her and back. It shows 52% as big as the kanji and 100% visible |
| the camera | `camera` (`camera.name = 'camera'`), one `solidProp`, **1 draw call**: a dark #30353f body `G.box(0.16, 0.115, 0.095)·u`, a silver #b9c0c8 top plate, a black lens `G.cyl(0.04, 0.044, 0.07)` pointing along its own **+z**, a white flash unit on top and a shutter button | built about its own middle, so its keys place its centre: at rest `(0.68, 0.70, 0.16)` at her chest facing the learner (turn 0, pitch 12°), held from under by her right hand; while she aims `(0.673, 0.76, 0.051)` at her eye (turn **−45°**, pitch **38°** — the pitch aims the lens down at the dog). At rest it sits just left of her silhouette so it does not hide her (90% visible); aimed, it shows 7% as big as the kanji |
| the print | `photo` (a `THREE.Group` named `photo`; its parts `photoFrame` white #f6f2e8, `photoSky` #7ec8f0, `photoGround` #5aa83a, `photoDog` #b0703a, `photoEarL/R` #8a5028): a white frame `0.26 × 0.30 × 0.02·u` with the picture on its **+z** face | pops in at `(0.38, 0.86, 0.30)` — in the air above the dog — and rises 0.07 to y 0.93. `photo.userData.flies = true` (it is in the air on purpose); it shows 19% as big as the kanji, 100% visible |
| the flash | `flash` = `burst(u, { s: 0.11, color: 0xfff4c0 })` (`flash.name = 'flash'`), `userData.flies` | at the lens's front, `(0.60, 0.68, 0.12)`, shown only 3.30 – 3.70 |

Her hands are the working hands; nobody else is in the scene — no ground, no wall, no bubble.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

Body turn: 0° faces the learner, **+° turns her toward +x** (so −45° turns her toward the dog at −x).

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.9 | `Idle`: she stands facing the learner and looks at you, the camera held out at her chest in her right hand, her left hand at her side | camera `(0.68, 0.70, 0.16)` turn 0 pitch 12; right hand `(0.68, 0.52, 0.16)` (just under it, clear of its box), left hand `(0.90, 0.53, 0.10)`; the dog stands still at +20° |
| 0.9 – 1.7 | **she turns to the dog and raises the camera to her eye**: her body turns 0° → −45°, the camera swings up and tips down (pitch 12° → 38°, y 0.70 → 0.76); her right hand slides round to its side while her **left hand stays at her side** — the camera is fully aimed before the left hand comes up, so no hand ever crosses a swinging camera | camera `(0.673, 0.76, 0.051)` turn −45 pitch 38 — the lens line passes over the dog's back at `(0.42, 0.48, 0.30)`; right hand `(0.638, 0.578, 0.016)` on its side |
| 1.7 – 2.1 | **her left hand cups it from under**: it rises from her side to the camera's underside only once the camera is still at her eye | left hand `(0.71, 0.578, 0.086)`, palm on the underside |
| 1.7 – 3.0 | **she holds it steady and aims**: nothing moves but a breath (a goal checks the camera is still) | — |
| 3.0 – 3.35 | **the click**: her right thumb presses — the camera dips 0.025 and comes back, **both hands dip with it** (right `(0.636, 0.556, 0.016)`, left `(0.708, 0.556, 0.086)` over 3.0 – 3.15), so the camera never sinks towards a still palm | camera back at `(0.673, 0.76, 0.051)` |
| 3.30 – 3.70 | **the flash**: `pop(flash, ...)` — the burst scales 0 → 1 → 0 at the lens's front (`bump(v, 3.3, 0.4)`) | the flash is out of sight outside 3.30 – 3.70 |
| 3.5 – 5.6 | **the dog is pleased**: its clip goes `idle` → `dance` at 3.5 and back to `idle` at 5.6 (`poseBlend` over 0.25 s, never a hard switch); it turns from +20° to +70° (to look at her) between 3.8 and 4.6 and back between 5.0 and 5.6 | the dog never leaves its spot on the ground |
| 3.66 – 4.4 | **the photograph appears**: `pop(photo, ...)` at `(0.38, 0.86, 0.30)`, then it drifts up 0.07 to y 0.93 by 5.0 and stays | — |
| 4.4 – 5.8 | `Idle`, she keeps the camera at her eye and looks at the dog; the print hangs above the dog | — |
| 5.8 – 6.6 | **she lowers the camera and turns back to the learner**: her left hand comes off the camera at 5.8 and eases back to her side (0.90, 0.53, 0.10), the body turns −45° → 0°, the camera swings back down to `(0.68, 0.70, 0.16)` pitch 12 with her right hand under it (0.68, 0.52, 0.16) | — |
| 6.5 – 6.9 | **the print shrinks away** where it is (`pop` 1 → 0); it stays out of sight 6.9 – 8.0 (it is out of sight at t = 0 too, so the loop closes) | — |
| 6.9 – 8.0 | `Idle` exactly as at the start: the camera at her chest facing the learner, her right hand under it | — |

Rest is 0.9 s at the start; the rest of the loop is the action. A thing that cannot come back (the print) shrinks away
where it is and does not grow back, as `q-ponder.js` does — no lump ever teleports.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal3', ADULT * u), dog = createModel('dog', { height: 0.5 * u });   // dog.group.rotation.y set every frame
const camera = /* the camera above */, photo = /* the print */, flash = burst(u, { s: 0.11, color: 0xfff4c0 });
const loop = 8;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;              // pre: the strokes are still drawing
  a.pose('Idle', t);                                                 // ALWAYS first, every frame
  a.group.position.set(B.maxX + 0.80 * u, floor, -0.02 * u);
  a.group.rotation.y = -45 * between(v, 0.9, 1.7) * (1 - between(v, 5.8, 6.6)) * D;   // 0° -> -45° -> 0°
  // the camera's own path (pure function of v): at her eye facing you -> down at the dog -> back
  const k = between(v, 0.9, 1.7) * (1 - between(v, 5.8, 6.6));                        // 0 at rest, 1 while aiming
  const press = 0.025 * bump(v, 3.0, 0.35);                                           // the click: a small dip
  camera.position.set(lerp(0.68, 0.673, k) * u, (lerp(0.70, 0.76, k) - press) * u, lerp(0.16, 0.051, k) * u);
  camera.rotation.set(lerp(12, 38, k) * D, lerp(0, -45, k) * D, 0);
  // her hands: `grip` puts the palm's surface against the camera and never inside it. The right hand takes it from under
  // at rest and rides its side while she aims; the left cups under it at 1.7 — only once the camera is still at her eye,
  // so it never crosses a swinging camera — dips with it on the click, and drops away at 5.8. Both grips follow the
  // camera's live middle every frame, so the hands dip and come back with the press by themselves.
  const mid = camera.position.clone(), toward = mid.clone().sub(a.at('chest')).normalize();
  const R = 0.06 * u;
  a.grip('R', mid, toward, R, 1);                                                      // on it the whole loop
  a.grip('L', mid, toward, R, between(v, 1.7, 2.1) * (1 - between(v, 5.8, 6.4)));
  // the flash and the print
  pop(flash, between(v, 3.3, 3.45) * (1 - between(v, 3.55, 3.7)), 0.60 * u, 0.68 * u, 0.12 * u);
  const shown = between(v, 3.66, 4.0) * (1 - between(v, 6.5, 6.9));
  pop(photo, shown, 0.38 * u, (0.86 + 0.07 * between(v, 4.4, 5.0)) * u, 0.30 * u);
  // the dog: idle -> dance -> idle, turning to look at her, and standing on the ground the whole time
  const d = between(v, 3.5, 3.75) * (1 - between(v, 5.35, 5.6));
  dog.pose(d > 0.02 ? 'dance' : 'idle', d > 0.02 ? v - 3.5 : t);
  dog.group.position.set(B.maxX + 0.38 * u, floor, 0.30 * u);
  dog.group.rotation.y = (20 + 50 * between(v, 3.8, 4.6) * (1 - between(v, 5.0, 5.6))) * D;
}
```

- **The hands.** `a.grip(side, centre, toward, r, k)` brings the palm's surface against a thing of radius `r`
  (skill `hold-a-prop`): pass the camera's **live** middle every frame, never a fixed point while it moves, and `toward`
  from her body to the camera so the palm faces it. Do **not** also call `a.hold`: the camera has the path above.
  The camera is a two-hand prop, so if `grip` on both hands fights (each pulls the body one way), set the camera's
  position and turn from the path above every frame (as here) and let the two grips only pose the arms.
- `pop(mesh, k, x, y, z)` from `q-common.js` for the print and the flash; `userData.flies = true` on both (they are in
  the air on purpose, and `flies` only skips FLOATS ABOVE, not PASSES INTO).
- `between(v, a, b)` from `./helpers.js`, `bump` / `inOut` from `./timeline.js`. Everything is a pure function of `t`:
  no state between frames, no `Math.random`, and the clip changes are eased with `poseBlend`.

## Goals and checks

- `plans/qwen/qplans/064-toru/goals.json` is the last word on when each beat happens. After building, run
  `check_goals` (card `w1298790`, goals `plans/qwen/qplans/064-toru/goals.json`, loop 8) after every change; then
  `node scripts/inspect.mjs w1298790 --goals plans/qwen/qplans/064-toru/goals.json --loop 8 --times 0.5,1.5,3.4,4.5
  --out plans/qwen/renders/064-toru` and `node scripts/orbit.mjs w1298790 --times 0.5,2.5,4.5 --out
  plans/qwen/renders/064-toru.jpg`.
- **How the layout keeps the hands out of the camera.** The blockout's hands are the real fist paddles reaching for a
  place, so a hand crossing the camera while it swings, or a still palm the camera dips towards, puts skin points inside
  it (`gal3 PASSES INTO camera`). The layout avoids both: the left hand stays at her side while the camera swings up to
  her eye (0.9 – 1.7) and cups from under only once it is still (1.7 – 2.1), and on the click **both** hands dip with
  the camera (3.0 – 3.15) instead of one moving and one not. The blockout's whole-loop fault list is now **empty**.
  The plan still carries the three `touches` goals on the camera and **no `clear gal3` goal**: a `touches` goal (skin
  within 0.02u of the surface) and a `clear` goal (no skin point inside the box) cannot both hold for one hand and one
  prop, and `plan-lint` will not let a `clear` goal cover only part of the loop ("a fist inside a held thing shows up
  exactly while it is held") — the hands are on the camera for most of the loop. `clear dog` is kept (whole loop,
  PASS). The built scene must hold the same line: `a.grip` rests the palm's **surface** on the camera and follows its
  live middle every frame, so after building the whole-loop fault list must have **no** `gal3 PASSES INTO camera` line
  at any moment. If one shows, `measure` her hands and the camera (`what: "gal3 right hand,left hand,camera"`) at the
  failing moment and pull the grip out (a bigger `r`, or `toward` more from the side) — never sink the fist in — and
  look at `held.jpg`.
- **Why no `faces` goal on the print.** `faces` measures a thing's own up axis against the learner, i.e. it is for a
  top you look down on (a pond, a table). The print stands upright with its picture on the face turned at the learner,
  so what carries it is `big` (19%) and `visible` (100%).
- **Why the dog has no `moves` goal.** Its joy is the `dance` clip: the legs move, its root does not, and a `moves` goal
  measures the root's box (it reads 0). A hop off the ground was tried in the layout and came back as `FLOATS ABOVE the
  ground line`, so the dog stays on the ground; the measured beat for its joy is `turns` (it turns to look at her).
- **Why the flash sits inside the camera's box.** `plan-lint` warns that `flash` (`flies`) is inside `camera`'s box at
  t 0: that is on purpose — the burst pops *at the lens*, so it is meant to overlap the camera for the 0.4 s it is shown
  (3.30 – 3.70), and `flies` only silences FLOATS ABOVE, not PASSES INTO. It is hidden the rest of the loop, and in the
  built scene it is a burst, not a solid: nothing to sink into.
- **What the plan check said (planner round 2).** `node scripts/plan-check.mjs w1298790
  plans/qwen/qplans/064-toru/layout.json --goals plans/qwen/qplans/064-toru/goals.json --times 1.5,2.5,3.25`:
  **25 of 25 PASS**, every reach OK (0.16 – 0.28u against her 0.28u arm), **no snaps**, the loop closes, nothing slides,
  every held move has the body in it, and the whole-loop fault list is **empty** (round 1's `gal3 PASSES INTO camera`
  at t 1.25 – 1.5 and 3.25 is gone: the left hand now cups after the camera is still and dips with it on the click,
  answered above). `plan-lint`: **0 errors**, 1 warning (the flash inside the camera's box, answered above).
- Ask at the end: would a child who has never seen 撮る guess "take a photograph" from the scene alone — a camera at her
  eye, aimed at a dog, a flash, and a picture of the dog? If the camera reads as a phone or a box, make it chunkier
  (a bigger lens and a flash unit on top) rather than moving it.

## Commit

`撮る: a woman photographs a little dog — camera at her eye, the click, the flash, and the dog's picture appears (plan 064)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.