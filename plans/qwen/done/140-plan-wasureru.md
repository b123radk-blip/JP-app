# Report: 140-plan-wasureru, round 2 (rework of the plan for 忘れる "to forget; to leave carelessly", card w1519210)

## Why this run happened

The idea judge saw the first draft's three ideas and gave idea 1 — the pick — **sense 1**: *"Putting the bag back after
retrieving it destroys the payoff and contradicts why she returned."* It was right: nobody puts back the thing they came
for. The story was reworked rather than patched, the plan, goals and layout were rewritten to match, and both gates were
run to clean. No scene code was written.

## The idea in one sentence (reworked)

A woman comes to a park bench **carrying** her handbag, sets it on the seat, walks away without it, stops, turns to the
learner and shakes her head ("oh no — I forgot it!"), walks back, bends down, **takes the bag off the bench and walks
off holding it in her arms** — she never puts it back.

## What changed, and why every actor now has a reason

- **She arrives with the bag.** In round 1 she stood empty-handed and the bag was already on the bench, so the first
  half of the story had no cause. Now the loop *starts* with the bag in her left arm (her base point (0.81, 0.52, 0.40),
  chest height, 0.15 u to her left) and she turns to the bench to set it down.
- **Nothing is put back.** Round 1 ended with her returning the bag to the seat and walking off empty-handed — the
  judge's fault, and it also threw the meaning away at the exact moment it landed. The new loop ends with the bag in her
  arms (7.75 s onward) and *starts* there too, so the loop closes on the meaning instead of undoing it.
- Her reasons are now ordinary: she carries the bag because she brought it; she sets it down because her hands are full
  at the bench; she walks off having forgotten it; the head shake is the realisation; she comes back because it is hers.
- The ideas were rescored in `## Ideas` (idea 1 reworked: instant 3, story 3, life 3, new 2, sense 3 = **14**; the
  umbrella-with-no-person idea 10; the shiba and the bone 12). Idea 2 keeps its `[no person]` mark.

## Why a child gets it

On screen at a glance: a person, a park bench, and a handbag that moves from her arms onto the seat and back again while
she walks away from it and returns. The three things 忘れる needs are all visible: **a thing left behind** (the bag alone
on the seat from 2.1 s), **the owner walking away from it** (3.0 to 3.9 s, 0.51 u), and **noticing / coming back for it**
(the head shake at 4.35 to 4.95 s, then the bag lifted off the bench at 7.1 to 7.75 s). The two picture questions ask
exactly this: at t+4.6 "what is the woman doing?" (the answer: shaking her head at a bag still on the bench), and over
the strip 0.2 / 4.6 / 8.6 s "what happens?" (the answer names the set-down, the walk away, the shake and taking the bag
with her — and one wrong choice is "she walks away carrying the bag the whole time", which the rework must not break).

## What could still look unnatural

- **The blockout plays `Idle` only**, so it proves positions, turns, faults and goals but not leg motion: the built
  scene must blend Idle and Walk with `poseBlend(..., 0.3, k)` over 3.0–3.9 s and 5.4–6.3 s (a hard clip cut jumps a
  foot and the motion check fails it), and run `motion` on the built scene.
- **The set-down is the hardest beat.** The hand leaves the hug *up and in front first* (waypoint (0.76, 0.56, 0.32),
  0.9–1.3 s) before coming down to the bag's front face, because a hand that travels straight from the hug digs its
  fist into the bag it is carrying (`clear` FAIL, 19 skin points near FistL, seen at t+1.75 while the bag was still
  travelling). A builder who "simplifies" that waypoint back to a straight line will get the fault back.
- **`layout.json` lists `bag` before `bench` on purpose.** blockout.js gives the hold to the first-listed thing whose box
  (grown 0.06 u) the reaching hand is inside, and the grip point on the seat is inside the bench's box; with the bench
  listed first the bench takes the hold and the fist touching the bag reads as `PASSES INTO`. The built scene parents the
  bag to the hand and never has this; only the blockout depends on the order. It is written in the plan's Lint notes.
