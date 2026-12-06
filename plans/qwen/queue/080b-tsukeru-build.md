> **Build from Qwen's own plan** (planning task 080-plan-tsukeru.md; that task broke its blind). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 080: つける "to turn on; to switch on" (card w1610400), scene `q-switch-on2`

Card: w1610400
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** night, and the TV is dark. A girl stands beside it holding the remote, lifts it
toward the screen and **presses the red button** — and the dark screen blazes yellow, with a star popping on it. She
watches it glow. Before the loop ends she presses once more and the screen goes dark again, so the loop closes where it
started; the meaning is the first press. This is a different story from the kanji 付ける cards around it and from
`q-switch-on` (a woman pushing a wall knob up under a bulb): here it is a **remote in a hand and a TV screen that
lights up** — the card's own sentence is テレビをつけて ("turn on the television").

Payoff: 1.8: the press makes the screen turn from dark #1b2430 to glowing yellow #ffd75e, a star pops at its
middle, and the girl keeps watching it (her head is already turned toward it).

**Child test:** what is on screen *is* the meaning — her hand presses the remote's red button toward the TV and the
dark TV screen becomes a lit one. Nothing else has to be understood first.

**Verb:** none — no template in `plans/qwen/verbs/index.json` (sweep, hand-over, wear-face, wear-head, unlock-open,
leap, eat-drink) covers pressing a button; the remote is held the whole loop, so there are no strokes to copy either.

Skills: animate-beats, hold-a-prop (the remote rests against her palm), pose-a-person, read-from-the-seat.

## Ideas (scored: instant / story / life / new, 0-3 each)

1. **A girl with a remote and a TV (chosen, 3+3+2+2 = 10):** the press, the blaze, the watching. Instant because
   pressing a remote and a screen lighting up is how every child meets この word; the story has a dark before, a
   payoff and a reset; life from her head turn, the star pop and the second press; new against the wall-knob card.
2. **No person: a street lantern with a pull chain (2+2+2+2 = 8):** at night the chain swings, is tugged, the lantern
   blazes with a halo and a moth circles it; the chain swings back and the lantern goes out. Rejected: a light coming
   on with no hand on a switch reads as magic or a timer, not "switch on", and the tug has no one to do it.
3. **A boy with a flashlight in a dark room (3+2+1+2 = 8):** he presses the torch's switch, a beam appears and sweeps
   the wall. Rejected: the beam cone is fiddly geometry, a sweeping beam reads as "searching", and the torch is small
   from the seat.

## Code

- The scene is `q-switch-on2`: replace the stub `src/effects/vignettes/q-switch-on2.js` (it already exports
  `SCENES`, is registered, and the card `content/cards/w1610400.json` already points at `{ "type": "q-switch-on2" }`).
  Start the file with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`,
  `sky:night`) stays, and the recipe's motion stays `none` — the scene never moves `stage.glyph`.
- Its catalog line is `'q-switch-on2': VM(...)` in `src/effects/vcat-qw.js` (line 39 is the stub). Keep the model
  `['gal2']` and write the real description ("a girl presses the TV remote's red button at night; the dark screen
  blazes yellow with a star pop, she watches it, and presses it back off"); set the cost to what is really built
  (`pdc('gal2')` + the TV 4 dc + the remote 1 dc + the bursts) so
  `node scripts/check-piece-costs.mjs vignette "^q-switch-on2$"` says `0 cost mismatches`.
- The numbers below are the checked layout `plans/qwen/qplans/080-tsukeru/layout.json`
  (`node scripts/plan-check.mjs w1610400 plans/qwen/qplans/080-tsukeru/layout.json --goals
  plans/qwen/qplans/080-tsukeru/goals.json --times 1.6,2.5,4.5,6.3`): **no TOO FAR reach (0.18–0.26u from the
  shoulder against her 0.28u arm), no snap, no fault at any moment, no goal FAIL**. The goals are
  `plans/qwen/qplans/080-tsukeru/goals.json` (9). **Deliberately no `looks` goal:** inspect's `scripts/lib/goals.mjs`
  is watcher-owned (agents may not change it — `git log scripts/lib/goals.mjs`) and prints "unknown goal" FAIL for
  the motion-only `looks` goal, so the watching is pinned by the layout instead: `"looks": [{"at": "screen",
  "t": [0.6, 6.8]}]` on the girl plus the `alive` look below; the builder verifies it with motion.mjs's beat timeline
  (her head turns to the screen at 0.6 and back at 6.8; round 1 measured her face 5–7° off the screen while the
  layout tracked it).
- `src/effects/vignettes/q-common.js` gives `ADULT` (0.9); build the girl with `actor('gal2', ADULT * u)` from
  `model-kit.js`. Measured on the real model at that height: 0.37 wide × 0.93 tall × 0.42 deep facing you; hips 0.28,
  chest 0.46, shoulders 0.55, head bone 0.64, top 0.93; **arm 0.28, her hand reaches up to about y 0.83**.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2`: `actor('gal2', ADULT * u)` | feet at `(0.40, 0, 0.08)`; her body turn is **30° every frame** (`girl.group.rotation.y = 30 * D`: 0 faces the learner, +° turns toward +x, i.e. a third of a turn toward the TV — her neck cannot cover the rest, and at 30° the looks goals measure 5–7°) |
