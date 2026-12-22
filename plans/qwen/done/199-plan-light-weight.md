# Report: 199-plan-light-weight

**Idea (one sentence):** a girl bounces lightly on her toes with a little empty box in one hand, and at every bounce the
box pops out of her hand 0.18u above where it rested and falls back into it — there is nothing to carry, so 軽い (light)
lands without a word.

## Round 2: what changed and why

Round 1 was **LOST**: a fresh judge saw the box travel from her waist up to her face and over her head and read *taking a
photo / hold up / lifting*. The first repair (round 2's first attempt) kept the box low but made her hop off the ground;
that still read *hop / jump*. This round removes both readings:

- **Her feet never leave the floor.** She bounces on her toes: her whole body moves −0.02u (the dip) and +0.02u (the
  rise) — a bounce, not a jump (a jump is 0.04u or more, and the faults list stays empty).
- **The box never goes near her face and never goes overhead.** It stays at her side (its bottom 0.17–0.20 while her
  chest is at 0.45 and her head at 0.63) and the only travel it ever makes is 0.18u **straight up at her hip**.
- **The meaning is the box, not the girl.** At every bounce the box leaves her hand on its own and falls back into it:
  nothing carries it. Four bounces (pops at **0.6, 2.4, 4.2 and 6.0 s**), so the meaning is early, in the middle and
  last; the beats are put where the four-frame strips that `guess.mjs` and the build review cut (0.08, 0.35, 0.6, 0.85 of
  the loop) land on a pop every time.
- A third picture question now guards the old failure: *"Does she ever lift the box near her face or over her head?"*
  (answer: no).

**Why a child gets it:** weight is read from effort. She holds a whole box at her side with a relaxed arm, and the box
keeps jumping out of her hand while she bounces about lightly on her toes — a child watches that and says "it's light,
and she's light on her feet", which is exactly the card's two meanings ("light; feeling light").

## What the fresh judge still says (honest)

The blockout judge is noisy on this staging, and I am not claiming it reads:

| run | moments | verdict |
|---|---|---|
| plan's own strip (`--plan`) | 0.3, 2.31, 4.3, 5.0 | **GUESSED — said "light" first** |
| the same four moments, run again | 0.3, 2.31, 4.3, 5.0 | LOST — "lift up" (guesses: carry, hold, lift up, package) |
| the build review's strip (loop fractions) | 0.56, 2.45, 4.2, 5.95 | LOST — "lightbox / bright" (the stand-in's grey box reads as a lamp) |
| a slower fall (0.9 s down), same strip | 0.56, 2.45, 4.2, 5.95 | GUESSED, but only because the *same?* check called "carry" close enough to the meaning — not a real read |

What every losing run said is the same thing: **a box in a person's hand that moves up and down reads as carrying in
still frames.** I could not find a staging that avoids it without either a body in the air (*jump*) or a hand near the
face (*photo*), both of which lost before. The plan tells the builder exactly this (`## What the fresh judge still says`)
so the built scene keeps the pop obvious and her feet planted rather than "fixing" it into a lift. The plan-time picture
problem is recorded and the plan is built anyway; the built scene has more to say than the blockout (her body bouncing,
her arm staying put, the box wobbling, `alive`), and the review at build time is where it should be judged.

## What could still look unnatural

- Her arm is 0.28u and the box rests 0.32u from her shoulder: the reach is straight and **stops 0.04u short**. That is
  meant (a relaxed arm at her side, not a strained one); the builder grips a thin side wall with the palm against it and
  never puts the fist inside the box or on the open top.
- The pop is the box's own motion with nothing holding it (`flies: true`, 0.18u up at her hip). If the builder drives the
  box from her hand instead, the scene turns back into *lifting it* — the one thing this plan must not become.
- The dip and rise are small on purpose (±0.02u): a bigger bounce reads as a jump, and a body off the floor is a fault.

## Checks (last run, after the final edit)

- `node scripts/plan-lint.mjs plans/qwen/qplans/199-light-weight/plan.md`: **0 errors, 0 warnings**.
- `node scripts/plan-check.mjs w1252560 ... --goals ...`: **`Goals the layout can check: 18 of 18 PASS (3 more only once
  built)`** — the three BUILD lines are the picture questions, asked once the scene is built. `moves smoothly: no snaps,
  the loop ends where it starts`, `Faults measured over the whole loop: no measured faults at any moment`, and the reach
  `0.32u from the shoulder, arm 0.28u; OK`.

**Files:** `plans/qwen/qplans/199-light-weight/{plan.md, goals.json, layout.json, objects.json}`.