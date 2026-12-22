> **Build from Qwen's own plan** (planning task 199-plan-light-weight.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `lightbox` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['lightbox'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/199b-light-weight-build.layout.json
Wait: 199b-light-weight-build-obj-lightbox.md
Blind: plans/(?:qwen|haiku)/qplans/(?!199), plans/qwen/(?:queue|done|goals|layouts|renders)/(?!199|019-boushi|examples|<), plans/qwen/objects/(?!199), plans/qwen/(?:loop|logs|results|calibration|audits|answers|tests|old|fixtures), plans/haiku/(?!PLANNING|qplans), pi-sessions, docs/(?:QWEN|BATCH-LOG|REVAMP), vignettes/q-(?!light-weight\b|common|pour|gesture|try-hats|hat-wind|animals|\*), git (?:log|show(?! --stat)|blame|reflog)
Reviewer: local
Model: basalt-mix
Card: w1252560
# Plan 199: 軽い "light; feeling light" (card w1252560), new scene `q-light-weight`

Inspect: --loop 7

A new card. The word 軽い (かるい) means **light** (not heavy) and, by feeling, **light-hearted, light on one's feet**.
A child who has never seen the word must get it from the scene alone, at a glance, from the learner's seat. The scene
plays to the right of the word; the word stays in view. This plan is in words, with **goals** in
`plans/qwen/qplans/199-light-weight/goals.json`, the **blockout** in `.../layout.json` and the **object** (the little
empty box) in `.../objects.json`. Read `plans/qwen/CHEATSHEET.md` first and use your tools (`check_goals`, `measure`,
`try_value`, `nudge`). You write the code; the plan gives the numbers.

## Round 2 (the repair: what the fresh judge saw, and what changed)

Round 1 was LOST: a fresh judge read the box travelling **from her waist up to her face and over her head** as
*taking a photo / hold up / lifting*. The first repair kept the box low but made her **hop off the ground**, and a fresh
judge still read *hop / jump*. This round removes both readings and puts the meaning on the box itself:

- **She never leaves the ground and the box never rises near her face.** Her feet stay on the floor: she bounces on her
  toes, her whole body moving up and down by 0.02u (a dip of −0.02, a rise of +0.02 — a bounce, not a jump). The box
  stays low, at her side, its bottom between y 0.17 and 0.20 while her chest is at 0.45 and her head at 0.63; it only
  ever leaves her hand by 0.18u **straight up at her hip**, never up toward her face, never overhead.
- **The meaning is the box, not the girl:** at every bounce the little box **pops out of her hand** 0.18u above where it
  rested and falls back into it. There is nothing to carry: the box jumps out of her hand on its own because it weighs
  nothing. Four bounces, so it reads as the whole loop, and the last thing seen each time is the box up in the air.
- Nothing anywhere in this scene travels a long way: no steady vertical lift (that reads "lift / carry"), no body in the
  air (that reads "jump"), no hand near the face (that reads "hold up / take a photo"). The builder must keep all three.
- Honest note on the judge: on this blockout a fresh model said **"light" first once** and *carrying / holding / lifting*
  the other times it saw the same four frames (see the report). The staging is as far as the readings can be pushed
  without a body in the air or a hand near the face; the builder's job is to make the **pop** unmistakable in motion.

## Ideas

1. A girl carries a little empty box in one hand and bounces lightly on her toes; at every bounce the box pops out of
   her hand and falls back into it — there is nothing to carry, and she is light on her feet. Scores: instant 3, story 3,
   life 3, new 2, sense 3 = 14
2. [no person] A little empty box tipped off the edge of a table lands, hardly thuds and bounces once, softly — it is
   so light it barely lands. Scores: instant 1, story 2, life 1, new 2, sense 2 = 8
3. A balloon drifts up past a girl while she reaches after it, smiling — it weighs nothing. Scores: instant 3, story 3,
   life 3, new 2, sense 2 = 13

**Pick: idea 1**

A balloon only "floats" (a judge read it that way, not *light*), and a box that lands softly is too quiet to see at a
glance. Idea 1 shows the word's two halves at once — the thing weighs nothing, and the girl carrying it is light on her
feet — and it ends on that (the bounces go on for most of the loop).

Payoff: 4.2: she is up on her toes and the little box has popped out of her hand 0.18u above where it rested, straight
up at her hip — it weighs nothing. (The same pop happens at 0.6, 2.4 and 6.0: it is not a one-off, and the last one at
6.0 is the last thing seen before the loop closes.)

