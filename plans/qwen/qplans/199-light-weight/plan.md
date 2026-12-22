# Plan 199: 軽い "light; feeling light" (card w1252560), new scene `q-light-weight`

Card: w1252560
Model: basalt
Reviewer: local
Inspect: --loop 7

A new card. The word 軽い (かるい) means **light** (not heavy) and, by feeling, **light-hearted**. A child who has never
seen the word must get "light" from the scene alone, at a glance, from the learner's seat. The scene plays to the right
of the word; the word stays in view. This plan is in words, with **goals** in
`plans/qwen/qplans/199-light-weight/goals.json`, the **blockout** in `.../layout.json` and the **object** (the little
light box the meaning rests on) in `.../objects.json`. Read `plans/qwen/CHEATSHEET.md` first and use your tools
(`check_goals`, `measure`, `try_value`, `nudge`). You write the code; the plan gives the numbers.

## Ideas

1. A girl lifts a little empty box with one hand, arm straight, and raises it easily, looking at it in delighted
   surprise — it weighs almost nothing. Scores: instant 2, story 3, life 3, new 3, sense 3 = 14
2. [no person] A little empty box tipped over a table edge lands with a soft thud and barely bounces — it is so light it
   hardly lands hard. Scores: instant 1, story 2, life 1, new 2, sense 2 = 8
3. A light red balloon floats up past the girl while she reaches after it, smiling. Scores: instant 3, story 3, life 3,
   new 2, sense 2 = 13

**Pick: idea 1**

A balloon only "floats"; a child reads **weight-light** when someone lifts a thing with obvious ease and is surprised it
is so little. Idea 1 shows that: a whole box held out at a straight arm and lifted with no effort, a look of "wow, this
is nothing". It ends on the meaning (the light thing, lifted with no strain). (A balloon rising on its own was tested and
read as *float*, not *light*, so it is not the pick.)

Payoff: 2.4: the girl lifts the box up to a straight arm and looks at it, eyebrows up in surprise — the lightness lands.
Child test: what is on screen is the meaning — she lifts a whole box with one straight arm and is surprised it weighs
nothing.

**Verb:** none of the verb templates (sweep, hand-over, wear-face, wear-head, unlock-open, leap, eat-drink) fits lifting
a thing with ease, so no `Verb:` line and no template goals to copy.

## Code

- `src/effects/vignettes/q-light-weight.js` is a stub: replace it with the scene `q-light-weight`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-light-weight': VM(...)`). Keep the description and models
  (`['gal2', 'lightbox']`); set the cost so the cost check passes.
- Examples: `src/effects/vignettes/q-pour.js` (`grip`, `hold`, `alive`), the blockout in
  `plans/qwen/qplans/199-light-weight/layout.json` for the exact numbers. Skills: `hold-a-prop`, `pose-a-person`.

## The people and the box (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`) | feet at x 0.48, z 0.1, facing the learner |
| the box | `lightbox` (the object in `objects.json`; `group.name = 'lightbox'`), light brown cardboard, open and empty | held out at arm's length in her right hand (the learner's left) |

- **The box is the object task's work, never drawn here:** `OBJECTS['lightbox'](u * 1.3)` in a `THREE.Group` named
  `lightbox`; the group moves and turns as the layout's keys say. Its origin is at the box's bottom (it rests on her palm
  / against her fingers). Shown 1.3× its real size (a picture-book reason in `objects.json`).
- **She holds it, never inside it:** `a.grip('R', boxMiddle, toward, r, k)` with the palm/fingers against one thin side
  wall of the box (a side wall, not the fat of it), `r` a hair over half the wall, then `a.hold(box, 'R', group, r)`.
  Pass the box's live middle to `grip` every frame while it moves; keep the fist against the wall, never in the open top.
- The girl's arm is 0.28u (a hand reaches up to about 0.82). Holding the box out to her left at x 0.24 is at the edge of
  that reach (a straight arm, stopping a hair short) — that is meant; do not move the people further.

## Timing (loop 7 s; nothing moves while the strokes draw)

- 0 to 0.8: girl `Idle`, the little box held out at arm's length in her **right hand** (the learner's left), its origin at
  (0.24, 0.46, 0.12), a straight relaxed arm. She **looks at the box** (a `look` toward `lightbox` from 0.4 s).
- 0.8 to 2.4: **she lifts it.** With a straight, easy arm she raises the box from (0.24, 0.46, 0.12) up to
  (0.26, 0.74, 0.12) — up beside her head — and her head tilts toward it, eyebrows up: it weighs nothing. A small lean
  from the waist (`bow` up to 0.14 over 1.0 to 3.4 s) comes with the lift so her chest works with the hand.
- 2.4 to 3.5: **the payoff.** She holds it up at the straight arm, still looking at it, a happy beat — "wow, it is light!"
  (a small nod / a `Victory`-flavoured lift of the free hand is welcome). She still looks at the box.
- 3.5 to 4.8: her arm eases back down, the box back toward (0.24, 0.48, 0.12).
- 4.8 to 7.0: girl `Idle`, the box back at its start, so the loop ends where it started.

Every moved thing (the box, the girl's hand, her head) is back at its t = 0 place and pose by 7.0 s. She stays `alive`
every frame (`a.alive(v, { loop, look, lookK })` right after `pose()`); nobody stands frozen.

## Goals and checks

- After every change: `check_goals` with card w1252560, goals
  `plans/qwen/qplans/199-light-weight/goals.json`, loop 7.
- The box is the thing the meaning rests on: it shows big and in view, and she lifts it up with no effort while she looks
  at it in surprise (cause: the lift; result: the look). Nothing passes through the girl; her hand stays on the box's
  side, never inside it.
- When every goal passes, run the checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`, then one full inspect run and look at it, above all
  whether a child sees a girl lift a whole box with one straight arm and look surprised it is so light.

## Skills

`hold-a-prop` (holding the box by its side, never inside it), `pose-a-person` (the straight-arm lift, the look, the
lean), `animate-beats` (the lift and the loop closing). `read-from-the-seat` if a `big` / `visible` goal fails.

## Commit

`軽い: a girl lifts a light box with one arm, surprised it weighs nothing (plan 199)`, then the report as the README says.