# Plan 036: 池 "pond" (card w1421700), new scene `q-pond`

Card: w1421700
Model: qwen4
Reviewer: local
Skills: animate-beats, read-from-the-seat
Inspect: --loop 8

A card nobody has built before. A pond tilted toward the learner, an orange fish that swims round in it and leaps out,
and a duck that bobs on the water. This plan is in words, with **goals** in `plans/qwen/goals/036-ike-pond.json`
(position, motion and seat goals). Read `plans/qwen/CHEATSHEET.md` first and use your tools (`check_goals`, `motion`,
`seat`, `measure`, `try_value`). The layout is checked (`plans/qwen/layouts/036-ike-pond.json`; there the duck is a box).

**The idea a child should get:** a little round pond with water lilies. A fish swims round and round in it, jumps out
with a splash, and rings of ripples spread over the water while a duck bobs on them. That's a pond.

## Code

- `src/effects/vignettes/q-pond.js` is a stub: replace it with the scene `q-pond`, exported as `SCENES`. Start the file
  with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-pond': VM(...)`). Keep the description and models; set the cost so
  the cost check passes.
- Examples: `createModel` and `pose('Swim', t)` in any scene with fish (`grep -l fishOrange src/effects/vignettes`), the
  Everything Library duck (`createModel('duck', { height })`, static), `many()` in `src/effects/pieces/kit-things.js`.

## The pond, the fish and the duck (lengths in u: x from the kanji's right edge, y up, z toward the learner)

- **The pond** (`pond`): a flat disc of water, radius 0.45u, 0.03u thick, blue #3a7bd5, its middle at (0.75, 0.30, 0.10),
  its top **tilted 35° toward the learner** (rotation about x), so the learner sees the water, not its edge. The water
  surface at a point (x, z) is at y = 0.30 − (z − 0.10) · tan 35°. Round it: a ring of 10 grey stones (`stones`, one
  `many()` or one solidProp, #8a8a8a, each about 0.06u) on its rim, following the same tilt. Two lily pads (`lilies`,
  green #3c9a40 discs of radius 0.06u, one with a small pink flower) lying on the water at about (0.55, z 0.35) and
  (0.95, z 0.30), tilted with the pond.
- **The fish** (`createModel('fishOrange', { height: 0.12 * u })`, named `fishorange`), `pose('Swim', t)` every frame. It
  swims a circle of radius 0.2u round the pond's middle (x and z), one lap every 4 s, nose pointing along the way it
  swims (it turns as it goes round: that is a `turns` goal). Its back is just above the water: its middle 0.02u above
  the surface at its (x, z), tilted with the pond.
- **The duck** (`createModel('duck', { height: 0.16 * u })`, named `duck`), on the water at (1.05, z −0.20) (out of the
  fish's way), facing the learner a little turned toward the kanji. It bobs: up and down 0.015u, rocking ±6°, slowly.

## Timing (loop 8 s; nothing moves while the strokes draw)

- The fish's lap angle is θ = 2π·v/4 (two laps in the loop: it ends where it started).
- 4.0 to 4.8: on top of its lap, the fish **leaps**: it rises 0.35u above the water and falls back in an arc
  (sin over 0.8 s), its nose tipping up as it rises and down as it falls.
- 4.8: it splashes in: a ring of 12 small white drops (`splash`, `many()`) bursts out and up from where it lands and
  falls back over 0.4 s (each a pure function of t), then gone.
- 4.8 to 6.4: two **ripple** rings (`ripple`, thin white #e8f4ff torus rings lying on the water, tilted with the pond)
  spread from the landing spot: radius 0.03 → 0.3u while fading out, the second starting 0.3 s after the first.
- The duck bobs all loop and rocks a little more as the ripples pass it (5.4 to 6.2).
- Everything at 8 s is as at 0 s (no snaps: the `motion` tool tells you).

## Goals and checks

- After every change: `check_goals` with card w1421700, goals `plans/qwen/goals/036-ike-pond.json`, loop 8. It runs the
  position goals, the motion goals (`turns`, `moves`, `still`), the seat goals (`sees`) and the code check.
- The fish passing a little into the water disc is expected (it swims in it); a fish wholly under the disc is not: the
  `sees` goal for the fish needs it at least half seen from the seat.
- When every goal passes: `node --check` on the files you changed, `npm test`, `node scripts/check-piece-costs.mjs
  vignette "^q-pond$"`, then `review_numbers` for the whole picture as numbers. Ask: would a child see a pond, a fish
  jumping, ripples?

## Commit

`池: a fish leaps in a little pond (plan 036)`, then the report as the README says.
