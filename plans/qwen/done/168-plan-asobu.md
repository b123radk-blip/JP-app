# Report: 168-plan-asobu (plan for 遊ぶ "to play (games, sports)", card w1542160)

I planned; I wrote no scene code. Four files, all committed under `plans/qwen/qplans/168-asobu/`:
`plan.md`, `goals.json`, `layout.json`, `objects.json`.

## Round 2 (the watcher's picture question came back unclear)

The first probe ("What are the two children doing with the big round thing?", a still at t 2.4) answered *unclear*
twice: at real size the 0.19 u ball read as "a red box one child holds" and a still frame of the catch shows no
throwing. Fixed on all three files:

- **The ball is shown 1.5x** (0.285 u across, ~0.54 m; `scaleWhy` in `objects.json`): half a child tall, it shows
  30-34% of the kanji from the seat instead of 15%, and the geometry below was re-measured for it.
- **The first probe is now a strip** (`t: [1.4, 1.7, 2.0]`): the ball at her hand, in the air, in his — the throw is
  the ball's own motion across three pictures. Re-ran `scripts/probe.mjs` on the blockout
  (`--recipe .cache/plan-check/w1542160/layout-effect.json`): **2 of 2 PASS**, both questions, choices shuffled.
- **The boy moved to x 0.98** and the catch staged at x 0.72, z 0.08, y-centre 0.38: at 0.90 the big ball covered
  35-43% of him (his visibility goal failed at 57-69%); staged this way he is 85-100% visible all loop, so his goal
  goes back to `min: 85`. His two catch palms sit on the side of the ball facing him (0.13-0.17 u from his shoulders,
  all OK against the 0.17 u arm).
- **The return arc gained two keys** (3.25 and 3.4, z 0.26): the descent now passes in front of the girl instead of
  beside her head — at her head height the 0.285 u ball put 13 of her skin points inside it (PASSES INTO fault).
- The girl's hold moved out to x 0.48 (her palm point (0.329, 0.422, 0.162)); the arcs peak at 0.50 origin (0.64 u
  centre) so the flight is clearly above the space between them.

## The idea in one sentence

Two children (`gal2` and `guy2`, both `KID`) stand facing each other to the right of the word and play catch with a
big red-banded ball (shown 1.5x) — she throws, he takes it with both hands, he throws it back, she catches it — and
then they throw their free hands up, because catching it was fun.

## Why a child gets it

Play is shown as an act with a visible object: the ball is big (30-34% of the kanji from the seat), bright red-white
against a dark sky, and it **crosses the space between them twice, once each way** (measured 0.24 u right, then
0.24 u left) with an arc up. Nobody hands anything over and nothing is worked on; the two children look at the ball
while it flies and at each other after the last catch, and a small burst pops at the catch. Three ideas were scored
in `plan.md` (`## Ideas`); the pick (idea 1, 14) beat a dog-and-ball (13) and a yo-yo (11).

## What could still look unnatural

- **A 0.285 u ball is huge next to a 0.57 u child** (an arm is 0.17 u): the arms stay folded around it at the catch
  and she holds it up at chest height. It reads as a big playground ball, but if the build looks like the ball is
  swallowing them, drop the scale to 1.35 and re-run `plan_check` (the reach points scale with it).
- The throw is short (0.24 u across, peak 0.20 u above the hands): if the arcs read as a hand-over, raise the peak
  keys (the plan says so).
- The two children never move their feet (both `Idle`), so the play is all arms and eyes; `alive` keeps them breathing
  and shifting weight, and the `plan_check` "alive" and "joints" checks pass.
- The `ball` object is not in the library yet: an object task must make it (0.36 m real, white sphere, red band, dark
  valve, shown at 1.5x; its probes are in `objects.json`). Until then the layout shows its `box` stand-in.

## The last plan-check (Goals line, verbatim)

```
## Goals the layout can check: 25 of 25 PASS (2 more only once built)
```

- Reaches: all eight **OK** (0.13–0.17 u from the shoulder against a 0.17 u arm), no TOO FAR.
- Faults over the whole loop: none (the boy stays 85-100% visible, the girl 94-100%, the ball 94-100%). Snaps:
  `no snaps, the loop ends where it starts`.
- The two BUILD lines are the picture questions; I ran them on the blockout myself and both PASS (see Round 2).
- `node scripts/plan-lint.mjs plans/qwen/qplans/168-asobu/plan.md`: `plan-lint: 0 errors, 0 warnings`.
- Seat sheet at t+1, t+3, t+5 (`.cache/plan-check/w1542160/seat.jpg`): the kanji 遊 and ぶ with あそぶ above and the
  meaning label below are whole; the girl, the ball stand-in and the boy all sit right of the word, none of them cut
  off, nothing under the label.

## Two numbers the layout settled (also written into plan.md so the builder keeps them)

1. **The reach targets are palm points, not the ball's centre.** A hand grips 0.163 u back from a thing's centre
   (r 0.1425 + `FIST_HALF * scale`), so the plan gives those points; measured 0.13–0.17 u from each shoulder.
2. **The boy stands at x 0.98, the catch at x 0.72.** With the 1.5x ball caught in front of a child at 0.90 he was
   57–79% visible (goal fail); staged apart he is 85–100% visible all loop, so his `visible` goal is min 85 like the
   girl's. Do not bring them closer without re-running `plan_check`.