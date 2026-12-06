# Plan 053: 眼鏡 "glasses; eyeglasses" (card w1577670), scene `q-glasses-qp`

Card: w1577670
Model: qwen4
Reviewer: local
Inspect: --loop 9

A new card. **The idea a child should get:** an old man cannot make out the writing, so he takes his round spectacles
up with both hands, lifts them in front of him just under his chin where the learner can see the two rings, and puts
them on — the lenses right over his eyes, the arms back to his ears. He holds still and his eyes show through them. Then he takes
them off again and the loop starts over. Everything the card means is in one action: **a thing goes onto a face, over
the eyes.**

**Why a child gets it:** the hands carry a thing to his eyes and it stays there; you can see his eyes through the two
rings; the rings go away again at the end. Nothing else in the scene competes with it — one man, one pair of glasses,
no camera moves, no particles.

Verb: wear-face

## Code

- The card's effect is `{ "material": "ivory", "reveal": "draw", "backdrop": "sky:day", "vignette": { "type": "q-glasses-qp" } }`,
  so build the scene `q-glasses-qp` in `src/effects/vignettes/q-glasses-qp.js` (the stub there; export `SCENES`, and start
  the file with a comment describing the beats below). It is already registered and the card already uses it.
- Its catalog line is already in `src/effects/vcat-qw.js`
  (`'q-glasses-qp': VM(pdc('grandpa') + 5, '眼鏡 (grandpa): ...', ['grandpa'])`): keep the description and the model, set the
  cost so `node scripts/check-piece-costs.mjs vignette "^q-glasses-qp$"` passes.
- Skills to read first: `act-it-out`, **`wear-on-head-or-face`** (this is the whole plan: a prop worn on the face, sized
  from `a.shape().eyes`), `hold-a-prop`, `pose-a-person`, `read-from-the-seat`, `animate-beats`.
- Read `plans/qwen/CHEATSHEET.md` ("Anything worn on a head", "Gestures"). Examples in the tree:
  `src/effects/vignettes/q-try-hats.js` (a prop seated on a measured head every frame), `src/effects/vignettes/q-pour.js`
  (`grip` and `hold`).

## The people and the prop (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the old man | `grandpa` at ADULT height: `actor('grandpa', ADULT * u)` (`ADULT` from `q-common.js`), clip `Idle` | feet at x 0.55, z 0.05, turn 0 (facing the learner). He is 0.93u tall, 0.32 wide, 0.29 deep; arm 0.24u (a hand reaches about 0.71u up, 0.47u out) |
| the spectacles | the group `group.name = 'glasses'`, dark grey-blue #3a4150 (`solid(0x3a4150, 0.12, { metalness: 0.5, roughness: 0.4 })`) | worn on his face from 2.8 s, held in front of his chest before and after; pivot = the middle of the bridge, at the eye height |

**Never move the man** (no keys, no turn, no bow): he stands where he stands and only his hands, head and glasses move.
That keeps him in frame (96% visible) and the kanji unobstructed (100% visible).

### The glasses, measured, not by eye

Build them around their own pivot (the middle of the bridge; x sideways, y up, z toward the learner), in `u`:

| Piece | Size | Where (from the pivot) | Name |
|---|---|---|---|
| the left ring | `TorusGeometry(0.054*u, 0.007*u, 8, 28)`, `geo.rotateX(Math.PI/2)` so the hole faces the learner | x −0.086 | `lensL` |
| the right ring | the same | x +0.086 | `lensR` |
| the bridge | `G.box(0.04, 0.012, 0.012)*u` | x 0, y +0.02 | `frame` (merge the three below into one mesh) |
| the two arms | `G.box(0.011, 0.011, 0.13)*u` | x ±0.14, y +0.008, z −0.065 (they run back toward his ears) | `frame` |

The whole thing is 0.29u wide and 0.12u tall — as wide as his face (`a.shape().eyes.half` is 0.142 heights, so his face
is 0.26u wide at the eyes). **Do not make the wire thicker than 0.008u**: the rings then cross his eyes in projection
and the `sees` goal (his eyes showing, ≥ 60%) drops to 55%. Do not widen the rings either: at a radius of 0.07 the two
rings touch each other on the picture and the `apart` goal fails.

### Wearing them

