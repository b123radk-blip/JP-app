> **Build from Qwen's own plan** (planning task 204-plan-marriage.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `gold-ring` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['gold-ring'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/204b-marriage-build.layout.json
Wait: 204b-marriage-build-obj-gold-ring.md
Blind: q-\w+-qp\.js
Reviewer: local
Model: glimmer-basalt-mix
Card: w1254790
## Ideas
1. Two people stand side by side facing the learner. Each holds a gold ring up in an inner hand; their inner hands cross in the middle and swap rings, each hand coming back holding the other's ring raised. Then their outer hands clasp in the middle. At the end both rings sparkle at once on the raised inner hands, outer hands clasped, facing the learner. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] Two plain gold rings hang apart from a single hook, swinging gently on their own. One ring swings wider, catches the other, and gives a bright clink as it passes through it. The last thing seen is the two rings linked together, hanging and swinging as one pair. Scores: instant 2, story 2, life 1, new 3, sense 3 = 11
3. Two people stand on opposite sides of a long ribbon, each holding one end and pulling it taut. They walk toward each other, bring the ends together in the middle, and tie the two ends into a single bow. The last thing seen is that one bow, tight in the centre, with a ribbon still running from it to each person. Scores: instant 2, story 3, life 2, new 2, sense 3 = 12

**Pick: idea 1**

# Plan 204: 結婚 "marriage" (card w1254790), new scene `q-marriage`

Inspect: --loop 8

**The idea a child should get:** a man and a woman stand side by side, turned toward each other, each holding a
gold ring up in an inner hand. Their inner hands cross in the middle and swap rings, then their outer hands
clasp in the middle. The last thing seen is both rings up and sparkling at once on the raised inner hands,
outer hands clasped. No kneeling, no single ring offered to anybody: two rings are exchanged, so it says the
marriage act, not a proposal.

Payoff: 5.8: both rings sparkle at once; both heads turn to look at each other (5.8-6.3), and the exchanged-
rings-up, hands-clasped pose stays on screen until 7.4 s.

Child test: two people standing together, swapping gold rings and then clasping hands.

## Code

- `src/effects/vignettes/q-marriage.js` is a stub: replace it with the scene `q-marriage`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and
  the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-marriage': VM(...)`). Rewrite it with the real description,
  the two models `suitMan`, `suitWoman`, and the cost measured by `node scripts/check-piece-costs.mjs vignette
  "^q-marriage$"` (two ring objects plus the two sparkle bursts plus the two models).
- The recipe under it stays as it is (`material ivory`, `backdrop sky:dawn`). The scene must not move the glyph:
  no `stage.glyph`, no stroke offsets. `Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat,
  fix-a-failing-goal`. No `Verb:` line: no verb template fits this ring exchange.
- Layout checked with the real models: `plans/qwen/qplans/204-marriage/layout.json`, goals in
  `plans/qwen/qplans/204-marriage/goals.json`, objects in `plans/qwen/qplans/204-marriage/objects.json`.
  Read `plans/qwen/CHEATSHEET.md` first. Imports: `const { L, W, toWorld } = places(stage, group)` from
  `./helpers.js`; `between`, `inOut`, `timeline`, `bump` from `./timeline.js`; `actor` from `./model-kit.js`;
  `OBJECTS` from `../pieces/objects/index.js`; `burst` via `K.burst` / `pieces/kit-things.js` for the sparkles.
  Name every mesh the goals use: `hisRing.name = 'hisRing'`, `herRing.name = 'herRing'`,
  `sparkleHis.name = 'sparkleHis'`, `sparkleHer.name = 'sparkleHer'`.

## The people and the rings (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `suitMan` at `ADULT` height (`actor('suitMan', ADULT * u)`) | feet at (0.55, 0, 0.05), turned +55 deg (toward her) |
| the woman | `suitWoman` at `ADULT` height (`actor('suitWoman', ADULT * u)`) | feet at (1.08, 0, 0.05), turned -55 deg (toward him) |
| his ring | `hisRing` from `OBJECTS["gold-ring"](u * 22)` (see objects.json) | starts in his right hand, ends in her left hand; a gold circle, front toward +z, centre at the keyed point |
| her ring | `herRing` from `OBJECTS["gold-ring"](u * 22)` (see objects.json) | starts in her left hand, ends in his right hand; a gold circle, front toward +z, centre at the keyed point |
| his sparkle | `sparkleHis` | `burst(u, { s: 0.11, color: 0xfff4c0 })` at `hisRing`'s final place (0.94, 0.53, 0.21), `userData.flies = true` |
| her sparkle | `sparkleHer` | `burst(u, { s: 0.11, color: 0xfff4c0 })` at `herRing`'s final place (0.70, 0.53, 0.23), `userData.flies = true` |

- Both rings use the same `gold-ring` object, built with its torus **centred on the origin** (not resting on the
  ground), front toward +z. Every key below is therefore a ring's centre. At layout scale 22 each ring is
  0.22 x 0.22 x 0.088 u (see the `scaleWhy` in objects.json: the ring is the whole story, shown picture-book big).
- Both people stay in `Idle` the whole loop. **Do not kneel, crouch, or bow either person**, and do not turn
  either away from the other: the man stays at +55 deg and the woman at -55 deg throughout.
- Both people call `a.pose(clip, t)` first every frame, then `a.alive(v, { loop: 8, look: <fixed point> })`.
  The man looks at `hisRing` from 1.0 to 3.4 and the woman at `herRing` from 1.4 to 3.4 (its live centre),
  then at each other from 5.8 to 8. Use `a.lookAt` / the alive look point for the second look, never a point
  that moves back and forth.
