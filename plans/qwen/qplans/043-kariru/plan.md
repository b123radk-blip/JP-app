# Plan 043: 借りる "to borrow" (card w1323560), scene `q-borrow`

Card: w1323560
Model: qwen4
Reviewer: local
Inspect: --loop 8

The word 借りる (かりる), "to borrow", JLPT N5. **Blind plan**: everything below is written from `plans/qwen/CHEATSHEET.md`,
`plans/haiku/PLANNING.md`, plan 019's format, `docs/MODELS.md` and the numbers `plan-check` measures; no other card's plan,
goals or layout was read. Read `plans/qwen/CHEATSHEET.md` first and use your tools (`check_goals`, `measure`, `try_value`,
`motion`, `seat`). The layout is checked with the real people (`plans/qwen/qplans/043-kariru/layout.json`), so the numbers
below are known to work; a builder writes the code.

**The idea a child should get:** a boy wants the book the girl is holding. He asks with both open palms; she holds it out
to him; he takes it, keeps it a moment (he reads it) and then gives it back to her, bowing his thanks. The whole meaning of
borrowing is in that one loop: **the book leaves its owner, is his for a moment, and comes back to her.** The ask and the
give-back are what make it borrowing and not a hand-over: the book ends where it began, in her hand.

## Code

- `src/effects/vignettes/q-borrow.js`: the scene `q-borrow`, exported as `SCENES`. Start the file with a comment that
  describes the scene beat by beat with its seconds.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-borrow': VM(...)`): keep the models `['gal2', 'guy2']`, write the
  description in the plan's words, and set the cost so `node scripts/check-piece-costs.mjs vignette "^q-borrow$"` says
  `0 cost mismatches` (two people at 6 dc each plus the book: `pdc('gal2', 'guy2') + 1`).
- The card already points at this scene (`content/cards/w1323560.json`, `"vignette": { "type": "q-borrow" }`) and it is
  registered in `qwen-batch.js`, so nothing needs wiring up; note that `q-borrow.js` is **not** an empty stub, it already
  holds a scene for this card (see the report of this planning task), so you are replacing it. Examples to copy from: `src/effects/vignettes/q-pour.js` (`grip` and
  `hold`), `src/effects/vignettes/q-common.js` (`ADULT`, `lerp`).
- Skills: `animate-beats` (every beat below, and the loop closing), `hold-a-prop` (the palms on the book), `pose-a-person`
  (clips, reaching, the bow), `read-from-the-seat` (the seat goals), `fix-a-failing-goal` in every repair round. No verb
  template applies (nothing is swept, poured or pushed), so there is no `Verb:` line.

## The people and the book (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl (the owner) | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x 0.48, z −0.06, turned toward the boy: `group.rotation.y = 0.96` (55°) |
| the boy (the borrower) | `guy2` at `ADULT` height | feet at x 0.98, z 0.04, turned toward the girl: `group.rotation.y = -0.96` |
| the book | `book.name = 'book'`, one `solidProp` | its middle on the path below, tipped `rotation.x = 0.7` (40°) so the learner sees its cover |

- The book is 0.18 wide (x), 0.24 tall (y), 0.04 thick (z), built in one `solidProp` (one mesh, so it reads as one thing):
  two red boards #c03030 front and back, a white page block #f4f0e6 between them showing at the top and the fore-edge, a
  red spine at its left edge, and a thin gold bar #d8a838 across the front cover. It shows 18% as big as the kanji.
- Both people are 0.93u tall (measured: hips 0.28, chest 0.46, shoulders 0.55, top 0.93, one arm 0.28 so a hand reaches up
  to about 0.83). They stand 0.5 apart, which is more than their two widths (0.37 each): no body passes into the other.
