# Plan 068: 掛ける "to hang up; to let hang" (card w1207610), scene `q-hang-up`

Card: w1207610
Model: basalt
Reviewer: local
Inspect: --loop 7

**The idea a child should get:** a woman stands beside the word with a red coat in her hand. She turns to a little
coat rack, **lifts the coat up and drops its collar over the rack's peg**, lets go, and steps back to look: the coat
**hangs there from the peg and swings**. Then she lifts it off again and brings it back down to where she started.
The one thing that says 掛ける is the middle of it: **a thing goes up onto a hook and stays hanging there, moving**.

It is a different story from every other card: nobody puts anything down (置く), nobody hands anything over (借りる),
nothing is worn on a head or face (帽子, 眼鏡, 眼鏡), no key and no door (鍵), nothing is swept, photographed, stuck on,
polished or grown. The coat is not worn and not carried away — it is **hung on a peg** and left there.

Skills: hold-a-prop (the collar in one hand, the palm against the ring, never the fist inside it), pose-a-person (the
turn to the rack, the lean, the let-go and the reach back), animate-beats (the lift, the swing that decays, the loop
closing on the same pose). No `Verb:` — `plans/qwen/verbs/index.json` has no verb for "hang up", and nothing here is a
stroke, a tilt or a push into something, so there are no `tilt` / `strokes` / `in` goals.

## Code

- The scene is `q-hang-up`: replace the stub `src/effects/vignettes/q-hang-up.js` (it already exports `SCENES`, is
  already registered, and the card `content/cards/w1207610.json` already points at `{ "type": "q-hang-up" }`). Start the
  file with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`, `sky:indoor`) stays
  and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-hang-up': VM(1, ...)` in `src/effects/vcat-qw.js` (line 27 is the stub). Write it as
  `VM(pdc('gal') + 4, ...)`: the woman (6 dc) plus the rack (2: the wood and the brass peg) and the coat (2: its body
  and its collar) — and the model `['gal']`, so `node scripts/check-piece-costs.mjs vignette "^q-hang-up$"` says
  `0 cost mismatches`. The description, for example: `掛ける (gal): a woman carries a red coat to a little wooden coat
  rack, lifts its collar over the brass peg, lets go and steps back; the coat hangs from the peg and swings, and she
  lifts it off again`.
- Imports: `THREE`; `acts` from `./timeline.js`; `timeline`, `between`, `bump`, `inOut` from `./timeline.js` /
  `./helpers.js` (`between` from `./helpers.js`); `actor` from `./model-kit.js`; `ADULT`, `lerp`, `pop` from
  `./q-common.js`; `G`, `mesh`, `merge`, `solid` from `../pieces/shape-kit.js`. No new helpers.