`a.shape().eyes` (heights, the model-kit's own frame): the eyes' outer corners are `apart` = 0.147 apart and the face is
`half` = 0.142 wide, so in world u the eyes are at x 0.55 ± 0.059, y 0.639, z 0.103.

- While they are on his face (2.8 to 6.2 s) seat them every frame, **after** `a.pose('Idle', t)` and after any head move,
  in the same frame: `grandpa.onEyes(glasses, group, { out: 0.01 * u })`. That puts the pivot at **(0.567, 0.643, 0.112)**
  — 0.01u in front of the face's surface, turned with the head. Do not hard-code that number for the worn pose: use
  `onEyes`, so they stay on if anything about the head changes.
- The lenses sit over the eyes, not over the brows: the ring's centre is at the eye height, so its hole (inner radius
  0.047u) clears the eye (the eye's outer corner is 0.015u from the ring's centre).
- The arms run back from the hinges at x ±0.14u to his ears (`grandpa.at('earR' / 'earL')`); bend them slightly outward
  if they cut through the side of his head, and keep them out of his ears' skin (`clear` must pass).
- Blend the glasses between their held place and `onEyes`' place over the beat below (a lerp of the position, slerp of
  the quaternion) so there is no jump at 2.8 s or 6.2 s.

### How the hands hold them

The glasses' pivot is a pure function of `v` (the beat table). Each hand holds the wire at the end of one arm, so drive
the hands **from the pivot**, never the other way round — then the hands cannot leave the glasses:

- right hand: `a.handTo('R', W(px - 0.14, py + 0.008, pz - 0.065), k)` — the offset is the arm's own place in the
  glasses' frame
- left hand: the same with `+ 0.14` instead of `- 0.14`

Use `a.grip(side, thatPoint, directionFromHandToWire, 0.006, k)` if the fist looks like it is swallowing the wire: the
palm rests against the wire, `r` = the wire's radius. `hold-a-prop` is about a thing's body; a wire frame is thinner
than a fist, so the fist centred on the wire is what the goals were measured with — `touches` passes with the fist on
the wire (102 of 475 skin points within 0.01u). If a `touches` or `clear` goal FAILs, move the hand **toward** the wire
by 0.01u; never move the glasses to meet a hand.

The three hand places that follow (world u, checked against his arm — the furthest is 0.21u from the shoulder, the arm
is 0.24u, so do not push the targets any further out):

| Where (the glasses' pivot) | Right hand | Left hand |
|---|---|---|
| held low, at his chest (0.565, 0.42, 0.09) | (0.425, 0.428, 0.025) | (0.705, 0.428, 0.025) |
| held up in front of him (0.567, 0.55, 0.10) | (0.427, 0.558, 0.035) | (0.707, 0.558, 0.035) |
| on the wire, at his face (0.567, 0.643, 0.112) | (0.427, 0.651, 0.047) | (0.707, 0.651, 0.047) |

## Timing (loop 9 s; nothing moves while the strokes draw; every beat comes back)

The glasses' pivot (world u) at the beats, and what each hand does. Ease every move with the same curve as the grips
(`timeline(v, { beat: [...] })` / `inOut`), so a hand and the glasses it holds are never out of step.

| s | the glasses' pivot | the hands | the man |
|---|---|---|---|
| 0 – 0.6 | (0.565, 0.42, 0.09) held low at his chest | on the two arms' ends, at his sides | Idle |
| 0.6 – 1.6 | rises 0.13u to (0.567, 0.55, 0.10) | up with them | Idle |
| 1.6 – 2.4 | holds there: **two rings turned to the learner, just under his chin** | still on the wire | Idle |
| 2.4 – 2.8 | up 0.09u onto his eyes, to `onEyes`' place (0.567, 0.643, 0.112) | follow it up to the wire at his temples | Idle |
| 2.8 – 3.6 | on his face (`onEyes` every frame) | still on the wire — they are **on** while both hands are on them | Idle |
| 3.6 – 4.1 | on his face | let go, down 0.43u to his sides | Idle |
| 4.1 – 4.9 | on his face, nothing moves | at his sides | Idle: **the eyes show through the rings** |
| 4.9 – 5.7 | on his face | up again to the wire at his temples (checking they sit right) | Idle |
| 5.7 – 6.3 | forward and down 0.09u, off his face to (0.567, 0.55, 0.10) | follow it down | Idle |
| 6.3 – 6.8 | down to (0.567, 0.55, 0.10) held up | on the wire | Idle |
| 6.8 – 7.8 | down 0.13u to (0.565, 0.42, 0.09) | down with them to his sides | Idle |
| 7.8 – 9 | (0.565, 0.42, 0.09) — where it started | at his sides | Idle: the loop closes |

Two rests of 0.8 to 1.0 s (1.6 – 2.4 while he shows them, 4.1 – 4.9 while he wears them). Do not lengthen them past
about 1.5 s.

**No head motion, no kanji motion.** The checked layout has neither, the goals measure the glasses and his eyes, and the
recipe's motion stays `none`: don't add a nod, a head turn or a wobble of the glyphs without re-running the checks
(`a.turn('Head', ...)` would move the eyes out of the `sees` window and the worn glasses out of the `still` window).

## Goals and checks

`plans/qwen/qplans/053-megane/goals.json`, measured on the blockout `plans/qwen/qplans/053-megane/layout.json` with
`node scripts/plan-check.mjs w1577670 plans/qwen/qplans/053-megane/layout.json --goals plans/qwen/qplans/053-megane/goals.json`
(**14 of 14 PASS, no faults, no snaps**). After every change to the scene: `check_goals` (card w1577670, loop 9) and
`motion`.

The six `wear-face` template goals, and what each is worth here:

- **his eyes show through the glasses while he wears them** (`sees`, ≥ 60%, t 3.4 – 4.8) — the point of the whole card.
  Measured 61%: the wire crosses a little of each eye in the learner's projection and that is as good as it gets with
  a frame on a face; a thicker wire fails this.
- **two lenses, not one blob** (`apart` lensL / lensR, ≥ 0.05, t 3.4 – 4.8) — the template asks 0.5% of the picture
  width, which no pair of glasses can give: two rims a face's width apart measure 0.1% here (they are 0.05u apart in the
  world and the picture is 22 picture-units per u). The goal is lowered to 0.05 — "the two rims do not overlap on
  screen" — which is the honest form of "not one blob".