- **Held, never inside a fist.** The book is held against a palm with `grip(side, bookMid, toward, r, k)`, `r = 0.09 * u` (half
  its width) and `toward` pointing from the hand into the book: her right palm against its **left** face (`toward` = the
  book's +x), his left palm against its **right** face (`toward` = its −x), his right palm against its left face. Get the
  book's own +x each frame from its position (`AX`), never from a world axis you wrote once.
- Reach is tight: measured with the real models, his right hand can only reach the book's left face while the book is at
  its CHEST point (its limit is x ≈ 0.72), which is why his right hand joins only there and drops before the book comes
  back out. Don't move the people further apart or the reaches fail.

### The book's path (its middle) and the palms that hold it

| Beat | The book's middle | Palms on it (the points the goals check) |
|---|---|---|
| REST (in her hand, the start and the end) | (0.52, 0.42, 0.14) | her right palm [0.38, 0.43, 0.14] |
| MID (held out, between them) | (0.72, 0.46, 0.10) | her right [0.58, 0.48, 0.10], his left [0.86, 0.47, 0.10] |
| CHEST (at his chest, while he reads) | (0.86, 0.44, 0.06) | his left [1.00, 0.45, 0.06], his right [0.72, 0.46, 0.08] |

A palm sits 0.14u out from the book's middle along the book's ±x (half its width plus the fist's half-thickness), about at
the book's middle height; the goals allow 0.06u. While the book moves, its palm moves with it (grip first, then place the
book from the hand, or move the hand and keep the grip): never a fist inside the book, and never the book sliding in the air
while the hand stays.

**`bookMid` is the book's middle *this frame*, never a fixed point of the table.** Every `grip` call below takes
`bookMid` — the book's current middle (the lerp of REST → MID → CHEST on the beats that move it) — so a palm aims at the
face of the book where it is now. `REST` / `MID` / `CHEST` name the three points of the path and belong to the path table
and the lerps, not to `grip`.

## Timing (loop 8 s; nothing moves while the strokes draw: `const v = A.u < 0 ? 0 : A.v`)

Both stand `Idle` (`who.pose('Idle', t)` first, every frame, before any gesture).

- 0.0–1.0 Idle. She holds the book at REST in her right palm, its cover tipped toward the learner.
- 1.0–1.8 **he asks**: both his hands come forward, palms up (`handTo` to [0.82, 0.44, 0.14] and [0.86, 0.44, 0.18], then
  `twist(side, UP, k)` so the palms face up) and his head tips a little (`turn('Head', 0.16 * ask)`). Amount
  `inOut(v, 1.0, 0.8, 2.6, 0.4)`, which brings **only his right hand** back to his side over 2.6–3.0.
- 1.9–2.7 **she holds it out**: the book moves REST → MID (`lerp` on a `timeline` beat `offer: [1.9, 0.8]`), her palm still
  on its left face.
- 2.6–3.1 **his left palm takes its right face**: his left hand stays forward and `lerp`s from the ask point
  [0.86, 0.44, 0.18] to the book's right face [0.86, 0.47, 0.10] over 2.6–3.0, `grip('L', bookMid, −AX, r, k)` with
  `k = between(v, 2.7, 3.1)`: it never drops to his side between the ask and the take. Both hold it.
- 3.1–3.9 they both hold it still in the middle (the moment a child reads as "she gives it to him").
- 3.9–4.3 **she lets go**: her grip amount `1 → 0` over 3.9–4.3; her hand then falls back to her side (Idle takes over).
- 4.3–4.9 **he draws it in to his chest**: MID → CHEST, with his chest turning a little into it
  (`turn('Torso', -0.12 * k)`: the effort rule wants the body in a long carry of a held thing).
- 4.5–4.9 his right palm joins its left face (`grip('R', bookMid, AX, r, k)`, `k = between(v, 4.5, 4.9)`), `bookMid` being
  the MID → CHEST lerp of the beat above, so when the grip is full his palm is at CHEST's left face [0.72, 0.46, 0.08] —
  the farthest his right arm reaches.
- 4.9–5.5 **he reads it**: the book holds still at CHEST while his head tips down to it
  (`inOut(v, 4.9, 0.3, 5.4, 0.3)`, `turn('Head', 0.3 * k)`).
- 5.5–6.1 **he brings it back out**: CHEST → MID, with his left hand; his right hand lets go (its grip 1 → 0 over 5.4–5.7)
  and drops to his side.
- 5.9–6.4 **her right palm comes back to its left face**: her grip amount `0 → 1` over 5.9–6.4. She has it.
- 6.4–6.8 **he lets go**: both his grips 1 → 0, his left hand drops to his side.
- 6.9–7.5 **she draws it back to her own hand**: MID → REST.
- 6.9–7.7 **he bows his thanks**: `bow(0.5 * inOut(v, 6.9, 0.4, 7.4, 0.3))`, hands at his sides, straight again by 7.7.
- 7.7–8.0 both `Idle`, the book at REST in her hand: the loop ends where it started.

Grip amounts to write down (each 0 outside its window, so nothing snaps at the wrap): hers `1` from 0, `1 → 0` over
3.9–4.3, `0 → 1` over 5.9–6.4, `1` to the end; his left `0 → 1` over 2.7–3.1, `1` until 6.4, `1 → 0` over 6.4–6.8; his
right `0 → 1` over 4.5–4.9, `1` until 5.4, `1 → 0` over 5.4–5.7.

## Goals and checks

- `plans/qwen/qplans/043-kariru/goals.json` holds every requirement as a number: the ten palm-on-book points, one
  `touches` goal (her skin against the book's surface within 0.015, not near), the book's `big` (12), `visible` (70) and
  `faces` (20), the three people and the kanji `visible` (85 / 85 / 95), the two `clear` goals, and seven motion goals (what
  the book does when, and the bow). `check_goals` with card w1323560, that goals file and loop 8 after every change.
- `node scripts/plan-check.mjs w1323560 plans/qwen/qplans/043-kariru/layout.json --goals plans/qwen/qplans/043-kariru/goals.json
  --times 1,2.4,3.6,5.1,6.3,7.6` passes **18 of 26** with no measured fault: those are all the goals the blockout can check.
  The other 8 are `motion.mjs`'s and `seat.mjs`'s (the 7 motion goals follow from the book's keys and the bow above; the
  `touches` goal is what `grip` is for) and can only be checked once the scene is built.
- Then the usual order: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-borrow$"`, `node scripts/motion.mjs w1323560 --loop 8 --goals ...` (Snaps
  `none`, and the beat timeline against the list above), one full inspect run with `--loop 8 --times 0.5,1.5,3.6,5.1,6.3,7.3`
  and the orbit render.
- The two people are turned 55° away from the learner, so their faces are seen in three-quarter view: do not add a `sees`
  goal for either one's eyes (it cannot pass at that angle). Their bodies, the book and the kanji must all stay in the
  learner's picture.

## Commit

`借りる: a boy asks for the girl's book, reads it and gives it back (plan 043)`, then the report as the README says.