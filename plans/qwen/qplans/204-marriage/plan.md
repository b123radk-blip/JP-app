## Ideas
1. Two people face each other across a small gap, and one goes down on one knee to offer a plain gold ring. The other bends down, smiles, and lets the ring slide onto a finger, then helps the kneeling person stand. The last thing seen is both people standing close, holding hands, with the ring shining on the raised hand. Scores: instant 3, story 3, life 3, new 1, sense 3 = 13
2. [no person] Two plain gold rings hang apart from a single hook, swinging gently on their own. One ring swings wider, catches the other, and gives a bright clink as it passes through it. The last thing seen is the two rings linked together, hanging and swinging as one pair. Scores: instant 2, story 2, life 1, new 3, sense 3 = 11
3. Two people stand on opposite sides of a long ribbon, each holding one end and pulling it taut. They walk toward each other, bring the ends together in the middle, and tie the two ends into a single bow. The last thing seen is that one bow, tight in the centre, with a ribbon still running from it to each person. Scores: instant 2, story 3, life 2, new 2, sense 3 = 12

**Pick: idea 1**

Settled: idea 1 (tested on a fresh model before the plan)

# Plan 204: 結婚 "marriage" (card w1254790), new scene `q-marriage`

Card: w1254790
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a man in a suit crouches down in front of a woman in a suit and holds out a gold
ring toward her. She bends toward it, takes the ring, and raises her hand with the ring on it. He stands up and
they take each other's hands. The last thing seen is the two of them standing, holding hands, her raised hand
shining with the gold ring. Everything in it says "marriage": the kneeling offer, the ring on the finger, the
hands taken.

Payoff: 5.4: the ring is on her raised left hand and sparkles; she looks at it, he takes her right hand at 5.8,
and the held-hands pose stays until 7.4 s.

Child test: a man goes down on one knee and offers a gold ring; she puts it on her finger and they hold hands.

## Code

- `src/effects/vignettes/q-marriage.js` is a stub: replace it with the scene `q-marriage`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and
  the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-marriage': VM(...)`). Rewrite it with the real description,
  the two models `suitMan`, `suitWoman`, and the cost measured by `node scripts/check-piece-costs.mjs vignette
  "^q-marriage$"` (the ring object plus the sparkle burst plus the two models).
- The recipe under it stays as it is (`material ivory`, `backdrop sky:dawn`). The scene must not move the glyph:
  no `stage.glyph`, no stroke offsets. `Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat,
  fix-a-failing-goal`. No `Verb:` line: no verb template fits a proposal.
- Layout checked with the real models: `plans/qwen/qplans/204-marriage/layout.json`, goals in
  `plans/qwen/qplans/204-marriage/goals.json`, objects in `plans/qwen/qplans/204-marriage/objects.json`.
  Read `plans/qwen/CHEATSHEET.md` first. Imports: `const { L, W, toWorld } = places(stage, group)` from
  `./helpers.js`; `between`, `inOut`, `timeline`, `bump` from `./timeline.js`; `actor` from `./model-kit.js`;
  `OBJECTS` from `../pieces/objects/index.js`; `burst` via `K.burst` / `pieces/kit-things.js` for the sparkle.
  Name every mesh the goals use: `ring.name = 'ring'`, `sparkle.name = 'sparkle'`.

## The people and the ring (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `suitMan` at `ADULT` height (`actor('suitMan', ADULT * u)`) | feet at (0.55, 0, 0.05), turned +55 deg (toward her) |
| the woman | `suitWoman` at `ADULT` height (`actor('suitWoman', ADULT * u)`) | feet at (1.01, 0, 0.05), turned -55 deg (toward him) |
| the ring | `ring` from `OBJECTS["gold-ring"](u * 22)` (see objects.json) | see the beats; a gold circle, front toward +z, centre at the keyed point |
| the sparkle | `sparkle` | `burst(u, { s: 0.11, color: 0xfff4c0 })` at the raised ring, `userData.flies = true` |

- The ring object is built with its torus **centred on the origin** (not resting on the ground), front toward +z.
  Every key below is therefore the ring's centre. At layout scale 22 it is 0.22 x 0.22 x 0.088 u (see the
  `scaleWhy` in objects.json: the ring is the whole story, shown picture-book big).