- Each inner hand grips the ring it is carrying: `grip` the ring's live centre, palm against the tube, `toward +z`,
  radius `0.047 * u` (the ring's tube radius at scale 22), then `hold(ring, side, group, 0.047 * u)`. The ring
  centre sits on the raised hand's finger line, band front toward +z. Aim the grip at the thin tube, never at
  the fat of the hand. The hands follow their OWN ring across (first reach 0.6-3.0), then switch at 3.0 and
  follow the other ring from 3.0 to 7.4, so a fist never goes through the ring it just left.
- The two rings cross in height, not at one shared centre: `hisRing` crosses high at (0.80, 0.56, 0.18) and
  `herRing` low and forward of the man's torso at (0.60, 0.28, 0.28) by 3.0, so their boxes (0.22 tall) never
  overlap and neither fist lags into the other ring. Both hold until 3.4, then settle to chest height at the
  far ends (hisRing (0.94, 0.45, 0.18), herRing (0.70, 0.45, 0.20)) by 3.8, once the trade is done.
- The outer hands clasp at two points split diagonally: `handTo` his left hand to (0.80, 0.55, -0.04) from 3.8
  and her right hand to (0.88, 0.47, -0.14) from 4.0, staggered 0.2 s, 0.15u apart so the forearms never touch.

## Timing (loop 8 s; nothing moves while the strokes draw)

1. **0.0 to 1.0: hands find the rings.** Both rings sit hidden at (0.578, 0.35, 0.162) and (0.94, 0.34, 0.10).
   His right hand (reach starts 0.6) and her left hand (reach starts 0.6) come to them and arrive by 1.0.
   Both rings become visible at 0.9.
2. **1.0 to 1.8: both raise a ring.** His right hand raises `hisRing` to (0.618, 0.45, 0.182), then steps it
   forward to z 0.262 by 2.2; her left hand raises `herRing` to (0.90, 0.45, 0.10). Both look at the ring
   they are carrying.
3. **1.8 to 3.8: the cross and the trade.** The rings cross in height: `hisRing` high to (0.80, 0.56, 0.18),
   `herRing` low and forward to (0.60, 0.28, 0.28), both by 3.0, hands following their own ring. At 3.0 the
   hands switch: his right hand takes `herRing`, her left hand takes `hisRing`. Both rings hold until 3.4,
   then settle to chest height at the far ends by 3.8: `herRing` to (0.70, 0.45, 0.20) in his hand and
   `hisRing` to (0.94, 0.45, 0.18) in hers. Each hand grips the ring it is carrying for the whole time.
4. **3.8 to 4.4: outer hands clasp.** His left hand (from 3.8) and her right hand (from 4.0) come to the
   points (0.80, 0.55, -0.04) and (0.88, 0.47, -0.14) and stay there until 7.4. The exchanged rings stay raised on the inner hands.
5. **4.6 to 5.4: both lift the rings higher.** Both inner hands lift the ring they received from y 0.45 to
   y 0.53 (his hand carries `herRing` to (0.70, 0.53, 0.20), hers carries `hisRing` to (0.94, 0.53, 0.18))
   and hold it there until 7.4. The outer hands stay clasped.
6. **5.8 to 7.4: the payoff.** The `sparkleHis` burst pops just in front of `hisRing` at (0.94, 0.53, 0.21) and
   `sparkleHer` at (0.70, 0.53, 0.23); both visible 5.8-7.4, `flies: true`. Both heads turn to look at each
   other (5.8-6.3). Rings raised and hands clasped stay on screen until 7.4.
7. **7.4 to 8.0: reset, unseen.** All four hand reaches end at 7.4 and ease back to the `Idle` clip pose by 7.8.
   Both rings are hidden 7.4-8.0 while their keys travel back to (0.578, 0.35, 0.162) and (0.94, 0.34, 0.10), so
   the loop closes exactly on the v = 0 pose: standing, hands at the clip pose, rings hidden until the next
   raise. Never show a ring travelling back.

## Goals and checks

- After every change: `check_goals` with card w1254790, goals `plans/qwen/qplans/204-marriage/goals.json`, loop 8.
- The `touches` windows start 0.4 s after each reach starts (the reach ease-in). A hand must be on the ring's
  tube surface, not inside it: if `clear` fails, measure the hand and the ring and move the grip point out from
  the band (radius + r), or turn the palm.
- The rings are thin tori, so their seen pixels are their bands only: keep them at y 0.45-0.53, in front of
  both torsos and below the faces, never behind a suit. The `big` goals ask min 8 before and after the swap
  (not during the crossing, when one ring passes in front of the other); if one fails, move the ring 0.05
  toward the learner, not bigger.
- When every goal passes, run the usual checks from the README: `node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-marriage$"`, one full inspect run, and the orbit render.

## Lint notes

- idle: the 5.4-7.4 hold is the payoff pose itself, not dead time: both people breathe (alive), both sparkles
  pop at 5.8 and both heads turn to each other at 5.8-6.3, and the exchanged-rings-up, hands-clasped pose
  stays on screen until 7.4 as the payoff requires. The action before it (raise, swap, clasp, lift) fills 0-5.4.
- flies: each sparkle burst (radius 0.11 u) sits just in front of its ring (sparkleHis z 0.21 over hisRing
  z 0.18, sparkleHer z 0.23 over herRing z 0.20), so it reads as sparkles ON the ring it belongs to. Both
  bursts are hidden until 5.8, when the rings are already raised and held, so they never float in empty air.

## Commit

`結婚: turned toward each other, rings swapped, hands clasped (plan 204)`, then the report as the README says.
