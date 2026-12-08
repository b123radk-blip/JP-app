# Report: 168-plan-asobu (plan for 遊ぶ "to play (games, sports)", card w1542160)

I planned; I wrote no scene code. Four files, all committed under `plans/qwen/qplans/168-asobu/`:
`plan.md`, `goals.json`, `layout.json`, `objects.json`.

## The idea in one sentence

Two children (`gal2` and `guy2`, both `KID`) stand facing each other to the right of the word and play catch with a
big red-banded ball — she throws, he takes it with both hands, he throws it back, she catches it — and then they throw
their free hands up, because catching it was fun.

## Why a child gets it

Play is shown as an act with a visible object: the ball is big (measured 15% of the kanji from the seat), bright
red-white against a dark sky, and it **crosses the space between them twice, once each way** (measured 0.30 u right,
then 0.30 u left) with an arc up. Nobody hands anything over and nothing is worked on; the two children look at the
ball while it flies and at each other after the last catch, and a small burst pops at the catch. Three ideas were
scored in `plan.md` (`## Ideas`); the pick (idea 1, 14) beat a dog-and-ball (13, its animal reads 犬 first and the ball
never leaves the ground) and a yo-yo (11, a toy moving by itself with no one playing it).

## What could still look unnatural

- **A 0.19 u ball is big next to a 0.57 u child**: an arm is 0.17 u, so the arms stay bent while they hold it, and the
  ball is caught at chest height right in front of the boy. That is honest for small children, but if the build looks
  like the ball is swallowing him, the fix is a smaller ball (0.30 m, 0.159 u) with the same beats, not a moved catch.
- The toss is short (0.30 u across, peak 0.45 u): a flatter, faster throw would read better if the arcs look like a
  hand-over. The plan says to raise the peak keys in that case.
- The two children never move their feet (both `Idle`), so the play is all arms and eyes; `alive` keeps them breathing
  and shifting weight, and the `plan_check` "alive" and "joints" checks pass.
- The `ball` object is not in the library yet: an object task must make it (0.36 m, white sphere, red band, dark
  valve; its probes are in `objects.json`). Until then the layout shows its `box` stand-in.

## The last plan-check (Goals line, verbatim)

```
## Goals the layout can check: 25 of 25 PASS (2 more only once built)
```

- Reaches: all eight **OK** (0.13–0.17 u from the shoulder against a 0.17 u arm), no TOO FAR.
- Faults over the whole loop: `no measured faults at any moment`. Snaps: `no snaps, the loop ends where it starts`.
- The two BUILD lines are the picture questions (the key thing at t 2.4 and the payoff strip at 0.5 / 2.4 / 4.4), asked
  of the built scene by `scripts/probe.mjs`.
- `node scripts/plan-lint.mjs plans/qwen/qplans/168-asobu/plan.md`: `plan-lint: 0 errors, 0 warnings`.
- Seat sheet at t+1, t+3, t+5 (`.cache/plan-check/w1542160/seat.jpg`): the kanji 遊 and ぶ with あそぶ above and the
  meaning label below are whole; the girl, the ball stand-in and the boy all sit right of the word, none of them cut
  off, nothing under the label.

## Two numbers the layout settled (also written into plan.md so the builder keeps them)

1. **The reach targets are palm points, not the ball's centre.** A hand grips 0.115 u back from a thing's centre
   (r + `FIST_HALF * scale`), so the plan gives those points; measured 0.13–0.17 u from each shoulder. `kit_try` on
   `gal2` at 0.28, 0, 0.12 turned 62° with a 0.095 u sphere at (0.44, 0.405, 0.22) put her right fist at
   (0.291, 0.397, 0.207) — the palm rests on the surface, as `hold-a-prop` wants.
2. **`visible: "guy2", min 80`, not 85.** While he holds the ball (2.0–2.6) it covers about 17% of him (measured
   83–84%); four tries to move the catch (x 0.70 / 0.72 / 0.74, the boy at 0.88 / 0.90 / 0.92, and the catch lowered
   to hip height) either lost his visibility or pushed a reach past the arm (TOO FAR by 0.02). Everywhere else he is
   97–100% visible, and the girl keeps `min: 85`. The ball's `big` (min 10) and `sees` (min 60) goals are unchanged.