- Both people call `a.pose(clip, t)` first every frame, then `a.alive(v, { loop: 8, look: <fixed point> })`.
  The man looks at the woman (1.0-5.4), the woman looks at the ring (1.6-4.6) then at the man (5.4-8). Use
  `a.lookAt` / the alive look point, never a point that moves back and forth.
- **Crouch, not a kneel clip:** there is no kneel clip. In the layout the man bows 0.45 (1.0-5.4) and the
  check passes; in the built scene blend `Idle` toward `PickUp`'s low pose only part-way (the `0.5 * k` crouch
  in `q-dad.js`, 1.0-2.2), hold it through the offer, and blend back through `StandUp` from 5.4 to 6.6. Never
  loop `PickUp` and never switch clips in one frame: use `a.poseBlend`. If the full crouch folds an elbow
  sideways, keep the part-way blend and the bow instead.

## Timing (loop 8 s; nothing moves while the strokes draw)

1. **0.0 to 1.0: standing.** Both `Idle`, facing the learner. The ring is in the man's right hand at
   **(0.62, 0.40, 0.12)** (`grip('R', ringCentre, toward +z, 0.047 * u, k)` rising 0 to 1 over 0-0.4, then
   `hold(ring, 'R', group, 0.047 * u)`; 0.047u is the ring's tube radius at scale 22).
2. **1.0 to 2.2: he goes down.** `bow` k 0.45 (1.0–4.8, so the offer is made low). The ring stays in his right hand.
3. **2.2 to 3.4: the offer.** His right hand brings the ring to **(0.80, 0.38, 0.12)** and holds it out toward
   her; he looks at her, she looks at the ring. The ring is the lowest and brightest thing between them.
4. **3.4 to 4.6: she takes it.** Her left hand comes to the ring's right edge at
   **(0.84, 0.38, 0.12)** (arrived by 3.8). Both hands are on the ring 3.4-4.4. From 4.4 the ring moves with
   **her** left hand to **(0.92, 0.45, 0.14)**; his right hand lets go by 3.4.
5. **4.6 to 5.4: ring on her finger.** Her left hand raises the ring to **(0.92, 0.66, 0.12)** and keeps it
   there until 7.4. The ring sits on the raised hand's finger line (centre on the hand, band front toward +z).
6. **5.4 to 6.6: he stands, they take hands.** `bow` eases back to 0. Both near hands come to the shared
   point (his left 0.76, her right 0.92, meeting at (0.84, 0.52, -0.10)): his from 6.0, hers staggered 0.2 s
   later from 6.2, arrived by 6.6, and stay there: they hold hands.
7. **6.4 to 7.4: the payoff.** The `sparkle` burst pops just in front of the raised ring at **(1.01, 0.72,
   0.17)** (visible
   6.2-7.6, `flies: true`). She looks at the man, he looks at her. Held hands and raised ring stay on screen.
8. **7.4 to 8.0: reset, unseen.** Their right hands ease back to the clip pose (by 7.8). The ring is hidden
   7.4-8.0 and 0-0.5 (scale 0, as in plan 063's cup) while its keys travel back to his hand **(0.62, 0.40, 0.12)**, so
   the loop closes exactly on the v = 0 pose: standing, hand at the clip pose, ring hidden until his hand
   arrives at 1.0. Never show the ring travelling back.

## Goals and checks

- After every change: `check_goals` with card w1254790, goals `plans/qwen/qplans/204-marriage/goals.json`, loop 8.
- The `touches` windows start 0.4 s after each reach starts (the reach ease-in). The man's offer hand must be on
  the ring's surface, not inside it: if `clear` fails, measure the hand and the ring and move the grip point out
  from the band (radius + r), or turn the palm.
- The ring is a thin torus, so its seen pixels are its band only: keep it at z 0.12-0.14 (toward the learner)
  and in front of both bodies, never behind a suit. The `big` goals ask min 8 at the offer and raised; if one
  fails, move the ring 0.05 toward the learner, not bigger.
- When every goal passes, run the usual checks from the README: `node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-marriage$"`, one full inspect run, and the orbit render.

## Lint notes

- flies: the sparkle burst (radius 0.11 u) sits at (1.01, 0.72, 0.17), 0.13 u in front of the raised ring's
  centre (0.92, 0.66, 0.12), so its edge intentionally overlaps the ring's box: it reads as sparkles ON the
  ring. It is hidden until 6.2, when the ring is already raised and held, so it never floats in empty air.

## Commit

`結婚: man offers a ring, she raises it, they hold hands (plan 204)`, then the report as the README says.