| the TV | group `tv` at `(0.85, 0, 0.0)`: `tvBase` (a `G.box` 0.18 × 0.025 × 0.12, #23272e, its bottom on the ground), `tvPost` (a `G.cyl` rTop 0.028, rBot 0.024, 0.39 tall, #2c313a, from y 0.02 to 0.41 — its top wide enough that the screen's support ray lands on it), `tvFrame` (a `G.box` 0.28 × 0.20 × 0.03, #14181f, its middle at y 0.50, so it spans 0.40 to 0.60), `screen` (a `G.box` 0.24 × 0.16 × 0.01, its middle at `(0, 0.50, 0.021)` in the group, dark #1b2430) | seen from the seat the TV shows 43% as big as the kanji and the screen 20% (the goals ask 12 and 8) |
| the remote | group `remote` (mesh `remote`: a `G.box` 0.03 × 0.016 × 0.075 along z, #23272e; mesh `btn`: a `G.box` 0.012 × 0.006 × 0.012 at `(0, 0.011, 0.02)` on its top front, red #d03040) | in her **left** hand the whole loop (her left is the +x side, the TV side), resting against the palm, its long axis pointing at the screen |

**Kit fact learned while checking this plan (it cost a round):** give every named mesh its own `.position` at the
part's centre — do not bake the offset into the geometry (`G.box(..., 0, 0.5*u, ...)` leaves the Object3D at the
group's origin). The motion tracks sample the Object3D's position, so the `looks` goals measured her face against the
TV's **base** and failed at 43° while her face was actually on the screen. In the built scene the same rule applies.

- **The screen's light is a material swap, not a new mesh:** while `1.8 <= v <= 6.5` the `screen` mesh's material is
  the glowing yellow (#ffd75e, emissive, `emissiveIntensity` about 1) and dark #1b2430 outside it; blend the switch
  over 0.15 s (`between(v, 1.75, 0.15) - between(v, 6.5, 0.15)`) so no frame snaps. No point light (the budget's 3
  lights belong to the sky); the star pop and the glow carry it.
- **The star pops:** two `burst(u, { s: 0.05, color: 0xffe27a })` from `pieces/kit-things.js` (one bigger at 1.85,
  one smaller at 2.7), each shown with `pop(mesh, k, x, y, z)` from `q-common.js` at the screen's middle
  `(0.85, 0.50, 0.06)`, `mesh.userData.flies = true`, and gone (scale 0) by 2.4 / 3.1. No burst over the girl's face.
- **The red button flashes** while the press dips: its material goes bright (#ff5060) with the dip below.

## Timing (loop 8 s; nothing moves while the strokes draw)

One girl, two presses, every change back where it started by t = 8. The second press is the loop's reset (she turns
it back off); the meaning is the first one.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.9 | `Idle`: she stands at the TV's left, body 30°, the remote in her left hand at chest height; from 0.6 her head turns to the screen (`alive` look) | the start pose |
| 0.9 – 1.3 | **the lift:** her left hand eases up and out to (0.63, 0.62, 0.12), the remote aimed at the screen (its turn about 110°) | hand at (0.63, 0.62, 0.12) |
| 1.3 – 1.7 | **the press:** the hand and remote dip 0.02u down and back (a `bump` about 1.5), the red `btn` flashes, her head nods with it | the hand back at the lift point |
| 1.7 – 1.9 | **the screen comes on** (dark → glowing yellow, the blend above); the big star pops at the screen's middle at 1.85 | the screen lit |
| 1.9 – 3.4 | the payoff hold: remote still raised, she watches the lit screen; the small star pop at 2.7 | unchanged |
| 3.4 – 3.8 | the hand lowers to the mid point (0.52, 0.56, 0.14), still aimed at the screen | hand at (0.52, 0.56, 0.14) |
| 3.8 – 5.6 | she holds it and keeps watching the screen; `alive` breathes and shifts her weight; a glance toward the learner rides on `alive` | unchanged |
| 5.6 – 6.0 | **the lift again** to (0.63, 0.62, 0.12) | hand raised |
| 6.0 – 6.4 | **the second press:** the same 0.02u dip and `btn` flash | hand back at the lift point |
| 6.4 – 6.6 | **the screen goes dark** (the blend's other half) | the screen dark |
| 6.6 – 6.8 | she holds it a breath | unchanged |
| 6.8 – 7.2 | the hand lowers to the rest point (0.47, 0.50, 0.14); her look eases back off the screen (the look window ends at 6.8) | hand at rest |
| 7.2 – 8.0 | `Idle`: exactly the pose of t = 0, so the loop closes | the start pose |

Nothing else moves: the TV stands still the whole time (it is furniture), and the girl never walks.

## The kit calls (the same seconds and points as the checked layout)

```js
const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
const girl = actor('gal2', ADULT * u);
girl.group.position.copy(P(0.40, 0, 0.08));                        // once; the 30° turn goes below
const REST = P(0.47, 0.50, 0.14), MID = P(0.52, 0.56, 0.14), UP = P(0.63, 0.62, 0.12);
const SCREEN = P(0.85, 0.50, 0.06);                                // the star pops' middle
// the remote: two meshes in one group named 'remote', each part's own .position at its centre
// every frame, after acts():
girl.group.rotation.y = 30 * D;
const kU = between(v, 0.9, 1.3) - between(v, 3.4, 3.8);            // 1 while raised (first time)
const kA = between(v, 5.6, 6.0) - between(v, 6.8, 7.2);            // 1 while raised (second time)
const kM = Math.max(0, between(v, 3.4, 3.8) - between(v, 5.6, 6.0)); // 1 while at the mid point
const dip = 0.02 * (bump(v, 1.5, 0.3) + bump(v, 6.1, 0.3));        // the two presses
const hand = REST.clone().lerp(UP, kU + kA).lerp(MID, kM); hand.y -= dip;
girl.pose('Idle', t);                                              // ALWAYS first
girl.turn('Head', 0.18 * (bump(v, 1.5, 0.3) + bump(v, 6.1, 0.3)), 0, 0);   // the nod with each press
girl.alive(v, { loop, look: SCREEN, lookK: inOut(v, 0.6, 0.4, 6.8, 0.4) }); // she watches the screen all the while
const k = Math.max(kU, kA, kM);                                    // the hand is out from 0.9 to 7.2
girl.grip('L', hand, SCREEN.clone().sub(hand).normalize(), 0.012, k);
girl.hold(remote, 'L', group, 0.012);                              // the remote rests against her palm
```

- `grip(side, centre, toward, r, k)` puts the palm against the thing of radius r with the forearm twisted so the palm
  faces `toward` (skill `hold-a-prop`); `centre` here is the remote's middle **every frame** (its live place from the
  hand), never a fixed point. `hold` then seats the remote against the palm with the same r. Do not let the fist come
  inside the remote: hand-to-middle stays about r (0.012u) apart.
- The points above are the layout's reaches, measured within the arm (0.18, 0.26, 0.19, 0.25, 0.19u from her shoulder
  against an arm of 0.28u). Do not raise the lift point above y 0.62: the goals are measured at these points.
- `between` from `timeline.js` eases 0 → 1 between its two seconds; the crossfades (kU down while kM up, 3.4–3.8 and
  5.6–6.0) always sum to 1, so the hand never jumps. The dips ride on top while the hand is at UP.
- The `alive` look takes the screen's **middle** (`SCREEN`) over the layout's window `[0.6, 6.8]`: she watches the
  screen from the first lift to the last hold (round 1 measured her face 5–7° off it while the layout tracked it).
  Her head nod during a press is `turn('Head', ...)`, not `a.nod` (which can come out ~0, README).
- The TV group and its four parts are built once (sizes and colours in the table); nothing about it moves.
- Imports: `THREE`, `acts`, `inOut`, `bump` from `./timeline.js`, `between` from `./helpers.js`, `actor` from
  `./model-kit.js`, `ADULT`, `pop` from `./q-common.js`, `mesh`, `merge`, `G`, `solid` from
  `../pieces/shape-kit.js`, `burst` from `../pieces/kit-things.js`. No new helpers.
- `hold` seats the remote against the palm but does not aim it: after the `hold`, turn the remote group about the palm
  so its long axis (z) points at `SCREEN` (measured with kit_try: the plain `hold` left it pointing at the learner);
  the layout's turn 110° at the lift point is that aim.

## Goals and checks

- The goals file is `plans/qwen/qplans/080-tsukeru/goals.json` (9 goals). While building, after every change run
  `check_goals` with card w1610400, goals `plans/qwen/qplans/080-tsukeru/goals.json`, loop 8.
- What they pin down: the TV shows big (43% measured, needs 12) and its screen shows too (20%, needs 8); the girl
  (100%) and the kanji (100%) are in the learner's picture; each lift moves her left hand up at least 0.06u inside its
  window (measured 0.12 and 0.06); the remote stays against her left hand the whole loop (touches, 0.015); nothing
  passes into her or the TV.
- The `moves` goals' windows are the hand's **travel** (the lift's start to +0.4 s), not its hold.
- The watching ("she watches the screen") is **not** a goal here on purpose: the watcher owns `scripts/lib/goals.mjs`
  and it fails any `looks` goal as "unknown goal" (plans/qwen/done/071-plan-matsu.md round 2 had the same, the fix
  there was reverted). Instead the layout carries `"looks": [{"at": "screen", "t": [0.6, 6.8]}]` and the kit call
  `girl.alive(v, { loop, look: SCREEN, lookK: ... })` carries the turn; check it after building with
  `node scripts/motion.mjs w1610400 --goals ... --loop 8` — her head's beat timeline must turn to the screen at
  ~0.6 s, stay there through both presses, and ease back by ~6.8 s.
- Then the README's checks in order: `node --check src/effects/vignettes/q-switch-on2.js`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-switch-on2$"`, `node scripts/motion.mjs w1610400 --goals
  plans/qwen/qplans/080-tsukeru/goals.json`, and one full inspect
  (`node scripts/inspect.mjs w1610400 --goals plans/qwen/qplans/080-tsukeru/goals.json --loop 8
  --times 0.5,1.6,2.5,4.5,6.2 --out plans/qwen/renders/080-tsukeru`) plus the orbit render. Ask yourself: does a
  child see a hand press a remote and the TV light up?
- If a goal fails after four tries of the same kind, leave it and say so in the report.

## Commit

`つける: she turns on the TV with the remote, watches it blaze, and turns it back off (plan 080)`, then the report as
the README says.