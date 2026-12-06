# Plan 051: 借りる "to borrow" (card w1323560), scene `q-borrow`

Card: w1323560
Model: qwen4
Reviewer: local
Inspect: --loop 8

Verb: hand-over

Skills: `scripts/pi/skills/act-it-out`, `hold-a-prop`, `pose-a-person`, `read-from-the-seat`, `animate-beats`.

The word is a verb, so the scene must act it out: **a small boy asks an older girl for a book, she hands it to him, he
takes it and hugs it to his chest (it is his now — borrowed), and at the end it is back in her hand (what you borrow,
you give back).** A child who has never seen 借りる sees asking (a bow + a reaching hand), receiving (two hands on one
book for a moment), keeping (the hug) and giving back (the book vanishing from his arms and reappearing in the girl's
hand) — the whole loan in one glance. The kanji itself stays clear at the left; the scene plays to its right.

## Code

- `src/effects/vignettes/q-borrow.js` is the stub file: replace it with the scene, exported as `SCENES`
  (`{ type: 'q-borrow', options } -> { group, step(t) }`, the shape every `src/effects/vignettes/q-*.js` uses). Start
  the file with a comment describing the scene beat by beat.
- Its catalog line is already in `src/effects/vcat-qw.js` (`'q-borrow': VM(pdc('gal2', 'guy2') + 2, ...)` with models
  `['gal2', 'guy2']`). Keep the description and models; set the cost so `node scripts/check-piece-costs.mjs vignette
  "^q-borrow$"` passes.
- Timing comes from `acts(ctx, t, loop)` (`vignettes/timeline.js`): `v` = seconds into the 8 s loop, everything a pure
  function of `v`. The recipe's motion stays `none` (the kanji does not move).
- Imports line (name every helper with its file): `actor`, `inOut` from `vignettes/model-kit.js`; `ADULT`, `KID` from
  `vignettes/q-common.js`; `solidProp` from `pieces/kit-rig.js`; `lerp`, `clamp01` from `pieces/util.js`; `bump`,
  `timeline` from `vignettes/timeline.js`.

## The people and the book (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` (0.93u tall, arm 0.28u): `actor('gal2', ADULT * u)` | feet at (0.36, 0, −0.04), facing the learner (turn 0) |
| the boy | `guy2` at `KID` (0.57u tall, arm 0.17u): `actor('guy2', KID * u)` | feet at (0.75, 0, 0.10), facing the learner |
| the book | `book` (`book.name = 'book'`), one `solidProp`: red cover box `0.18 × 0.24 × 0.04` #c8323c with an ivory page block `0.16 × 0.22 × 0.05` #f2e8d5 inside it (the pages peek out 0.005 each side of the cover) | held by the girl's left hand at first; positions in the beat table |

Measured model facts the numbers below come from (plan-check, real models): girl hips 0.28 / chest 0.46 / shoulders
0.55 / top 0.93; boy hips 0.17 / chest 0.28 / shoulders 0.34 / head bone 0.39 / top 0.57. The boy's arm is 0.17u: every
reach below is ≤ 0.17u from his shoulder — do not move the people.

How each thing is held (skill `hold-a-prop`; the thing rests **against the palm, never inside the fist**):

- **The girl holds the book by its left edge** with her left hand: every frame while she holds it,
  `gal.grip('L', bookL, new THREE.Vector3(1, 0, 0), 0.012, k)` where `bookL` is the book's **live** left-edge point
  (`book` position minus `(0.09 + 0.012, 0, 0)`) and `toward` points from her hand to the book; then
  `gal.hold(book, 'L', group, 0.012)`. `k` is 1 while she holds it (0–3.0 and 7.6–8), easing to 0 as she lets go
  (3.0–3.4) and back as she takes it again (7.45–7.6).
- **The boy takes it from under**: his right palm goes **under** the book's right part, palm up:
  `boy.grip('R', bookB, new THREE.Vector3(0, 1, 0), 0.012, k)` (`bookB` = live bottom point under the right part:
  `book` position + `(0.04, −0.12 − 0.012, 0)`) while he carries it (2.0–3.9), then his hands move to the hug.
