# Plan 180: 頼む "to request; to beg" (card w1548370), new scene `q-ask-favor`

Card: w1548370
Model: glimmer
Reviewer: local
Inspect: --loop 8

A new word card, with **goals** in `plans/qwen/qplans/180-tanomu/goals.json`, the checked blockout in
`plans/qwen/qplans/180-tanomu/layout.json` and the objects in `plans/qwen/qplans/180-tanomu/objects.json`.
Read `plans/qwen/CHEATSHEET.md` first and the skills on the `Skills:` line below. You write the code; the plan
gives the numbers. The layout is checked with the real people (plan-check result is in `## Lint notes`).

**The idea a child should get:** a little boy wants the big **ball** the woman is holding. He **bows** and holds
both hands out, palms up — please! — she smiles and **hands the ball to him**; he hugs it to his chest and
bounces happily, then hands it back and bows his thanks. The asking (bow + open palms) and the giving are
the whole meaning: 頼む.

## Ideas

1. A little boy bows with both palms held out to a woman holding a big ball; she hands the ball to him, he hugs it to his chest and bounces happily, then hands it back and bows his thanks. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A cat sits by its empty food bowl, paws up on the table edge, mewing with "?" speech marks; the bowl stays empty and the cat waits, watching. Scores: instant 1, story 1, life 2, new 3, sense 2 = 9
3. A boy points at a toy train on a shelf, jumps up and down, then the woman takes the train down and puts it on the floor in front of him. Scores: instant 2, story 3, life 3, new 2, sense 2 = 12

**Pick: idea 1**

Payoff: 5.1 s: the ball is in the boy's left hand at his chest (drawn in 4.3–4.9, hand arrived by 5.1);
he bounces once happily holding it at 5.3–5.9, and it stays in his hands until 5.9 s.

Child test, one sentence: what is on screen *is* the meaning — a boy bows and holds his hands out, palms up,
to beg for the ball, and she gives it to him.