## The people and the props (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal`: `actor('gal', ADULT * u)` (`ADULT` = 0.9 from `q-common.js`). Measured on the real model: 0.37 wide × 0.93 tall × 0.45 deep facing the learner, hips 0.28, chest 0.46, shoulders 0.55, head bone 0.64, top 0.93, **arm 0.28**, a hand reaches up to about **0.83** | feet at `(0.44, 0, 0.14)`; she faces the learner (turn 0) at the start and the end and **+35°** (toward +x, toward the rack) while she hangs and takes the coat. She never walks: her feet stay there (a goal checks her hips) |
| the coat rack | `rack` (a `THREE.Group` named `rack`; its parts `rackWood` #8a5a30, `peg` #c8a04a): a round base `G.cyl(0.11, 0.13, 0.03)`, an upright post `G.cyl(0.028, 0.034, 0.64)` to y 0.64, and a short square arm `G.box(0.042, 0.042, 0.14)` from the post's top running toward **−x** (toward her) at y 0.62; the **brass peg** `peg` is a `G.cyl(0.019, 0.019, 0.11)` standing up from the arm's top face (y 0.641) to 0.751 with a ball `G.sphere(0.03)` on top at y 0.755, at x −0.14 from the post | the post's foot at `(0.98, 0, −0.04)`; the peg stands at `(0.84, —, −0.04)`, its tip at y 0.75 |
| the coat | `coat` (a `THREE.Group` named `coat`; its parts `collar` #e8695a, `coatBody` #c93f34, `placket` #f2e6d2). **Its origin is the collar's centre — the point that goes over the peg** | it hangs at `(0.84, 0.675, −0.04)` and is carried low at her left front at `(0.80, 0.44, 0.22)` |

- **The coat, built about its own origin (the collar's centre), sizes in u:** the collar is a **neck ring**
  `G.torus(0.055, 0.016).rotateX(π/2)` — a horizontal ring, its hole open downward, inner radius 0.039 (the peg is
  0.019, so the ring goes over the peg and rests on it). `coatBody` is one merged mesh: the body
  `G.box(0.28, 0.30, 0.07)` whose top is at y −0.06 (centre y −0.21), two sleeves `G.box(0.07, 0.26, 0.06)` at
  x ±0.175 (centre y −0.19, tilted 0.10 rad so they hang inward) and a shoulder band `G.box(0.28, 0.045, 0.075)` at
  y −0.045. `placket` is a light strip `G.box(0.045, 0.26, 0.014)` **in front of** the body (centre z +0.042, so it
  only touches the body's front face at z 0.035 and never sinks into it). The whole coat is 0.42 wide (sleeve to
  sleeve) and about 0.40 tall, and it shows 49–54% as big as the kanji.
- **The peg is where the coat hangs.** The ring's centre rests at y 0.675 on the peg's shaft (the ball is above it at
  0.755), so the coat hangs from y 0.675 down to about 0.28, in front of nothing and beside the woman: the coat spans
  x 0.59 to 1.01 and she spans x 0.25 to 0.63, so neither hides the other (measured: she is 97% visible, the kanji
  100%).
- Her arms are short (an arm is 0.28u) and she must not walk: everything below is within her reach from where she
  stands. Every reach below starts 0.4 s before the hand has to be somewhere, because a reach eases in over 0.4 s.

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

Body turn: 0° faces the learner, **+° turns her toward +x** (toward the rack). The rack never moves.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.5 | `Idle`: she faces the learner with the coat held out low at her left front (waist height), her left hand on the collar's side, her right hand at her side; the coat hangs still | collar `(0.80, 0.44, 0.22)`; the left hand on the collar (reach `to: "collar"`, window 0 – 1.7) |
| 0.5 – 1.2 | **she turns to the rack and lifts the coat up**: her body turns 0° → +35°, she leans a little (`bow` 0.16, 0.5 – 1.7) and her left hand carries the collar up and back to the peg | collar `(0.845, 0.80, 0.04)` — **above the peg's ball** (y 0.75); it rises 0.33u (the `moves up` goal) |
| 1.2 – 1.6 | **the collar comes down over the peg**: the ring slips down the peg's shaft | collar `(0.84, 0.675, −0.04)`, the ring round the shaft, the ball above it |
| 1.65 – 2.1 | **she lets go**: the left hand eases off the collar and drops to her side | left wrist `(0.60, 0.46, 0.18)` (reach window 2.1 – 3.6) |
| 1.7 – 3.9 | **the coat hangs and swings**: it turns about the peg (roll about its own z — it swings side to side, the way the learner sees it) 16° → −14° → 9° → −5° → 2° → 0, the swings dying out; its middle never moves. She watches it and nods (a nod at 2.5 – 2.9, `a.turn('Head', 0.2 * inOut(v, a, 2.5, 0.4, 0.4))`) | the collar stays at `(0.84, 0.675, −0.04)` the whole time |
| 3.9 – 4.0 | **her left hand reaches the collar again** (the reach starts at 4.0 for the next beat; while the coat hangs the hand is at her side, 0.18u away — a goal checks that) | the palm against the ring's side |
| 4.0 – 4.5 | **she lifts the collar up over the ball again** (the lean comes back, `bow` 0.12, 4.1 – 5.2) | collar `(0.845, 0.80, 0.02)` — up 0.125u (the `moves up` goal at 3.9 – 4.5) |
| 4.5 – 5.8 | **she brings it off and down**: away from the peg and down to where she started, one small swing on the way | collar `(0.80, 0.44, 0.22)` by 5.8, the swing gone by 6.3 |
| 5.3 – 5.9 | **she turns back to the learner** (+35° → 0°) | — |
| 5.8 – 6.3 | the last swing settles; she looks at the coat in her hand | — |
| 6.3 – 7.0 | `Idle` exactly as at the start, so the loop ends where it began | collar `(0.80, 0.44, 0.22)`, turn 0, roll 0 |

Rest is 0.5 s at the start and the settled second at the end (the coat's last swing is still moving there); the other
five seconds are the action. Nothing is thrown away at the wrap: the coat ends where it started.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal', ADULT * u);                    // her feet: (B.maxX + 0.44*u, floor, 0.14*u), turn 0 -> +35° -> 0
const rack = /* the rack above, its foot at (B.maxX + 0.98*u, floor, -0.04*u) */;
const coat = /* the coat above, built about its collar's centre */;
const loop = 7, D = Math.PI / 180;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.44 * u, floor, 0.14 * u);
  a.group.rotation.y = 35 * between(v, 0.5, 1.2) * (1 - between(v, 5.3, 5.9)) * D;   // 0° -> +35° -> 0°
  a.bow(0.16 * bump(v, 0.5, 1.2) + 0.12 * bump(v, 4.1, 1.1));                        // she leans into the rack twice
  a.turn('Head', 0.2 * inOut(v, a, 2.5, 0.4, 0.4));        // she nods at the coat hanging there (never a.nod: it comes out 0)
  // the coat's own path, a pure function of v: carried -> up over the ball -> down onto the peg -> (hangs) -> off -> carried
  const k = /* the lift 0..1 */, off = /* the same coming back */;
  coat.position.set(lerp(0.80, 0.845, k) * u, lerp(0.44, 0.80, k) * u, lerp(0.22, -0.04, k) * u);  // k: 0 carried, 1 on the peg
  coat.rotation.set(0, 0, roll(v) * D);      // roll(v): 16 at 1.9, -14 at 2.35, 9 at 2.8, -5 at 3.2, 2 at 3.6, 0 at 3.9 (swing about the peg)
  // her hands. `grip` puts the palm's surface against the ring and never inside the fist: pass the collar's LIVE world
  // middle every frame (it moves), and `toward` from her hand to the collar so the palm faces it. r = the ring's outer
  // radius, 0.071 * u. The left hand is on the coat for the whole loop except while the coat hangs (1.7 - 4.0).
  const mid = coat.position.clone(), toward = mid.clone().sub(a.at('chest')).normalize();
  a.grip('L', mid, toward, 0.071 * u, between(v, 0, 0.05) * (1 - between(v, 1.65, 2.05)) + between(v, 4.0, 4.4));
  // her right hand stays at her side: nothing is called for it, the clip's Idle pose is enough.
}
```

- **The hands** (skill `hold-a-prop`): `a.grip(side, centre, toward, r, k)` brings the palm's surface against a thing of
  radius `r`. Pass the **collar's live middle** every frame, never a fixed point, and `toward` from her chest to the
  collar. Do **not** also call `a.hold`: the coat's place is scripted above, and `hold` would fight it. The ring is
  thin (0.016), so the palm rests on the ring's outer side — if the fist looks like it is inside the ring, raise `r`
  to 0.085 and re-look; never move the fist into the ring.
- The swing is a **roll** about the coat's own z (the coat faces the learner, so it swings side to side in the picture),
  applied about the collar's centre = the peg, so the coat's middle never leaves the peg. It must be a smooth decay to
  0 by 3.9 and 0 again at the wrap; `timeline(v, { swing: [1.6, 2.3], ... })` or the numbers in the beat table.
- `userData.flies` on nothing here: the coat is a real thing on a real peg (it is only "floating" because the peg holds
  it), and the rack stands on the ground.
- Everything is a pure function of `t`: no state between frames, no `Math.random`.

## Goals and checks

- `plans/qwen/qplans/068-kakeru/goals.json` is the last word on when each beat happens;
  `plans/qwen/qplans/068-kakeru/layout.json` is the blockout it was checked with (`plan-lint`: **0 errors, 0 warnings**;
  `plan-check`: **17 of 17 PASS**, every reach OK — 0.18 – 0.24u against her 0.28u arm — **no snaps**, the loop closes,
  nothing slides, every held move has the body in it). After building, run `check_goals`
  (card `w1207610`, goals `plans/qwen/qplans/068-kakeru/goals.json`, loop 7) after every change, then one full inspect
  run and look at it: `node scripts/inspect.mjs w1207610 --goals plans/qwen/qplans/068-kakeru/goals.json --loop 7
  --times 0.5,1.4,2.4,4.6 --out plans/qwen/renders/068-kakeru`, and the orbit render
  `node scripts/orbit.mjs w1207610 --times 0.5,2.4,4.6 --out plans/qwen/renders/068-kakeru.jpg`.
- **Why no goal measures the hand *on* the collar.** A blockout hand is a fist paddle aimed at a point, not `a.grip`:
  measured on the layout, the skin never comes within 0.18u of a ring only 0.032u thick, so a `touches` goal (skin
  within 0.015u) and even a `point ... near` goal at 0.15 fail on the layout no matter where the reach point goes, and
  a ring's bounding box has its hole in it, so a `clear` goal on the same hand can never hold either (plan 064 says the
  same about the camera). The goals therefore measure what a blockout can prove — the collar on the peg, the hand off
  the coat while it hangs, the coat's moves and swings — and **the hand-on-collar contact is the builder's job**, with
  skill `hold-a-prop`: `a.grip('L', collarLiveMiddle, toward, 0.071 * u, k)`, the palm's **surface** against the ring,
  never the fist inside it. After building, `measure` (`what: "gal left hand,collar"`) and `held.jpg` must show the palm
  on the ring; if a fault ever says `gal PASSES INTO collar`, pull the grip out (a bigger `r`, or `toward` more from the
  side) — never sink the fist into the ring.
- **The faults the blockout shows and why they are not the built scene's.** (a) `coatBody` / `placket` **FLOATS ABOVE
  the ground line** and **FLOATS ABOVE rackWood**: the coat hangs in the air on the peg — that is the whole point of the
  card, and nothing holds it but the peg. (b) `peg` / `rackWood` **SUNK INTO coatBody** and back: a coat hung on an arm
  really does surround it, and the blockout measures three crude boxes (the coat's body box, the arm's box, the ring's
  box) that overlap where the cloth really drapes over the wood. (c) `gal PASSES INTO mesh coatBody ... LowerArmL /
  FistL` at t 0.75 – 1.0 and 4.25 – 4.75: the layout's reach is keyed `to: "collar"` (so the lint sees the hand on the
  coat, 0 errors) and lands the fist inside the coat's box; in the built scene the hand rests on the ring's outside via
  `grip`, so this one must be checked on the built scene, not on the blockout.
- **Why her arm must stay out of `coatBody`.** The coat is carried out at her left front and it is 0.42 wide: when it
  hangs, its body is at x 0.59 to 1.01 and she is at x 0.25 to 0.63, so they only just miss each other. If the check
  ever says `gal PASSES INTO mesh coatBody ... LowerArmL`, the coat has drifted back toward her: move the **carried**
  collar out (+x) or forward (+z), never her feet (the hips goal).
- Ask at the end: would a child who has never seen 掛ける guess "hang up" from the scene alone — a coat going up onto a
  peg and hanging there, swinging? If the peg reads as part of the coat or the rack reads as a lamp post, make the
  peg's ball bigger (0.035) and the arm shorter, rather than moving the people.

## Commit

`掛ける: a woman hangs a red coat on a rack's peg, lets go and watches it swing (plan 068)`, then the report as the
README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.