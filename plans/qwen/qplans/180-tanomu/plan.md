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

Payoff: 4.9 s: the ball is in the boy's hands at his chest, 0.6 s after the give (4.3–4.9); he bounces once
happily holding it at 5.3–5.9, and it stays in his hands until 5.9 s.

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
  palm against the ball's −x face (`toward` = +x), the boy's left palm against its +x face (`toward` = −x),
  his right palm against its −x face (`toward` = +x). Grip first, then place the ball from the path; the
  palm rests against the sphere's surface, never inside it. The checked palm points below are the blockout's
  hand targets (palm ≈ 0.19–0.22u from the ball's middle for gal2, 0.18u for the boy); the built grips must
  re-verify the no-fist-inside check with `kit-try` (see Lint notes).
- **Alive:** right after `pose('Idle', t)` every frame call `alive(v, { loop: 8, seed: ... })` for both
  people. Gal2 looks at the boy from 1.0 to 2.4 (`look: boyWorldPoint`, `lookK` following the bow amount);
  the boy looks at the ball from 0 to 3.2 (`look: ballMid`, `lookK` eased in over 0.4 s).
- **Palms up when he asks:** `handTo` both hands to the ask points in `## Timing`, then
  `twist(side, UP, k)` with `UP = new THREE.Vector3(0, 1, 0)` (palm facing up) while the bow is out,
  `k = inOut(v, 1.0, 0.8, 2.6, 0.4)`. Use `a.bow(k)` for both bows, `k = inOut(v, 0.9, 0.4, 2.4, 0.4)`
  (peak at 1.85, the checked 32° window) and `k = inOut(v, 7.0, 0.4, 7.6, 0.4)` (peak at 7.4, the
  checked 28° window).

## The people and the ball (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman (giver) | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.52, z −0.06, turned toward the boy: `group.rotation.y = 0.96` (55°). Measured: hips y 0.27, chest y 0.45, shoulders y 0.54, top y 0.93; arm 0.28u |
| the boy (asker) | `guy2` at `KID` height: `actor('guy2', KID * u)` | feet at x 0.92, z 0.05, turned toward the woman: `group.rotation.y = -0.96` (−55°). Measured: hips y 0.17, chest y 0.28, shoulders y 0.33, top y 0.57; arm 0.17u |
| the ball | `ball` — the `ball` object of objects.json, 0.285 x 0.285 x 0.285 | bottom (origin) on the path below: START (0.56, 0.31, 0.16), MID (0.71, 0.30, 0.12), chest (0.72, 0.16, 0.18) |

- The two stand 0.40u apart, facing each other across the gap; their bodies never pass into each other.
  Gal2's right hand works the ball's −x face, the boy's left hand its +x face. Both shoulders sit about
  0.1u behind the ball plane in z, so every palm point stays at z ≤ 0.20 and at most 0.22u from its
  shoulder — the layout was tuned against the measured reaches (all 14 reaches OK).

## Timing (loop 8 s; nothing moves while the strokes draw: `const v = A.u < 0 ? 0 : A.v`)

The ball's keys give its **bottom** (its origin); its middle is 0.1425u higher. `timeline` beats move it
between the three points: `offer: [2.4, 0.8]`, `draw: [4.3, 0.6]`, `back: [5.9, 1.0]`, `return: [6.9, 0.4]`.

- **0.0–1.0 — rest:** both `Idle`. Gal2 holds the ball at START, right palm at (0.38, 0.46, 0.16).
  The boy looks at the ball, hands at his sides.
- **1.0–2.4 — he asks:** the boy bows (`bow`, peak 1.85) and holds both hands forward, palms up:
  right (0.84, 0.35, 0.13), left (0.86, 0.35, 0.19). Gal2 looks at him.
- **2.4–3.2 — she holds it out:** the ball moves START → MID, her right palm following to (0.49, 0.44, 0.12).
- **2.4–4.3 — he takes it:** his left hand comes to the ball's +x face at (0.89, 0.44, 0.12) and grips it;
  the ball waits still in the middle. **Both hold it from 3.2 to 3.9.** His right hand stays forward
  until 2.7, then drops back to his side.
- **3.9–6.1 — she lets go:** her grip eases to 0 and her hand falls back to the START palm point.
- **4.3–4.9 — he draws it in:** MID → chest, his left palm on the +x face at (0.90, 0.32, 0.16);
  his right palm rests loose at his side (0.82, 0.35, 0.04) from 4.9 — the chest ball is too far in
  front for his right hand to reach its near face (checked: 0.13u from the shoulder).
- **4.9–5.9 — the payoff:** he holds the ball at his chest with his left hand, waits still to 5.3, then
  bounces once happily (the ball rises 0.05u, up and down, 5.3–5.9; the boy stays planted — the
  blockout's person-hop was rejected as a FLOATS fault), the ball staying in his grip.
- **5.9–6.9 — he hands it back:** chest → MID, his left palm back on the +x face at (0.89, 0.44, 0.12)
  from 6.1; his right hand forward again at (0.87, 0.35, 0.13). Gal2's right palm comes to the −x face
  at (0.49, 0.44, 0.12) from 6.1.
- **6.9–7.3 — she takes it back:** the ball moves MID → START, her palm following to (0.38, 0.46, 0.16)
  (arriving at 7.15, ahead of the ball); his left hand lets go at 6.9 and comes forward to the ask
  point (0.86, 0.35, 0.19) from 6.9.
- **7.0–8.0 — his thanks:** the boy bows again (`bow`, peak 7.4), hands forward. Both `Idle` by 8.0,
  the ball in her hand exactly where the loop started; the bow and the bounce are back to 0.

## Goals and checks

- After every change: `check_goals` with card w1548370, goals
  `plans/qwen/qplans/180-tanomu/goals.json`, loop 8.
- If a `touches` goal FAILs, `measure` the hand and the ball at the failing moment
  (`what: "gal2 right hand,ball"`) and move the grip point out from the middle (radius + fist), never the
  ball's path. If a reach shows TOO FAR, the hand point is too far from its shoulder: pull the palm point
  0.03u toward the person's body.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-ask-favor$"`. Then one full inspect run and
  look at it, and the orbit render. Ask yourself: would a child see a boy beg for the ball and get it?

## Commit

`頼む: a boy bows and holds his hands out, and she gives him the ball (plan 180)`, then the report as the
README says. Paste the last Goals lines.

## Lint notes

- plan-lint: (filled after plan-lint)
- plan-check (final layout): 27 of 28 goals PASS, the 2 `probe` goals are BUILD (once built), all 14
  reaches OK, no snap. One known blockout artifact, left as-is after four different ease tweaks: at t+7
  exactly, gal2's `FistR` shows 5 skin points inside the ball (of 475) during the return ease. The
  blockout eases the hand window and the ball keys independently, so mid-ease the fist briefly leads the
  ball's surface; the built scene grips with `grip()` against the ball's live surface every frame, which
  cannot do this — the builder must confirm with `kit-try` that no fist is inside the ball on the return.
  Everything else is clean: both bows read (32° and 28° chest turn), both people stay ≥ 84% visible from
  the seat, the ball reads at 14.4–14.7% of the kanji (hence `big` min 13.5, not 15).
- The ball's MID point had to move to z 0.12 / bottom y 0.30: both shoulders sit ~0.1u behind the ball
  plane, so z 0.20 palms measured TOO FAR for the kid, and a MID bottom of 0.50 put the ball's middle
  0.2u above his palm. The chest ball sits at x 0.72 (left hand only) so it never covers the boy's
  side-on silhouette from the seat.
