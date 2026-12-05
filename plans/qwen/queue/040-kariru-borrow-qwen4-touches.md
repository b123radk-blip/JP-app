# Plan 038: 借りる "to borrow" (card w1323560), new scene `q-borrow`

> **Blind rerun (040-kariru-borrow-qwen4-touches):** the same plan as 038-kariru-borrow, to measure the builder kit (tag "touches"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1323560
Model: qwen4
Reviewer: local
Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat
Inspect: --loop 8

A card nobody has built before, and a **hand-over** test: a book passes from a girl's hand to a boy's hand, both
holding it for a moment, never through either hand. This plan is in words, with **goals** in
`plans/qwen/goals/040-kariru-borrow-qwen4-touches.json` (position, motion and seat goals). Read `plans/qwen/CHEATSHEET.md` first and
use your tools. The layout is checked with the real two people (`plans/qwen/layouts/038-kariru-borrow.json`; there the
hands only reach for points, so its hand faults mean nothing; yours must have none).

**The idea a child should get:** a boy asks with open hands; a girl holds out her red book; he takes it, hugs it and
bows a thank-you. He borrowed it.


**Grip goals in this run are `touches`** (new): the gap from the hand's skin to the prop's surface, at most 0.015u, at every
moment of the window. Check them with the `seat` tool (`touches: "book:gal2 right hand"`): when one is off it says how far and which way
the prop would have to move to meet the hand. Hold the prop there (`grip` + `hold` with the right radius), not just near.

## Code

- `src/effects/vignettes/q-borrow.js` is a stub: replace it with the scene `q-borrow`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-borrow': VM(...)`). Keep the description and models; set the cost
  so the cost check passes.
- Examples: `src/effects/vignettes/q-glasses.js` (`grip` and `hold` of a prop, both hands), `q-gestures.js` for `bow`.

## The two people and the book (lengths in u: x from the kanji's right edge, y up, z toward the learner)

- **The girl:** `actor('gal2', ADULT * u)`, feet at x 0.45, z 0, turned toward the boy (`rotation.y = 1.05`).
- **The boy:** `actor('guy2', ADULT * u)`, feet at x 1.08, z 0.02, turned toward the girl (`rotation.y = −1.05`).
  Their arms are 0.28u. Both `Idle`.
- **The book** (`book`, one group): a red #c03030 cover block 0.17 wide × 0.22 tall × 0.04 thick named `cover`, with
  white #f4f0e6 page edges (a slightly smaller block inside, showing on three sides) and a gold title stripe on the
  front. Held upright, its front cover turned toward the learner (at least 20°: the `faces` goal on `cover`).
- Held **by its side edges**: a hand's palm against the book's left or right edge (`grip(side, edge point, toward the
  book's middle, 0.02u)`), never with the fist inside the book. Two hands on one book: hers on its left edge, his on
  its right edge.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: `Idle`. She holds the book in her **right** hand at her side-front, about (0.60, 0.42, 0.17).
- 1.0 to 2.0: he **asks**: both his hands come forward, palms up (`handTo` both to about (0.92, 0.40, 0.15) and
  (0.95, 0.40, 0.08)), his head tilts a little.
- 2.0 to 2.8: she **holds it out**: the book moves to the middle between them, about (0.76, 0.48, 0.12), cover to the
  learner, her right hand on its left edge.
- 2.8 to 3.4: he **takes it**: his left hand comes to its right edge (both hold it 3.0 to 3.4).
- 3.4 to 4.3: she lets go (her hand back to her side); he brings the book to his chest, both his hands on it, about
  (0.98, 0.42, 0.12).
- 4.6 to 5.2: he **bows** a thank-you (`bow`, about 20°, holding the book), then straightens by 5.6. A small heart
  (`burst` or a heart shape, pink) pops over his head at 5.0.
- 5.6 to 7.0: they stand, she smiling and he holding the book.
- 7.0 to 7.5: the book in his hands fades out (opacity 1 → 0); 7.5 to 8.0 it fades back in in her right hand, his hands
  back down: so the loop ends where it started, with no book flying back (the `moves` goal checks that).

## Goals and checks

- After every change: `check_goals` with card w1323560, goals `plans/qwen/goals/040-kariru-borrow-qwen4-touches.json`, loop 8.
- The hand-over goals measure each hand against the book. If one FAILs, `measure` both hands and the book at the
  failing moment (`what: "gal2 right hand,guy2 left hand,book"`) and move the book or the grip point, not the goal.
- When every goal passes: `node --check`, `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-borrow$"`, then
  `review_numbers`. Ask: would a child see a boy borrowing a book?

## Commit

`借りる: a boy borrows a girl's book (plan 038)`, then the report as the README says.
