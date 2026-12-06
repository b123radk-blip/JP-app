# Plan 056: 借りる "to borrow" (card w1323560), new scene `q-borrow`

Card: w1323560
Model: basalt
Reviewer: local
Inspect: --loop 8

A word card (借りる, かりる, "to borrow"; the example sentence is "May I borrow this book?"). The scene plays to the
right of the word. This plan is in words, with **goals** in `plans/qwen/qplans/056-kariru/goals.json` and the checked
blockout in `plans/qwen/qplans/056-kariru/layout.json` (its hand reaches are at points, so its hand faults mean
nothing; yours must have none). Read `plans/qwen/CHEATSHEET.md` first and use your tools (`check_goals`, `measure`,
`try_value`). You write the code; the plan gives the numbers.

Verb: hand-over

The scene is the hand-over action from `plans/qwen/verbs/hand-over.json` (copy into the goals, as they are): the
giver's palm on the thing while it travels out, the taker's palm on it before the giver lets go (both hold it 0.3 s or
more), it waits still while it changes hands, it goes from the giver to the taker, no fist inside it for either, and
it shows big. The giver is the girl (she is on the learner's right, so the book travels **left** and her reaching hand
is her **right**, the boy's is his **left**).

**Skills:** hold-a-prop, act-it-out, pose-a-person, animate-beats, read-from-the-seat.

**The idea a child should get:** a boy asks with open hands; a girl holds out her red book; he takes it from her hand,
hugs it to his chest and bows his thanks; she takes it back and holds it again, and the loop begins once more. What a
child sees *is* the meaning: taking a thing out of another person's hand and keeping it — 借りる.

## Code

- `src/effects/vignettes/q-borrow.js` is a stub: replace it with the scene `q-borrow`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": { "type": "q-borrow" }`).
- Its catalog line is in `src/effects/vcat-qw.js`
  (`'q-borrow': VM(pdc('gal2', 'guy2') + 2, '借りる (gal2, guy2): a boy asks with open hands; a girl holds out her red
  book, he takes it from her hand, hugs it to his chest and bows his thanks', ['gal2', 'guy2'])`). Keep the description
  and the models; set the cost (pdc + the book's draw calls) so `check-piece-costs` passes.
- Example to copy the shape from: `src/effects/vignettes/q-pour.js` (pose first, then gestures; `grip`).
- Imports: `acts`, `timeline`, `inOut`, `between` from `./timeline.js`; `actor` from `./model-kit.js`; `solidProp` from
  `../pieces/kit-rig.js`; `G` from `../pieces/shape-kit.js`; `ADULT` from `./q-common.js`.

## The people and the book (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the boy (the one who borrows) | `guy2` at ADULT height: `actor('guy2', ADULT * u)` | feet at x 0.51, z 0.22, facing the learner |
| the girl (the one who lends) | `gal2` at ADULT height | feet at x 1.20, z 0.12, facing the learner (far enough right that the book's right edge, x 0.97 at rest, never reaches her body at x ≥ 1.02; her hand reaches left to x 1.007 to hold it) |
| the red book | `book` (`book.name = 'book'`), 0.24 × 0.18 × 0.05 u, one `solidProp`: red #c03040 covers (0.24 × 0.18 × 0.016 at z ±0.017) around a page block #f2ecdc (0.215 × 0.155 × 0.02); the cover faces the learner, no turn | centre starts in the girl's right hand at (0.85, 0.53, 0.30) — her palm on its right edge, her hand at (1.007, 0.62, 0.30); the layout holds it as a plain box of the same size |

Measured on the real models (plan-check): an ADULT here is 0.93 u tall, chest bone at y 0.46, hips 0.28, head bone
0.64; the arm reaches about 0.28 u. Every reach below is within that (plan-check says OK for each); don't move the
people. The book is held by its **side edges** (and once from below): a palm rests against the cover's side, never
inside the fist — `grip` with `r` = the half-width does exactly that (the fist centre lands `r` plus the fist's half
outside the middle, palm against the surface).

## Timing (loop 8 s; nothing moves while the strokes draw, except the girl's hand settling onto the book)

- 0 to 0.9: both `Idle`. The girl's right hand is already on the book at its right edge; blend the grip in over the
  setup (`A.setup`) so her hand is on the book when the strokes finish — no snap at the wrap.
- 0.9 to 2.1: **the ask.** The boy raises both hands, palms open toward the girl (handTo (0.56, 0.55, 0.36) and
  (0.60, 0.60, 0.38)), and turns his head toward her (`turn('Head', 0, 0.3 * kAsk, 0)`). Down again by 2.1.
- 1.3 to 2.6: **she holds out the book** (a small bow, k 0.2 — her chest turning with it is what the motion check
  wants while her hand carries the book): her arm is out, her palm keeping the right edge at (0.85, 0.53, 0.30)
  through 1.5 to 2.3 (the travel-out goal measures that palm contact).
- 2.1 to 3.3: **it waits at the hand-over point.** The boy's left hand reaches for the book's left edge (its target
  (0.698, 0.62, 0.30), the reach starts 2.1, the palm is on it from about 2.5); both hold it 2.7 to 3.3 (the
  hand-over goal's window). The book does not move (the still goal, 2.3 to 3.3).
- 3.3 to 3.9: **he draws it to his chest** (a bow, k 0.15, turns his chest with the draw): the book goes from
  (0.85, 0.53, 0.30) to (0.66, 0.48, 0.36) in 0.4 s, his left-hand grip carrying the left edge the whole way. She
  lets go as it arrives (her grip eases out over 3.5 to 3.9); he has it.
- 4.5 to 5.5: **he hugs it and bows his thanks** (bow k 0.3): his right hand comes under the book's bottom edge
  (palm up at about (0.60, 0.41, 0.36)) while his left hand stays on the left edge; the book stays at his chest —
  at 4.5 it is at [0.14, 0.12, 0.22] from his chest (the chest goal's window, 4.5 to 5.3).
- 5.5 to 5.9: **he offers it back** (bow k 0.25): his left-hand grip carries the book from (0.66, 0.48, 0.36) right
  back to (0.85, 0.53, 0.30) in 0.4 s; his right hand leaves the bottom at 5.1 to 5.5.
- 5.9 to 6.3: the girl's right hand reaches back to the book's right edge (target (1.007, 0.62, 0.30)), arriving at
  6.3; his left grip lets go (6.1 to 6.5) as her palm takes the edge.
- 6.3 to 8: **she has it back**, holding it where it began (the back-in-hand goal, 6.4 to 7.9); both give a small
  bow — hers k 0.12 (6.4 to 7.4), his k 0.15 (6.8 to 7.8), thanks again. From 7.8 on both `Idle`, the book in her
  right hand where it began, so the loop ends where it began.

## Code notes (the same seconds and points as the layout)

- The book's path is two eased beats, `const T = timeline(v, { pull: [3.3, 0.4], back: [5.5, 0.4] })`, then every
  frame (centre) `book.position.set((0.85 - 0.19 * T.pull + 0.19 * T.back) * u, (0.53 - 0.05 * T.pull) * u,
  (0.30 + 0.06 * T.pull - 0.06 * T.back) * u)` — the same places the layout keys go through: (0.85, 0.53, 0.30) →
  (0.66, 0.48, 0.36) → (0.85, 0.53, 0.30). No turn, and it never leaves the hands.
- `who.pose('Idle', t)` first for both, every frame. Then, in this order:
  - the ask: `const kAsk = inOut(v, 0.9, 0.4, 1.7, 0.4); boy.handTo('R', W(0.56, 0.55, 0.36), kAsk);
    boy.handTo('L', W(0.60, 0.60, 0.38), kAsk); boy.turn('Head', 0, 0.3 * kAsk, 0);`
  - the girl's grip on the book's right edge: `const kG = A.setup * (v < 3.5 ? 1 : v < 5.9 ? 1 - between(v, 3.5, 0.4) : between(v, 5.9, 0.4));
    girl.grip('R', bookMid, NEG_X, 0.12 * u, kG);` with `bookMid` the book's live position every frame and
    `NEG_X = new THREE.Vector3(-1, 0, 0)` (hand to book). (`A.setup` is 1 once the strokes are done, so the wrap is smooth.)
  - the boy's left grip on the left edge, from the hand-over to the offer-back:
    `const kL = between(v, 2.1, 0.4) * (1 - between(v, 6.1, 0.4)); boy.grip('L', bookMid, POS_X, 0.12 * u, kL);`
    with `POS_X = new THREE.Vector3(1, 0, 0)`.
  - the boy's right hand under the bottom while he hugs it: `const kRb = between(v, 4.5, 0.4) * (1 - between(v, 5.1, 0.4));
    boy.grip('R', bookMid, UP, 0.03 * u, kRb);` with `UP = new THREE.Vector3(0, 1, 0)` (palm up, under the book;
    `r` = half the book's thickness, so the palm rests against the bottom — tune it with `measure`, no goal needs
    this hand on the book).
- The bows: `girl.bow(0.2 * inOut(v, 1.3, 0.4, 2.2, 0.4) + 0.12 * inOut(v, 6.4, 0.4, 7.0, 0.4))` and
  `boy.bow(0.15 * inOut(v, 3.3, 0.4, 3.9, 0.4) + 0.3 * inOut(v, 4.5, 0.4, 5.1, 0.4) + 0.25 * inOut(v, 5.5, 0.4, 6.1, 0.4)
  + 0.15 * inOut(v, 6.8, 0.4, 7.4, 0.4))`. The bows are what turns each chest with the hands (the motion check's
  "the body works with the hands"); a bow of 0.3 turns the chest enough for the hug, and each pair overlaps never
  (they ease out before the next eases in, except at 5.5 where the offer-back takes over from the hug).
- The layout's hand points are the blockout's approximation of the grips (a plain two-bone reach cannot twist a palm
  onto an edge, so the layout keeps each fist a little clear of the book); in the built scene the grips follow the
  live book, so one grip per hand per carry is enough — the layout's points are the places above.
- Try anything you are unsure of with `kit_try` (the reach points and the bow amounts are already verified: plan-check
  says OK for every reach, and every goal passes on the layout).

## Goals and checks

- After every change: `check_goals` with card w1323560, goals `plans/qwen/qplans/056-kariru/goals.json`, loop 8.
- The three `touches` goals measure skin to the book's surface (≤ 0.015 u): the girl's while she holds it out
  (1.5–2.3), the boy's once he has it (2.7–3.3, before she lets go at 3.5), and the girl's at the end (6.4–7.9). If
  one FAILs, `measure` the hand and the book (`what: "gal2 right hand,book"`) and move the grip's `r` or the point,
  never the book's path.
- The two `clear` goals run over the whole loop: no fist inside the book, ever. The grips keep every palm against a
  surface and the fist outside it; if one FAILs, measure the hand and the book at the failing moment and pull the
  grip point out (a larger `r`), never shrink the book.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-borrow$"`. Then one full inspect run and look at it, above all
  `held.jpg` (the book and the three hands close up): `node scripts/inspect.mjs w1323560 --goals
  plans/qwen/qplans/056-kariru/goals.json --loop 8 --times 0.5,1.9,2.9,3.5,4.9,6.1 --out
  plans/qwen/renders/056-kariru`. Then the orbit render: `node scripts/orbit.mjs w1323560 --times 1.9,2.9,4.9 --out
  plans/qwen/renders/056-kariru.jpg`. Ask yourself: would a child see a book go from one hand to another and be kept?

## Commit

`借りる: a boy borrows a girl's red book, hugs it and bows (plan 056)`, then the report as the README says. Paste the
last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.