- **The hug**: both hands rest on the book's two side faces, palms against them, never inside:
  `boy.grip('R', bookL2, (1, 0, 0), 0.012, k)` and `boy.grip('L', bookR2, (-1, 0, 0), 0.012, k)` with `bookL2` /
  `bookR2` the live left / right face points (`±(0.09 + 0.012, 0, 0)` from the book's middle), `k` 1 from 4.0 to 6.9.
- The boy's two bows: `boy.bow(k)` with `k = 0.2 * inOut(v, boy, 0.8, 2.2)` (asking) and
  `k = 0.35 * inOut(v, boy, 4.4, 5.8)` (thank-you while hugging); `inOut` eases in and out over 0.4 s inside the window.
- The book's return: scale 1 → 0 during 6.85–7.1 (it shrinks into the boy's arms), 0 while 7.1–7.45, 0 → 1 during
  7.45–7.7 (it grows back into the girl's hand at C0). No `flies` — it never travels through the air.

## Beats (loop 8 s; book positions are its middle, in u; nothing moves while the strokes draw)

| t | what happens | book middle |
|---|---|---|
| 0–0.8 | both Idle; the girl holds the book at her chest, her left palm on its left edge (grip point (0.368, 0.48, 0.08)) | C0 (0.49, 0.48, 0.08) |
| 0.8–2.2 | **the asking**: the boy bows (k 0.2) and his right hand reaches out and up toward the book, to (0.66, 0.38, 0.20), arriving 1.2 | C0 |
| 1.6–2.0 | **the offering**: the girl moves the book out toward the boy (her left hand follows, grip point to (0.458, 0.46, 0.11)) | C0 → C1 (0.58, 0.46, 0.11) |
| 2.0–2.4 | **the taking**: the boy's right hand eases under the book's right part, palm up to (0.62, 0.30, 0.11), arriving 2.4 | C1, still |
| 2.4–3.0 | **both hold it** (0.6 s of two hands on one book — the hand-over); it waits still | C1 |
| 3.0–3.4 | the girl lets go: her left hand eases back to her side (grip k → 0) | C1 |
| 3.6–4.2 | **he draws it to his chest**: the book goes C1 → (0.68, 0.42, 0.24) at 3.9 (in front of, and above, his right shoulder, clear of his head) → C2 (0.72, 0.34, 0.22) at 4.2; his left hand comes to its right face (0.845, 0.34, 0.22), his right hand to its left face (0.60, 0.34, 0.20) | C1 → C2 |
| 4.4–5.8 | **the thank-you**: the boy bows (k 0.35) while hugging the book to his chest | C2 |
| 4.2–6.9 | he holds the hug, both palms on the book's sides, the book against his chest (0.02u in front of it) | C2 |
| 6.85–7.45 | **the giving back**: the book shrinks to nothing in his arms (6.85–7.1), is gone, and the boy's hands ease back to his sides (7.0–7.4) | C2 → C0 while hidden |
| 7.2–8.0 | the girl's left hand reaches for the spot (0.368, 0.48, 0.08), arriving 7.6; the book grows back into it at C0 (7.45–7.7) | C0 |
| 8.0 | = 0: the girl holds the book at C0, the boy Idle — the loop closes on itself | C0 |

Rest is only 0–0.8 and 7.4–8.0; the hug hold (5.8–6.9) is the quiet beat of the story. Every moved thing (book, both
hands, both bows) is back at its t = 0 place and pose by 8.0.

## Goals and checks

- Goals: `plans/qwen/qplans/051-kariru/goals.json` — all seven `hand-over` template goals (the girl's palm on the book
  while it travels out; the boy's palm on it before she lets go, both holding ≥ 0.3 s; it waits still while it changes
  hands; it goes right ≥ 0.15u; no fist inside the book for either of them; the book shows ≥ 8%), plus what makes it
  read and look natural: the book visible ≥ 70% and big while it plays, back in the girl's hand at the end; the girl
  visible ≥ 85%, the boy ≥ 80% while he asks and ≥ 50% while he hugs it (the book covers part of him — intended); the
  kanji visible ≥ 95%; the two hug touches (right hand and both hands) and the book ending against the boy's chest
  (`offset` from `guy2 chest`, x ±0.06, y −0.12..0.10, z −0.02..0.18).
- Layout: `plans/qwen/qplans/051-kariru/layout.json` (blockout, loop 8). Checked with
  `node scripts/plan-check.mjs w1323560 plans/qwen/qplans/051-kariru/layout.json --goals
  plans/qwen/qplans/051-kariru/goals.json`: **20 of 20 PASS, no snaps, no TOO FAR reach**, and the only fault in the
  list is `guy2 52% visible (48% behind the book)` during the hug (t 3.75–6.75) — intended: hugging covers part of him,
  and the visible goal holds him at ≥ 50% through it.
- After building: `check_goals` (card w1323560, loop 8), `motion` (no snaps, the seam closes), `seat` (the boy's face
  and the book read), then one full `inspect` run with `--goals` and look at `held.jpg` (the book against both palms:
  it must rest on the skin, never inside the fist — the user checks this). Then
  `node scripts/check-piece-costs.mjs vignette "^q-borrow$"` and `npm test`.

## Commit

`Qwen plans 借りる (task 051)`, then the report in `plans/qwen/done/051-plan-kariru.md` with the last Goals line.