- **a hand is on them while they go on** (`touches`, both hands, ≤ 0.02u, t 2.85 – 3.5) — the window is inside the reach
  (2.4 – 3.6) and starts 0.05 s after the glasses have arrived, so it measures the hand on the wire while they are on
  his face, not the transit.
- **they come up to his face** (`moves` up, ≥ 0.15u, t 0.6 – 2.8) — measured 0.22u: the lift to the show place plus the
  last 0.09u onto the eyes.
- **they stay on his face while he wears them** (`still`, ≤ 0.03u, t 3.4 – 4.8) — measured 0u and 0°: they are seated
  with `onEyes`, not keyed.
- **they show big** (`big`, t any) — the template asks 5% of the kanji's size; **wire spectacles cannot give that**.
  `big` counts the pixels the thing really draws: the two rings and the arms of a face-sized frame are 0.013u² against
  this word's two glyphs, so it measures **1%**, and even a solid plate the size of his face would only reach 2.8%.
  The goal is lowered to 1 and the readability is carried by the two goals above (the eyes showing, two rings) and by
  the dark #3a4150 wire against an ivory face.

Also: `clear grandpa` (a hand may rest on the wire, never inside his body or through his head — it passes at every
moment), `visible grandpa` ≥ 85 (96%) and `visible kanji` ≥ 95 (100%).

If a goal FAILs after you build: `measure` the named things at the failing moment (`what: "glasses,grandpa right hand"`),
fix the number the plan gives, and re-run. `seat` tells you what the learner actually sees: the glasses show at x 73 – 79,
y 30 – 31 on the picture, right of the kanji (x 33 – 67) and level with the man's head.

Then the usual: `node --check` on the files you changed, `npm test`,
`node scripts/check-piece-costs.mjs vignette "^q-glasses-qp$"`, a full inspect run
(`node scripts/inspect.mjs w1577670 --goals plans/qwen/qplans/053-megane/goals.json --loop 9 --times 1,2,3,4.4,6 --out plans/qwen/renders/053-megane`)
and look at `held.jpg` — the glasses close up from three sides, above all whether the arms reach his ears and the
lenses sit over his eyes — then the orbit render. Ask yourself: would a child who has never seen the word say "glasses"?

## Commit

`眼鏡: an old man lifts his round spectacles up and puts them on (plan 053)`, then the report as the README says.
Paste the last Goals line, and add one line per round: what you changed, and the N of M PASS you got.