Child test, one sentence: what is on screen *is* the meaning — she bounces about lightly on her toes with a little empty
box in one hand, and every time she does, the box jumps out of her hand as if it weighed nothing.

**Verb:** none of the verb templates (sweep, hand-over, wear-face, wear-head, unlock-open, leap, eat-drink) fits
carrying a thing while bouncing on the spot, so no `Verb:` line and no template goals to copy.

## Code

- `src/effects/vignettes/q-light-weight.js` is a stub: replace it with the scene `q-light-weight`, exported as `SCENES`.
  Start the file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-light-weight': VM(...)`). Keep the description and models
  (`['gal2', 'lightbox']`); set the cost so the cost check passes.
- Examples: `src/effects/vignettes/q-pour.js` (`grip`, `hold`, `alive`), `src/effects/vignettes/q-animals.js` (a bounce
  as `bump(v, at, dur)` summed several times), and the blockout in `plans/qwen/qplans/199-light-weight/layout.json` for
  the exact numbers. Skills: `hold-a-prop`, `pose-a-person`, `animate-beats`.

## The people and the box (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`) | feet at x 0.52, z 0.05, facing the learner, always on the floor |
| the box | `lightbox` (the object in `objects.json`; `group.name = 'lightbox'`), light brown cardboard, open and empty | at her side, its bottom at y 0.20 at rest, x 0.32, z 0.08 |

- **The box is the object task's work, never drawn here:** `OBJECTS['lightbox'](u * 1.5)` in a `THREE.Group` named
  `lightbox`; the group moves as the layout's keys say (a key's y is the box's **bottom**). Its origin is at the box's
  bottom. Shown 1.5× its real size (a picture-book reason in `objects.json`) so a child sees the whole open, empty box.
- **She holds it by its side, never inside it:** `a.grip('R', boxMid, toward, r, k)` with the palm against one thin side
  wall of the box (a side wall, not the fat of it and never the open top), `r` a hair over half the wall's thickness,
  then `a.hold(box, 'R', group, r)`. Pass the box's **live** middle to `grip` every frame — the box moves.
- **The bounce is the girl's whole body on the floor, never a jump:** four beats at 0.2, 2.0, 3.8 and 5.6 s,
  `const bounce = bump(v, 0.2, 0.95) + bump(v, 2, 0.95) + bump(v, 3.8, 0.95) + bump(v, 5.6, 0.95);`
  (0..1..0, from `timeline.js`). Drive her y from those beats with the layout's shape — **−0.02u at the dip (0.15 s into
  the beat), +0.02u at the rise (0.4 s in), 0 again by the end of the beat** — so her **feet never leave the floor by more
  than 0.02u** (a jump is 0.04u or more; the goal `her whole body rides up on the bounce` asks only 0.02u). The layout's
  keys are the numbers; do not invent a bigger hop.
- **The pop is the box's own, on top of her hand:** the box's bottom is 0.19 at rest, 0.17 at the dip and **0.38 at the
  rise** (0.18u above where it rested), back to 0.19 by the end of the beat, a little outward (x 0.32 → 0.33) while it is
  up. Easing: it leaves her hand on the rise (`between(v, b + 0.15, b + 0.4)`) and falls back into it on the way down
  (`between(v, b + 0.4, b + 0.95)`), four times. `box.group.userData.flies = true` (it is in the air on purpose; inspect
  must not call it FLOATS ABOVE) — and it stays **0.2u clear of her body**, only above her hand at her hip.
