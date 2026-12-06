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
| the boy (the one who borrows) | `guy2` at ADULT height: `actor('guy2', ADULT * u)` | feet at x 0.50, z 0.22, facing the learner |
| the girl (the one who lends) | `gal2` at ADULT height | feet at x 1.20, z 0.12, facing the learner (far enough right that the book's right edge, x 1.13 at the end, never reaches her face at x ≈ 1.24) |
| the red book | `book` (`book.name = 'book'`), 0.26 × 0.20 × 0.05 u, one `solidProp`: red #c03040 covers (0.26 × 0.20 × 0.016 at z ±0.017) around a page block #f2ecdc (0.235 × 0.175 × 0.02); the cover faces the learner, no turn | centre starts in the girl's right hand at (1.00, 0.62, 0.22); the layout holds it as a plain box of the same size, bottom at y 0.52 |

Measured on the real models (plan-check): an ADULT here is 0.9 u tall, chest bone at y 0.45, hips 0.27, head bone
0.63; the arm reaches about 0.27 u (hand to about y 0.8). Every reach below is within that (plan-check says OK for
each); don't move the people. The book is held by its **side edges** (and once from below): a palm rests against the
cover's side, never inside the fist — `grip` with `r` = the half-width does exactly that (the fist centre lands `r`
plus the fist's half outside the middle, palm against the surface).

## Timing (loop 8 s; nothing moves while the strokes draw, except the girl's hand settling onto the book)

- 0 to 0.9: both `Idle`. The girl's right hand is already on the book at its right edge (1.20, 0.62, 0.22); blend the
  grip in over the setup (`A.setup`) so her hand is on the book when the strokes finish — no snap at the wrap.
- 0.9 to 2.1: **the ask.** The boy raises both hands, palms open toward the girl (handTo (0.56, 0.55, 0.38) and
  (0.62, 0.60, 0.40)), and turns his head toward her (`turn('Head', 0, 0.3 * k, 0)`). Down again by 2.1.
- 1.3 to 2.6: **she holds out the book** (a small bow, k 0.2 — her chest turning with it is what the motion check
  wants while her hand carries the book): her right hand carries the book from (1.00, 0.62, 0.22) left to the
  hand-over point (0.85, 0.62, 0.25) during 1.5 to 2.3, the palm keeping the right edge throughout.
- 2.3 to 3.3: **it waits** at the hand-over point. The boy's left hand arrives at the book's left edge
  (0.65, 0.62, 0.26) — the reach starts 2.3, the hand is on it from 2.7; both hold it 2.7 to 3.3.
- 3.5 to 3.9: she lets go (her grip eases out); he has it.
- 3.3 to 4.3: **he draws it to his chest** (a bow, k 0.25, turns his chest with the draw): the book goes from
  (0.85, 0.62, 0.25) to (0.56, 0.60, 0.35), his left hand keeping the left edge (its steps at x 0.5325, 0.4375 and
  0.36 keep the fist 0.05 u or more clear of the edge the whole way).
- 4.5 to 5.5: **he hugs it and bows his thanks** (bow k 0.35): his right hand comes under the book's bottom edge
  (0.56, 0.43, 0.35, palm up) while his left hand stays on the left edge; the book stays at his chest, about 0.05 u
  clear of his bowing head (bow k 0.35 keeps the head at z ≈ 0.23, the book's back face is at z 0.325).
- 5.5 to 6.3: **he offers it back** (bow k 0.25): his left hand carries the book from (0.56, 0.60, 0.35) right to
  (0.92, 0.62, 0.22) in two steps (x 0.54 then 0.76), the fist staying clear of the left edge; his right hand leaves
  the bottom at 5.1.
- 5.9 to 6.3: the girl's right hand reaches back to the book's right edge (1.20, 0.62, 0.22), arriving at 6.3.
- 6.3 to 7.2: **she takes it back** and settles it to (1.00, 0.62, 0.22) where it started; his left hand lets go
  (6.3 to 6.7). From 7.2 on both `Idle`, the book in her right hand where it began, so the loop ends where it began.

## Code notes (the same seconds and points as the layout)

- The book's path is four eased beats, `const T = timeline(v, { out: [1.5, 0.8], pull: [3.3, 1.0], back: [5.5, 0.8], settle: [6.3, 0.9] })`,
  then every frame (centre) `book.position.set((1.00 - 0.15 * T.out - 0.29 * T.pull + 0.36 * T.back + 0.08 * T.settle) * u,
  (0.62 - 0.02 * T.pull) * u, (0.22 + 0.03 * T.out + 0.10 * T.pull - 0.13 * T.back) * u)` — the same places the layout
  keys go through: (1.00, 0.62, 0.22) → (0.85, 0.62, 0.25) → (0.56, 0.60, 0.35) → (0.92, 0.62, 0.22) → (1.00, 0.62, 0.22).
  No turn, and it never leaves the hands.
- `who.pose('Idle', t)` first for both, every frame. Then, in this order:
  - the ask: `const kAsk = inOut(v, 0.9, 0.4, 1.7, 0.4); boy.handTo('R', W(0.56, 0.55, 0.38), kAsk);
    boy.handTo('L', W(0.62, 0.60, 0.40), kAsk); boy.turn('Head', 0, 0.3 * kAsk, 0);`
  - the girl's grip on the book's right edge: `const kG = A.setup * (v < 3.5 ? 1 : v < 5.9 ? 1 - between(v, 3.5, 0.4) : between(v, 5.9, 0.4));
    girl.grip('R', bookMid, NEG_X, 0.13 * u, kG);` with `bookMid` the book's live position every frame and
    `NEG_X = new THREE.Vector3(-1, 0, 0)` (hand to book). (`A.setup` is 1 once the strokes are done, so the wrap is smooth.)
  - the boy's left grip on the left edge, one grip from the hand-over to the end of the offer:
    `const kL = between(v, 2.3, 0.4) * (1 - between(v, 6.3, 0.4)); boy.grip('L', bookMid, POS_X, 0.13 * u, kL);`
    with `POS_X = new THREE.Vector3(1, 0, 0)`.
  - the boy's right hand under the bottom while he hugs it: `const kRb = between(v, 4.5, 0.4) * (1 - between(v, 5.1, 0.4));
    boy.grip('R', bookMid, UP, 0.10 * u, kRb);` with `UP = new THREE.Vector3(0, 1, 0)` (palm up, under the book).
- The bows: `girl.bow(0.2 * inOut(v, 1.3, 0.4, 2.2, 0.4))` and
  `boy.bow(0.25 * inOut(v, 3.3, 0.4, 3.9, 0.4) + 0.35 * inOut(v, 4.5, 0.4, 5.1, 0.4) + 0.25 * inOut(v, 5.5, 0.4, 6.1, 0.4))`.
  The bows are what turns each chest with the hands (the motion check's "the body works with the hands"); a bow of
  0.25 turns the chest about 13°, enough for every carry here.
- The layout's hand steps (several small reaches per carry) exist so the blockout's straight-line keys and the eased
  hands stay clear of the book's edges; in the built scene the grips follow the live book, so one reach per carry is
  enough — the steps' places are the points above.
- Try anything you are unsure of with `kit_try` (the reach points and the bow amounts are already verified: plan-check
  says OK for every reach, and bow 0.35 moves the head to z ≈ 0.23).

## Goals and checks

- After every change: `check_goals` with card w1323560, goals `plans/qwen/qplans/056-kariru/goals.json`, loop 8.
- The three `touches` goals measure skin to the book's surface (≤ 0.015 u): the girl's while the book travels out
  (1.5–2.3), the boy's once he has it (2.7–3.3, before she lets go at 3.5), and the girl's at the end (6.4–7.9). If
  one FAILs, `measure` the hand and the book (`what: "gal2 right hand,book"`) and move the grip's `r` or the point,
  never the book's path.
- The two `clear` goals run over the whole loop: no fist inside the book, ever. The layout keeps every fist 0.05 u or
  more from the edges it carries along; if one FAILs, measure the hand and the book at the failing moment and pull the
  grip point out (a larger `r`), never shrink the book.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-borrow$"`. Then one full inspect run and look at it, above all
  `held.jpg` (the book and the three hands close up): `node scripts/inspect.mjs w1323560 --goals
  plans/qwen/qplans/056-kariru/goals.json --loop 8 --times 0.5,1.9,2.9,3.9,4.9,6.1 --out
  plans/qwen/renders/056-kariru`. Then the orbit render: `node scripts/orbit.mjs w1323560 --times 1.9,2.9,4.9 --out
  plans/qwen/renders/056-kariru.jpg`. Ask yourself: would a child see a book go from one hand to another and be kept?

## Commit

`借りる: a boy borrows a girl's red book, hugs it and bows (plan 056)`, then the report as the README says. Paste the
last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.