- **The head shake is builder-side** (`who.shake(...)`, 4.35–4.95 s) — the blockout has no shake, so no goal measures
  it. If the built scene's shake comes out weak, the payoff moment at t+4.6 loses its "oh no, I forgot it!" reading;
  the plan says to check it against the picture question.
- The bag is small beside her: 6% of the kanji's height at the hug and 9% on the bench. The `big` goals ask 6 and 8, so
  it reads, but a builder may judge it too small to be the story's object; the fix would be a larger `scale` on `bag3`
  **and** re-running both gates (the grip points and the seat y would all move).
- The scene is untested in a headset: nobody here can check how it reads at real size and distance.

## Checks (final state)

- `node scripts/plan-lint.mjs plans/qwen/qplans/140-wasureru/plan.md` → **`plan-lint: 0 errors, 0 warnings`**
  (round 1's `rests` warning is gone. It was a wording trap, not a number: the rule greps the whole plan for
  `bob|breath|bounce|startle|hop`, and idea 2's "closed shop front" contains **hop**. Idea 2 now says "closed market
  stall"; the resting bag itself never lifts — its key point is the same at both ends of the window.)
- `node scripts/plan-check.mjs w1519210 plans/qwen/qplans/140-wasureru/layout.json --goals .../goals.json
  --times 1.3,1.9,3.4,4.6,7.2,8.6` → **`## Goals the layout can check: 27 of 27 PASS (2 more only once built)`**,
  `## Faults measured over the whole loop: no measured faults at any moment`, no snaps, every reach inside her arm
  (0.24 u and 0.23 u at the two grips, 0.19 u at the two waypoints, 0.15 u / 0.16 u at the hug, against a 0.28 u arm).
  The last Goals lines:
  - PASS the woman shows big (105% at t+0, needs ≥ 15) · PASS the bag in her arms shows big at rest (9%, needs ≥ 6)
  - PASS the learner sees the woman (97%, needs ≥ 85) · PASS the learner sees the kanji (100%, needs ≥ 95)
  - PASS the learner sees the bench once she has walked away (81%, needs ≥ 50) · PASS the bag left alone on the bench is
    seen (100%, needs ≥ 60) · PASS the bag left on the bench reads at its size (9%, needs ≥ 8)
  - PASS nothing passes through the woman · PASS all four `touches` goals (the hold at rest, the set-down, the take-off,
    the hold in her arms, all ≤ 0.015 u)
  - PASS the four `turns` goals (90°, 180°, 90°, 90°) · PASS both `moves` goals (0.51 u left, 0.51 u right)
  - PASS `rests` (the bag on the bench 3.0–4.2) · PASS `still` (0 u, 0°) · PASS `looks` (25°, needs ≤ 60°)
  - PASS moves smoothly: no snaps, the loop ends where it starts · PASS joints, alive, nothing slides by itself, the body
    works with the hands, tools go and come back
  - BUILD what the woman is doing (probe, t+4.6) · BUILD what happens from picture 1 to picture 3 (probe strip) — asked
    once built. Those two are the only goals a layout cannot check; they are for `scripts/probe.mjs`.
- I read `.cache/plan-check/w1519210/seat.jpg` (t+1.3, 1.9, 3.4, 4.6, 7.2, 8.6): the kanji, the word label, the bench
  and the woman are all in frame at every moment; she bends to the seat at 1.3–1.9, walks away at 3.4, stands facing
  the learner with the bag behind her at 4.6, is back at the bench at 7.2 and holds the bag at 8.6.

## Files

`plans/qwen/qplans/140-wasureru/plan.md`, `goals.json` (27 goals), `layout.json` (10 s loop), `objects.json` (two
library objects reused: `bench`, `bag3`; nothing new to make). No scene code was written, nothing was pushed.