- **Her arm stays where it is during a pop:** the grip eases to 0 while the box is out of her hand (the reach target is
  the box's live middle only while it rests, `k = 1 - pop`), so the arm does not stretch up after it. Her arm is 0.28u
  and the box rests at her side 0.32u from her shoulder — inside the reach. Do not move the people further out: the box
  must stay clear of her body on screen and never near her face.
- She stays `alive` every frame (`a.alive(v, { loop, look, lookK })` right after `pose('Idle', t)`); nobody stands frozen.

## Timing (loop 7 s; nothing moves while the strokes draw)

The four bounces all have one shape, 0.95 s long, starting at **0.2, 2.0, 3.8 and 5.6 s**; in each, `b` is the start:
0 at `b` (rest), her body −0.02 and the box's bottom 0.18 at `b + 0.15` (the dip), her body +0.02 and the box's bottom
**0.38** at `b + 0.4` (the rise: the payoff, the box out of her hand), the box falling back and her body down to 0 at
`b + 0.95` (rest again). The box rests at 0.19 between bounces (0.17 at each dip).

- 0 to 0.2: girl `Idle` and `alive`; the box held out in her **right hand** (the learner's left) at her side, its bottom
  at (0.32, 0.20, 0.08), a relaxed straight arm. She **looks at the box** (a `look` toward `lightbox` from 0.4 s and on
  until 6.6 s: she is looking at the thing she is carrying, not at the learner).
- 0.2 to 1.15: **bounce 1** (dip 0.35, **pop 0.6** — the meaning is on screen 0.6 s into the loop: the box out of her
  hand at (0.33, 0.38, 0.08), 0.18u above where it rested, straight up at her hip; back in her hand by 1.15).
- 2.0 to 2.95: **bounce 2** (dip 2.15, **pop 2.4**, back 2.95).
- 2.95 to 3.8: still; a small turn of her head to the box, "nothing at all!"
  (`a.turn('Head', -0.25 * inOut(v, 3, 0.2, 3.5, 0.2))`). Do not use `a.nod` with `t = v`.
- 3.8 to 4.75: **bounce 3** (dip 3.95, **pop 4.2** — the payoff moment, back 4.75).
- 5.6 to 6.55: **bounce 4** (dip 5.75, **pop 6.0** — the last thing seen before the loop closes, back 6.55).
- 6.55 to 7.0: girl `Idle`, the box back at (0.32, 0.20, 0.08) in her hand, so the loop ends where it started.

Every moved thing (the box, the girl's body and head) is back at its t = 0 place and pose by 7.0 s.

## Goals and checks

- After every change: `check_goals` with card w1252560, goals
  `plans/qwen/qplans/199-light-weight/goals.json`, loop 7, and `node scripts/guess.mjs w1252560 --model basalt
  --layout plans/qwen/qplans/199-light-weight/layout.json` (the judge reads the picture, not the words: it must not
  read the scene as lifting, taking a photo or jumping).
- The box is the thing the meaning rests on: it shows big and in view and her hand stays on its side, never inside it.
  Nothing passes through the girl. The cause (her bounce) and its result (the box popping out of her hand) each have
  their own goal, and the pop has a second goal later in the loop so it cannot happen once and stop. The pops are put at
  0.6, 2.4, 4.2 and 6.0 s so a strip of four still frames (0.08, 0.35, 0.6, 0.85 of the loop — what `guess.mjs` and the
  build review cut) catches the box out of her hand every time. Three picture
  questions guard the readings that lost this plan twice: the key thing, the payoff as a strip, and **"Does she ever lift
  the box near her face or over her head?"** (answer: no).
- When every goal passes, run the checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-light-weight$"`, then one full inspect run and look at it, above all
  whether a child sees a girl bouncing lightly on her toes with a little empty box that jumps out of her hand.

## What the fresh judge still says (read this before you change anything)

The judge that sees only the rough blockout keeps reading a held box that moves up and down beside a person as
*carrying / holding / lifting / picking it up* — that is what a hand on a thing looks like in stills, and it did not
change when the box stayed low, when she stopped hopping, or when the pops got faster. The scene's answer to it is the
**pop**: the box leaves her hand by itself and falls back, four times, with nothing supporting it. Do not "fix" that by
making the box travel further, raising it, or giving it to both hands: every one of those readings lost this plan before
(round 1: up to her face and overhead → *taking a photo*; round 2: hopping off the ground → *jump*). Keep her feet on the
floor and the box below her shoulders.

## Skills

`hold-a-prop` (holding the box by its side, never inside it), `pose-a-person` (the bounce on the floor, the look),
`animate-beats` (the four bounces and the pops, the loop closing), `read-from-the-seat` if a `big` / `visible` goal fails.

## Commit

`軽い: a girl bounces lightly on her toes while a little box jumps out of her hand (plan 199)`, then the report as the README says.

## Notes from the lightbox check

- "it is open and empty" does not show from the card view, only from above. If the scene depends on it, turn or tilt the lightbox so that side faces the learner.
- "has what a real one doesn't: lighter cream strips (bands) around the upper and lower edges of the body, which a plain cardboard carton does not have" is not right on it yet: don't build the action on that part.
