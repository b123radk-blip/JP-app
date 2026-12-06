> **Build from Qwen's own plan** (planning task 068-plan-kakeru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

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
nothing is worn on a head or face (帽子, 眼鏡), no key and no door (鍵), nothing is swept, photographed, stuck on,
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
| the coat rack | `rack` (a `THREE.Group` named `rack`; its parts `rackWood` #8a5a30, `peg` #c8a04a): a round base `G.cyl(0.09, 0.11, 0.03)`, an upright post `G.cyl(0.028, 0.034, 0.50)` to y 0.50, and a short square arm `G.box(0.30, 0.042, 0.042)` from the post's top running toward **−x** (toward her) at y 0.48; the **brass peg** `peg` is a `G.cyl(0.019, 0.019, 0.05)` standing up from the arm's far end (its shaft y 0.501 → 0.551) with a ball `G.sphere(0.03)` on top at y 0.581, at x −0.27 from the post | the post's foot at `(0.98, 0, −0.05)`; the arm reaches x 0.98 → 0.68; the peg stands at `(0.71, —, −0.05)`, its ball's top at y 0.61 |
| the coat | `coat` (a `THREE.Group` named `coat`; its parts `collar` #e8695a, `coatBody` #c93f34, `placket` #f2e6d2). **Its origin is the collar's centre — the point that goes over the peg.** It carries `userData.flies = true` (it hangs in the air on the peg; nothing holds it but the peg) | it hangs at `(0.71, 0.526, −0.05)` and is carried low at her left front at `(0.75, 0.42, 0.18)` |

- **The coat, built about its own origin (the collar's centre), sizes in u:** the collar is a **neck ring**
  `G.torus(0.05, 0.015).rotateX(π/2)` — a horizontal ring, its hole open up and down, inner radius 0.035 (the peg is
  0.019, so the ring goes over the peg and rests on it). `coatBody` is one merged mesh: the body
  `G.box(0.20, 0.26, 0.06)` whose top is at y −0.10 (centre y −0.23), two sleeves `G.box(0.06, 0.18, 0.06)` at
  x ±0.12 (centre y −0.21, tilted 0.18 rad so they hang inward) and a shoulder band `G.box(0.20, 0.045, 0.05)` at
  y −0.13. `placket` is a light strip `G.box(0.04, 0.22, 0.014)` **in front of** the body (centre z +0.035, so it
  only touches the body's front face at z 0.03 and never sinks into it). The whole coat is about 0.30 wide (sleeve to
  sleeve) and 0.37 tall, and it shows 24–30% as big as the kanji.
- **The peg is where the coat hangs.** The ring's centre rests at y 0.526 on the peg's shaft (the ball is above it at
  0.581), so the coat hangs from y 0.526 down to about 0.17, beside the woman: the coat spans x 0.59 to 0.83 and she
  spans x 0.25 to 0.63, so they only just overlap in x and are split in z (the coat behind at z −0.05, her in front at
  z +0.14); measured she is 99% visible and the kanji 100%.
- Her arms are short (an arm is 0.28u) and she must not walk: everything below is within her reach from where she
  stands. Every reach below starts 0.4 s before the hand has to be somewhere, because a reach eases in over 0.4 s.

## Timing (loop 7 s; nothing moves while the strokes draw; every change is back where it started by t = 7)

Body turn: 0° faces the learner, **+° turns her toward +x** (toward the rack). The rack never moves.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.5 | `Idle`: she faces the learner with the coat held out low at her left front (waist height), her left hand on the collar's side, her right hand at her side; the coat hangs still | collar `(0.75, 0.42, 0.18)`; the left hand on the collar (reach `to: "collar"`, window 0 – 1.15) |
| 0.5 – 1.2 | **she turns to the rack and lifts the coat up**: her body turns 0° → +35°, she leans a little (`bow` 0.18, 0.5 – 1.8) and her left hand carries the collar up and back to the peg | collar `(0.71, 0.63, 0.0)` — **above the peg's ball** (y 0.61); it rises 0.21u (the `moves up` goal) |
| 1.15 – 1.6 | **the collar comes down over the peg**: the ring slips down the peg's shaft | collar `(0.71, 0.526, −0.05)`, the ring round the shaft, the ball above it; the left hand eases off (`to: [0.62, 0.46, 0.12]`, window 1.15 – 1.6) |
| 1.6 – 2.0 | **she lets go**: the left hand drops to her side | left wrist `(0.54, 0.38, 0.24)` (reach window 2.0 – 3.5) |
| 1.7 – 3.9 | **the coat hangs and swings**: it pitches about the peg (about its own x — the hem swings toward and away from the learner) 16° → −14° → 9° → −5° → 2° → 0, the swings dying out; its middle never moves. She watches it and nods (a nod at 2.5 – 2.9, `a.turn('Head', 0.2 * inOut(v, a, 2.5, 0.4, 0.4))`) | the collar stays at `(0.71, 0.526, −0.05)` the whole time |
| 3.6 – 4.25 | **her left hand reaches the collar again** (while the coat hangs the hand is at her side, 0.26u away — a goal checks that) | the palm against the ring's side |
| 3.9 – 4.6 | **she lifts the collar straight up over the ball again** (the lean comes back, `bow` 0.12, 4.0 – 5.2) | collar `(0.71, 0.63, −0.05)` — up 0.10u (the `moves up` goal at 3.9 – 4.5) |
| 4.6 – 6.0 | **she brings it off and down**: down at the peg first (to `(0.72, 0.48, −0.04)` by 4.9), then out and down to where she started | collar `(0.75, 0.42, 0.18)` by 6.0; the left hand holds the carry point `(0.75, 0.42, 0.18)` (reach window 4.55 – 7) |
| 4.6 – 5.4 | **she turns back to the learner** (+35° → 0°) | — |
| 6.0 – 7.0 | `Idle` exactly as at the start, so the loop ends where it began | collar `(0.75, 0.42, 0.18)`, turn 0, pitch 0 |

Rest is 0.5 s at the start and the settled second at the end (the coat's last swing is still moving there); the other
five seconds are the action. Nothing is thrown away at the wrap: the coat ends where it started.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal', ADULT * u);                    // her feet: (B.maxX + 0.44*u, floor, 0.14*u), turn 0 -> +35° -> 0
const rack = /* the rack above, its foot at (B.maxX + 0.98*u, floor, -0.05*u) */;
const coat = /* the coat above, built about its collar's centre; coat.userData.flies = true */;
const loop = 7, D = Math.PI / 180;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.44 * u, floor, 0.14 * u);
  a.group.rotation.y = 35 * between(v, 0.5, 1.2) * (1 - between(v, 4.6, 5.4)) * D;   // 0° -> +35° -> 0°
  a.bow(0.18 * bump(v, 0.5, 1.3) + 0.12 * bump(v, 4.0, 1.2));                        // she leans into the rack twice
  a.turn('Head', 0.2 * inOut(v, a, 2.5, 0.4, 0.4));        // she nods at the coat hanging there (never a.nod: it comes out 0)
  // the coat's own path, a pure function of v (the beat table above is the truth):
  //   carried (0.75,0.42,0.18) -> up over the ball (0.71,0.63,0.0) at 1.15 -> onto the peg (0.71,0.526,-0.05) at 1.6
  //   -> hangs and pitches 1.7-3.9 -> straight up off the peg (0.71,0.63,-0.05) at 4.4 -> down at the peg
  //   (0.72,0.48,-0.04) at 4.9 -> out and down to carried (0.75,0.42,0.18) by 6.0
  coat.position.set(px(v) * u, py(v) * u, pz(v) * u);    // px,py,pz walk the beats above, easing in and out
  coat.rotation.set(pitch(v) * D, 0, 0);   // pitch(v): 16 at 1.75, -14 at 2.25, 9 at 2.7, -5 at 3.1, 2 at 3.5, 0 at 3.9 (swing about the peg)
  // her hands. `grip` puts the palm's surface against the ring and never inside the fist: pass the collar's LIVE world
  // middle every frame (it moves), and `toward` from her hand to the collar so the palm faces it. r = the ring's outer
  // radius, 0.065 * u. The left hand is on the coat for the carry and the take-off, and off it while the coat hangs.
  const mid = coat.position.clone(), toward = mid.clone().sub(a.at('chest')).normalize();
  a.grip('L', mid, toward, 0.065 * u, between(v, 0, 0.05) * (1 - between(v, 1.6, 2.0)) + between(v, 3.9, 4.3));
  // her right hand stays at her side: nothing is called for it, the clip's Idle pose is enough.
}
```

- **The hands** (skill `hold-a-prop`): `a.grip(side, centre, toward, r, k)` brings the palm's surface against a thing of
  radius `r`. Pass the **collar's live middle** every frame, never a fixed point, and `toward` from her chest to the
  collar. Do **not** also call `a.hold`: the coat's place is scripted above, and `hold` would fight it. The ring is
  thin (0.015), so the palm rests on the ring's outer side — if the fist looks like it is inside the ring, raise `r`
  to 0.08 and re-look; never move the fist into the ring.
- The swing is a **pitch** about the coat's own x (the coat faces the learner, so its hem swings toward and away from
  her), applied about the collar's centre = the peg, so the coat's middle never leaves the peg. It must be a smooth
  decay to 0 by 3.9 and 0 again at the wrap; `timeline(v, { swing: [1.6, 2.3], ... })` or the numbers in the beat
  table. (Pitch, not a side-to-side roll: a roll sweeps the sleeves out toward the rack's post, which is what made the
  blockout's arm and rack collide.)
- `userData.flies = true` on the **coat** only: it hangs in the air on the peg and nothing but the peg holds it, so the
  checker must read the hanging body as "in the air on purpose", not FLOATS. The rack stands on the ground (no flies).
- Everything is a pure function of `t`: no state between frames, no `Math.random`.

## Goals and checks

- `plans/qwen/qplans/068-kakeru/goals.json` is the last word on when each beat happens;
  `plans/qwen/qplans/068-kakeru/layout.json` is the blockout it was checked with (`plan-lint`: **0 errors, 0 warnings**;
  `plan-check`: **17 of 17 PASS**, every reach within her 0.28u arm, **no faults at any moment**, **no snaps**, the loop
  closes, nothing slides, every held move has the body in it). After building, run `check_goals`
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
  skill `hold-a-prop`: `a.grip('L', collarLiveMiddle, toward, 0.065 * u, k)`, the palm's **surface** against the ring,
  never the fist inside it. After building, `measure` (`what: "gal left hand,collar"`) and `held.jpg` must show the palm
  on the ring; if a fault ever says `gal PASSES INTO collar`, pull the grip out (a bigger `r`, or `toward` more from the
  side) — never sink the fist into the ring.
- **How the blockout was kept free of faults, and what the built scene must keep doing.** (a) The coat carries
  `userData.flies`, so its hanging body is never called FLOATS ABOVE the ground (it is in the air on the peg on purpose).
  (b) The rack's arm is **merged into `rackWood`** with its base and post, so the cantilever is not a separate box that
  reads FLOATS ABOVE on its own. (c) The coat is hung **low and narrow** (body 0.20 wide, its top a clear 0.10u below
  the collar) and the rack is low, so the woman's shoulder and arm stay above and behind the hanging body. (d) The
  **lift-off rises straight up at the peg's z** and the **carry-down comes down before it moves forward**, so the
  forearm never sweeps through the hanging `coatBody` while the coat is high. If the built scene ever says
  `gal PASSES INTO mesh coatBody ... LowerArmL / FistL`, it is because the lift or the carry drifted forward while the
  coat was still high: bring it down first, then out; and keep her arm above the coat's shoulder band.
- Ask at the end: would a child who has never seen 掛ける guess "hang up" from the scene alone — a coat going up onto a
  peg and hanging there, swinging? If the peg reads as part of the coat or the rack reads as a lamp post, make the
  peg's ball bigger (0.035) and the arm shorter, rather than moving the people.

## Commit

`掛ける: a woman hangs a red coat on a rack's peg, lets go and watches it swing (plan 068)`, then the report as the
README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.