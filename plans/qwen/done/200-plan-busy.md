# Report: 200-plan-busy (planning only, no scene code)

## What I did

Planned card **w1519290 忙しい "busy; occupied"** and wrote its four files (no scene code):

- `plans/qwen/qplans/200-busy/plan.md` — the idea, three ideas with scores and the pick, the beat table over a 6.5 s loop,
  the people and props with their sizes, colours, names and positions in u, the kit calls with the same seconds, the
  `Skills:` / `Verb:` lines, the `Payoff:` line and the commit line.
- `plans/qwen/qplans/200-busy/goals.json` — 18 goals (2 touches, 1 big, 3 sees/visible, 1 faces, 1 looks, 5 moves,
  1 still, 1 clear, 2 probes ... as listed in the file).
- `plans/qwen/qplans/200-busy/layout.json` — the blockout: `gal2` at ADULT with two hand reaches over the whole loop, the
  `letters` object (placeholder box, tilt 35°), the `phone` object at her ear, the `pile` and six `make` slabs falling and
  landing, with `flies`, `hidden` windows and the pile's one rock.
- `plans/qwen/qplans/200-busy/objects.json` — `letters` (new: a stack of five cream slabs with a red band; real
  0.30 × 0.09 × 0.21 m = 0.159 × 0.048 × 0.111 u, budget 2, an identity probe and a tell probe) and `phone`
  (`"library": true`, `"setting": true`: it is a cue beside the story, not the thing the story is about).

## The idea, and why a child gets it

A woman cannot stop: her phone is at her ear and her arm is full of paper, so she has no free hand; paper keeps landing at
her feet and the tower grows; she glances down at it, shrugs, and another piece lands on top a moment later. What is on
screen *is* the meaning — no free hand, work arriving faster than she can put it down, and her not stopping.

## Checks (real last lines)

- `node scripts/plan-lint.mjs plans/qwen/qplans/200-busy/plan.md` → `plan-lint: 0 errors, 10 warnings`
  (all six `flies` warnings are the six falling slabs landing over the tower, answered in the plan's `## Lint notes`, plus
  the `idle` answer for the last quiet stretch where the slabs shrink away).
- `node scripts/plan-check.mjs w1519290 plans/qwen/qplans/200-busy/layout.json --goals .../goals.json` →
  **`## Goals the layout can check: 23 of 23 PASS (2 more only once built)`** (the 2 BUILD lines are the two picture
  questions, asked once built), `## Faults measured over the whole loop: no measured faults at any moment`,
  `PASS moves smoothly: no snaps, the loop ends where it starts: no snaps`, both reaches OK (0.29u and 0.26u from the
  shoulder against a 0.28u arm), and the realism rules all PASS (nothing slides, the body works with the hands, no frozen
  person). No FAIL, no TOO FAR, no snap, no fault.
- `node scripts/guess.mjs w1519290 --model basalt --ideas .../plan.md` → `## What does it teach? READS`: GUESSED idea 1
  (the pick), GUESSED idea 2, GUESSED idea 3 (idea 3 said 忙/いそがしい first, but idea 1 scores highest and has sense 3).
- `kit_try` on `gal2` for the phone grip (`a.grip('R', W(0.40, 0.84, 0.05), (-0.6, 0, -0.8), 0.02*u, 1)` then `a.hold`):
  the right hand arrives at 0.394, 0.798, 0.06 and the held thing sits 0.03u from it, so the palm rests against the phone
  and not inside it; I moved the grip point from x 0.36 to x 0.40 so the phone lands by her ear instead of 0.14u short of
  it.

## What could still look unnatural (for the builder / Opus)

- The six falling slabs **shrink away** at 5.6-6.45 (the plan says how). That is the sanctioned way to close a loop for
  something that cannot come back, but a shrink is not something a real letter does; if Opus would rather, the alternative
  is a shorter loop with three letters and no shrink.
- The tower is six A4-sized slabs (0.24 × 0.16 u each) about 0.1u high: it reads as a stack, not as a tower. If the built
  scene looks too small from the seat, the sizes in the plan are the numbers to change (they are plain kit slabs).
- `big` on `letters` passes at 7.95% against a minimum of 8 ("close enough"): the bundle is a real-size stack of paper in
  her arm, so it cannot be much bigger without a scale excuse. If the builder's build lands under 8, the fix is to bring
  the bundle a little further toward the learner (z 0.18 → 0.22), not to lower the goal.
- Her glance at the tower is allowed 60°: a face looking down at the floor cannot turn further, and the layout measures
  27° off with the gaze fully in.
- I did not build or render anything: this was a planning run, so there are no renders and no inspection pictures of a
  finished scene (only the blockout's `seat.jpg`, which I read: the woman, the bundle and the stack all show inside the
  picture, the kanji and the meaning label are clear).

## Last plan-check Goals line

`## Goals the layout can check: 23 of 23 PASS (2 more only once built)` — no measured faults, no snaps, both reaches OK.