# Report: 063-plan-oku (plan 置く "to put; to place", card w1421850)

Planner's report (I wrote the plan; no scene code was written, as the task says).

## What I changed

Three new files, committed as `Qwen plans 置く (task 063)`:

- `plans/qwen/qplans/063-oku/plan.md` — the story, the people and props with their sizes and positions in u, the beat
  table over the 8 s loop, the kit calls with the same seconds, the Goals-and-checks section, the commit line.
- `plans/qwen/qplans/063-oku/goals.json` — 16 goals.
- `plans/qwen/qplans/063-oku/layout.json` — the blockout of the key moments (the table, the ring, the cup as real
  `make` shapes, `gal2` with her turn, bow and three chained hand reaches).

## The idea in one sentence

A woman standing beside the word turns to a little table, **sets a cup down on the gold ring in the middle of its top,
opens her hand and leaves it there**, then straightens up and nods — and at the end of the loop the cup is back in her
hand, so what repeats is holding → down on the place → hands off → it stays.

## Why a child gets it

- The only actors are one cup, one table and her hand: nothing is given to anybody, thrown, worn, swept or unlocked, so
  nothing else in the picture competes with "down on a place".
- The place is marked: a gold ring on the table top that pulses once as the cup lands on it, so the eye is told *where*
  it goes.
- The meaning is in the **letting go**: her hand comes off the cup (a goal asks for it 0.12 u further from the cup than
  it is at t 3.3 – 6.3) and the cup does not follow (a `still` goal covers t 2.9 – 6.3), while a `moves ... dir down`
  goal covers the descent of 0.16 u.
- Measured from the learner's seat: the woman 100% visible and 72-78% as big as the kanji, the table 100% visible and
  21%, the cup 8-11% and 81-100% visible, the ring 55% visible; the kanji 100%.

## What could still look unnatural

1. **The table top is seen almost edge-on.** The camera sits level with the middle of the card, so the measured table
   top is turned −5° toward the learner (0 = edge-on) and the ring −7°. I did not add a `faces` goal for it and did not
   tilt the table: tilting a table 20°+ (the usual fix for a pool or a road) makes it stand at an angle and would tip
   the cup with it. `seat.jpg` shows it still reads as a small table with a cup on it, and the plan says so in words.
   If Opus wants the surface itself to read, the change is a top tilted about its own x by ~20° with the cup tilted the
   same way — a design decision, left to him.
2. **The blockout's one fault: her fist inside the cup while she carries it (t 1.5 – 2.75, 49 skin points).** That is
   the layout's, not the scene's: a layout hand reaches to a *point*, and the point where the palm must be is 0.033 u
   from the cup's surface, so the fist's box overlaps it. Two attempts to make the layout's hand follow the cup's path
   with chained reaches made it worse (50 points and one reach TOO FAR by 0.01 u), so I left it and wrote it into
   plan.md. For the same reason there is **no `clear` goal**: `plan-lint` insists a `clear` goal covers the whole loop,
   and on the blockout "the hand is on the cup" (`touches`) and "no fist inside the cup" cannot both hold. The plan
   tells the builder to check that by hand: outside t 1.2 – 3.4 the fault list must have no `gal2 PASSES INTO cup` line.
3. The cup leaves her hand, so it cannot come back: it shrinks away on the ring (6.4 – 6.7), is out of sight
   6.7 – 7.15 and pops back into her hand (7.15 – 7.5), the way `q-ponder.js` and `q-try-hats.js` do. A child may read
   that as the cup vanishing; it is the standard way to close such a loop.
4. Her bow is small (0.3) because the table is low and she is a 0.93 u adult: `kit-try` on the real model put her left
   hand at (0.718, 0.45, 0.074), 0.156 u from the cup's middle, i.e. the palm resting on its side. If the built scene
   looks like she is hardly bending, the fix is `a.bow(0.4)`, not a new position.

## Checks (the real last lines)

```
$ node scripts/plan-lint.mjs plans/qwen/qplans/063-oku/plan.md
plan-lint: 0 errors, 0 warnings

$ node scripts/plan-check.mjs w1421850 plans/qwen/qplans/063-oku/layout.json --goals .../goals.json --times 1,2.2,3.5,5.5
## Goals the layout can check: 16 of 16 PASS
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS nothing slides by itself ... PASS the body works with the hands ... PASS tools go and come back ...
## Faults measured over the whole loop
  - t+1.5 to t+2.75 (worst at t+2.25): model gal2 PASSES INTO mesh cup: 49 skin points inside it, near the bones FistL
```

Reaches, all OK against her arm of 0.28 u: 0.12 u (t 0 – 1.2), 0.22 u (t 1.2 – 2.9), 0.18 u (t 2.9 – 8). No TOO FAR,
no snap. `kit-try` on `a.grip('L', ...)` is quoted above; `pop`, `between`, `inOut`, `bump` all exist where the plan
says (`helpers.js`, `timeline.js`, `q-common.js`).

## What I see in the render

There is no built scene to render (I wrote no code). The blockout's `seat.jpg` (`.cache/plan-check/w1421850/seat.jpg`,
the learner's view at t+1.0, 2.2, 3.5, 5.5): at t+1.0 she stands beside 置く with the cup up at her chest; at t+2.2 she
has turned to the table and the cup is half way down to it; at t+3.5 and t+5.5 the cup stands on the table and her hand
is back at her side. The table reads as a small table, the cup as a cup, and nothing is cut off by the picture's edge.

## Inspection

No built scene, so no `inspect.mjs` run; `plan-check`'s own whole-loop scan is the fault list pasted above (the one
blockout fault, explained in 2 above).