Verb: hand-over (the template's goals are copied into `goals.json` with this plan's own names and beats:
giver `touches` `[3.2, 3.9]`, taker `touches` `[3.2, 3.9]`, `still` `[3.2, 3.9]`, `moves` right
`[2.4, 3.2]`, `clear` on both, `big` min 13.5 — see Lint notes: the ball's true seat size at the depth her
arm can reach is 14.4–14.7% of the kanji, so 13.5 is the honest floor).

Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-ask-favor.js` is a stub: replace it with the scene `q-ask-favor`, exported as
  `SCENES`. Start the file with a comment describing the scene beat by beat. It is already registered
  (`qwen-batch.js`) and the card already uses it (`"vignette": {"type": "q-ask-favor"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-ask-favor': VM(...)`): list the models
  `['gal2', 'guy2']`, write the description in the plan's words, and set the cost so
  `node scripts/check-piece-costs.mjs vignette "^q-ask-favor$"` says `0 cost mismatches`:
  `pdc('gal2', 'guy2') + pdc(3)` (the ball object is 3 draw calls: body + band/seams + valve, as
  `src/effects/pieces/objects/ball.js` builds it).
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT`, `KID` from `./q-common.js`;
  `acts`, `timeline`, `inOut`, `between` from `./timeline.js`; `THREE` from `three`; `OBJECTS` from
  `../pieces/objects/index.js`.
- **The ball** is the library object `ball` (`objects.json` lists it with `"library": true`, scale 1 = its
  `k`, real size beside people): `const ball = OBJECTS['ball'](u); ball.name = 'ball';` — 0.285 x 0.285 x
  0.285u, a white sphere with a red band round its middle and a dark valve on top, origin at the bottom
  middle (resting on y = 0), no front. Never resize it afterwards. Put it in a `THREE.Group` and move the
  group on the path in `## Timing` (its middle is 0.1425u above the group's origin).
- **Held, never inside a fist.** Every grip takes the ball's live middle this frame (`ballMid`, from the
  lerped path), `toward` from the hand into the middle, `r = 0.1425 * u` (the ball's radius). Gal2's right
  palm against the ball's −x face (`toward` = +x, every beat). The boy's left palm at the middle takes the
  ball from below-right (`toward` = `new THREE.Vector3(-0.857, 0.514, 0)` — hand under his right side of
  the ball, palm up-left into it); at his chest and on the way back he takes it on the +x face
  (`toward` = −x). Grip first, then place the ball from the path; the palm rests against the sphere's
  surface, never inside it. The `## Timing` hand points are the blockout's hand targets at those seconds
  (sampled every 0.4 s along the ball's path, pulled 0.02u out from the ball's middle so the fist's
  middle lands on the surface, not inside it); the built grips must re-verify the no-fist-inside check
  with `kit-try` (see Lint notes).
- **Alive:** right after `a.pose('Idle', t)` every frame call `a.alive(v, { loop: 8, look, lookK })` for
  both people (different `seed` for each). Gal2: `gal2.alive(v, { loop: 8, look: boyWorldPoint, lookK })`,
  look eased in over 0.4 s from 1.0 to 2.4. Guy2: `guy2.alive(v, { loop: 8, look: ballMid, lookK })`,
  look eased in over 0.4 s from 0 to 3.2. Never skip it: nobody stands frozen.
- **Palms up when he asks:** `handTo` both hands to the ask points in `## Timing`, then
  `twist(side, UP, k)` with `UP = new THREE.Vector3(0, 1, 0)` (palm facing up) while the bow is out,
  `k = inOut(v, 1.0, 0.8, 2.6, 0.4)`. Use `a.bow(k)` for both bows: ask `k = inOut(v, 0.9, 0.4, 2.4, 0.4)`
  (peak at 1.85, the checked 32° window); thanks `k = 0.6 * inOut(v, 7.0, 0.4, 7.6, 0.4)` (peak at
  7.4–7.6, the checked 17° window — shallower, so his head clears the ball at her feet).

## The people and the ball (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman (giver) | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.54, z −0.06, turned toward the boy: `group.rotation.y = 0.96` (55°). Measured: hips y 0.27, chest y 0.45, shoulders y 0.54, top y 0.93; arm 0.28u |
| the boy (asker) | `guy2` at `KID` height: `actor('guy2', KID * u)` | feet at x 0.90, z 0.05, turned toward the woman: `group.rotation.y = -0.96` (−55°). Measured: hips y 0.17, chest y 0.28, shoulders y 0.33, top y 0.57; arm 0.17u |
| the ball | `ball` — the `ball` object of objects.json, 0.285 x 0.285 x 0.285 | bottom (origin) on the path below: START (0.56, 0.31, 0.16), MID (0.71, 0.30, 0.12), chest (0.72, 0.16, 0.10) (z 0.10, not 0.18, so the ball does not cover him from the seat) |

- The two stand 0.36u apart, facing each other across the gap; their bodies never pass into each other.
  Gal2's right hand works the ball's −x face at START (0.365, 0.452, 0.16) and at MID (0.505, 0.443, 0.12);
  the boy's left hand takes the ball at MID from below-right (0.85, 0.36, 0.12) and at his chest on the
  +x face (0.883, 0.303, 0.10). Every hand point is within its arm of its shoulder in the checked layout
  (gal2 ≤ 0.25u of 0.28u, guy2 ≤ 0.17u of 0.17u).

## Timing (loop 8 s; nothing moves while the strokes draw: `const v = A.u < 0 ? 0 : A.v`)

The ball's keys give its **bottom** (its origin); its middle is 0.1425u higher. `timeline` beats move it
between the three points: `offer: [2.4, 0.8]`, `draw: [4.3, 0.6]`, `back: [5.9, 1.0]`, `return: [6.9, 0.4]`.

- **0.0–1.0 — rest:** both `Idle`. Gal2 holds the ball at START, right palm at (0.365, 0.452, 0.16).
  The boy looks at the ball, hands at his sides.
- **1.0–2.8 — he asks:** the boy bows (`bow`, peak 1.85) and holds both hands forward, palms up:
  right (0.84, 0.35, 0.13), left (0.86, 0.35, 0.19). Gal2 looks at him. His left hand stays at the ask
  point until 2.8 — the ball at its START/MID travel positions is beyond his short arm.
- **2.4–3.2 — she holds it out:** the ball moves START → MID, her right palm following in 0.4 s steps:
  (0.44, 0.447, 0.14) at 2.8, then (0.505, 0.443, 0.12) at MID.
- **2.8–4.3 — he takes it:** his left hand comes to the ball from below-right (0.85, 0.36, 0.12) and
  grips it as the ball arrives at MID at 3.2; the ball waits still in the middle. **Both hold it from
  3.2 to 3.9.** His right hand stays forward until 2.7, then drops back to his side.
- **3.9–6.1 — she lets go:** her grip eases to 0 and her hand falls back to the START palm point.
- **4.3–4.9 — he draws it in:** MID → chest, his left palm on the +x face, through (0.88, 0.349, 0.11)
  at 4.7 to (0.883, 0.303, 0.10) at his chest (hand arrived by 5.1); his right palm rests loose at his
  side (0.82, 0.35, 0.04) from 4.9.
- **4.9–5.9 — the payoff:** he holds the ball at his chest with his left hand, waits still to 5.3, then
  bounces once happily (the ball rises 0.05u, up and down, 5.3–5.9; the boy stays planted — the
  blockout's person-hop was rejected as a FLOATS fault), the ball staying in his grip.
- **5.9–6.9 — he hands it back:** chest → MID, his left palm through (0.879, 0.359, 0.11) at 6.3 and
  (0.875, 0.415, 0.128) at 6.7 to the below-right grip (0.85, 0.36, 0.12) at MID; his right hand
  forward again at (0.87, 0.35, 0.13) from 6.1. Gal2 holds her hand out at the MID palm point
  (0.505, 0.443, 0.12) from 6.1, waiting for the ball to come to her.
- **6.7–7.3 — she takes it back:** her hand moves back to the START palm point (0.365, 0.452, 0.16)
  by 7.1, ahead of the ball; the ball moves MID → START 6.9–7.3 and meets her hand there. His left
  hand lets go at 6.9 and comes forward to the ask point (0.86, 0.35, 0.19).
- **7.0–8.0 — his thanks:** the boy bows again (`bow`, k 0.6, peak 7.4), hands forward. Both `Idle` by 8.0,
  the ball in her hand exactly where the loop started; the bow and the bounce are back to 0.

## Goals and checks

- After every change: `check_goals` with card w1548370, goals
  `plans/qwen/qplans/180-tanomu/goals.json`, loop 8.
- If a `touches` goal FAILs, `measure` the hand and the ball at the failing moment
  (`what: "gal2 right hand,ball"`) and move the grip point out from the middle (radius + fist), never the
  ball's path. If a reach shows TOO FAR, the hand point is too far from its shoulder: pull the palm point
  0.03u toward the person's body, or wait until the ball comes within arm's reach (as his left hand
  does until 2.8).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-ask-favor$"`. Then one full inspect run and
  look at it, and the orbit render. Ask yourself: would a child see a boy beg for the ball and get it?

## Commit

`頼む: a boy bows and holds his hands out, and she gives him the ball (plan 180)`, then the report as the
README says. Paste the last Goals lines.

## Lint notes

- plan-lint: 0 errors, 0 warnings (final run).
- plan-check (final layout): **29 of 29 goals PASS** (the 2 `probe` goals are BUILD, asked once built),
  no faults over the whole loop, no TOO FAR reach, no snap. Both bows read (32° ask, 17° thanks), both
  people stay ≥ 88% visible from the seat, the ball reads at 14.4%+ of the kanji (hence `big` min 13.5,
  not 15). Two mid-ease windows (gal2 returning to START, guy2's last MID grip) show the fist stopping
  0.05–0.07u short at the sampled mid-window moment only — the hand is interpolating between two palm
  points there; every goal and fault check still passes at every moment.
- Round-2 fix: the first layout reached for the ball's *middle* (`"to": "ball"`), which drove the fist
  0.14u inside the sphere and put every reach 0.05–0.12u past its arm. The final layout reaches for
  palm points on the sphere's surface (sampled every 0.4 s along the ball's path), which is what the
  built `grip()` does every frame; the boy takes the ball only once it arrives at MID (2.8), and she
  waits at MID (6.1–6.7) instead of reaching down to the low chest ball. The ball's MID point sits at
  z 0.12 / bottom y 0.30 and the chest ball at z 0.10, so the palms stay within arm's reach and the
  ball does not cover the boy from the seat.
