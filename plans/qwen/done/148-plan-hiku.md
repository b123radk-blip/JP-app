# Report: 148-plan-hiku (planner run for card w1419370 弾く "to play") — round 2

## What I wrote

`plans/qwen/qplans/148-hiku/plan.md`, `goals.json`, `layout.json`, `objects.json` — the plan, its measurable goals,
the checked blockout and the one new object the card needs. No scene code was written (planner run).

**Round 2 (the fresh judge's verdict):** it scored the old idea 1 only 10 — "just a looping strum with no change or
event, the plain person-doing-the-action" — and idea 3 12. I improved idea 1 exactly where the judge found it weak
(said so in the plan's `## Ideas` after the pick): (a) a small Kenney dog beside her **bounces 0.04 u with every
sweep** — something alive reacts to the playing; (b) a real **payoff**: 0.15 s after the last note pops (5.7 s) the
dog **leaps for joy** (0.08 u, then a smaller 0.06 u at 6.3 s) while she **turns her head to look at it** (5.85–6.9 s)
— a start, a turn and an end instead of one plain loop. Idea 1 rescored: instant 3, story 3, life 3, new 2, sense 3
= 14 (was 13); ideas 2 and 3 unchanged.

**The idea in one sentence:** a woman stands holding a guitar, sweeps her right hand down over the strings every
0.8 s, a golden note pops out of the soundhole and floats up with every sweep, and a little dog beside her bounces
with the beat and leaps for joy at the last note while she looks at it.

**Why a child gets it:** what is on screen *is* the meaning — the guitar under a hand that keeps sweeping over its
strings, notes rising out of the instrument with each sweep, and a dog the music cheers up; nothing has to be
explained. The guitar is a made-first object (figure-8 body, black soundhole, six pale strings) checked alone by an
object task before the build, with an identity probe and a tell probe.

## Checks (the real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/148-hiku/plan.md`: `plan-lint: 0 errors, 0 warnings`
- `node scripts/plan-check.mjs w1419370 plans/qwen/qplans/148-hiku/layout.json --goals .../goals.json --times 1,2,3.5,5.5,6.1`:
  - `## Goals the layout can check: 24 of 24 PASS (2 more only once built)` (the two BUILD goals are the picture
    probes, asked once built)
  - reaches: all 14 OK (right hand 0.24-0.27, left 0.21; her arm is 0.28) — no TOO FAR
  - `PASS moves smoothly: no snaps, the loop ends where it starts: no snaps`; alive, joints, realism all PASS
  - the dog goals: bounce 0.04 u up at the first sweep's apex, joy leap 0.08 u up, dog 100% visible and 70% as big
    as the kanji; her look at the dog holds within 11° of it (max 45)
  - faults over the whole loop: two lines, both meant and explained in the plan's Goals and checks:
    `model dog: FLOATS ABOVE the ground line (gap 0.08 u)` at the hop moments — it is jumping, not floating; and
    `model gal2: 81% visible (19% behind the guitar)` at t+7 — the guitar crosses in front of her torso as she plays
    (her `visible` goal is 80).

## What could still look unnatural

- The dog's bounce is timed 0.1 s after each sweep and its leaps are pure `bump()` hops of its root — cartoonish by
  design (a dog cannot really hear music); it reads as the picture-book "the dog dances too".
- The loop is 8.4 s, not 8: her Idle clip is 4.2 s, and at loop 8 the clip phase at the wrap snapped the hands
  (found in the first layout check). 8.4 = two Idle cycles, so the loop closes; the plan says why.
- The guitar is carried by her left hand on the neck (the inspection counts it as held, in the air on purpose); a
  real player also leans it on a thigh — standing and carrying it reads fine at the seat but is not how a seated
  guitarist holds it.
- The right hand hovers just over the strings (0.02-0.03 u above the soundhole) rather than touching them; the
  sweep goals measure the hand's 0.07 u down-and-back strokes, not contact.
- The notes drift toward the kanji (−x) on purpose: drifting right put them through her body in the first check
  (PASSES INTO near FistL); at x ≤ 0.40 they stay clear of her (her body starts at x 0.415) and of the dog (x ≥ 0.73).

## Last plan-check Goals line

`## Goals the layout can check: 24 of 24 PASS (2 more only once built)`