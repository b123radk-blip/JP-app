# Report: 063-plan-oku (plan 置く "to put; to place", card w1421850)

Planner's report (I wrote the plan; no scene code was written, as the task says).

## Round 2 (the watcher's fault)

The watcher found `gal2 PASSES INTO cup` (49 skin points near FistL, t 1.5 – 2.75, worst t 2.25): on the blockout her
hand was one point reach parked at a fixed spot while the cup moved through it. **Fixed in the layout, and the fault
class is gone:**

- the hand is now a **chain of four point reaches that ride the cup's side**, one per 0.4 s segment of the cup's
descent, each ending where the next begins: `(0.615, 0.595, 0.20)` → `(0.675, 0.515, 0.115)` → `(0.69, 0.435, 0.03)` →
`(0.54, 0.40, 0.12)`;
- the cup's descent (now 1.6 – 2.4, two 0.4 s segments) carries **quarter-point keys at the smoothstep fractions**
(0.156 / 0.5 / 0.844 of each segment), so the blockout's eased hand neither lags behind nor runs ahead of the cup and
the palm's skin stays outside the cup's surface the whole carry;
- the offsets were tuned by measurement: 0.145 u from the cup's axis while she carries it high, 0.19 u while it is on
the table (the fist's paddle reaches ~0.11 u toward the cup when parked low); the `touches` goal measures 0.004 u of
skin to surface at t 1.7 and the new **`clear` goal (no fist inside the cup, the table or the ring, whole loop) passes**
— so plan.md's "why there is no `clear` goal" section is replaced by how the layout carries it, and the plan's beat
table, kit calls (`between(v, 1.6, 2.4)`, the ring pulse `bump(v, 2.5, 0.35)`) and goals count (17) all say the same
numbers as the layout.

Last checks after the fix:

```
$ node scripts/plan-lint.mjs plans/qwen/qplans/063-oku/plan.md
plan-lint: 0 errors, 0 warnings

$ node scripts/plan-check.mjs w1421850 plans/qwen/qplans/063-oku/layout.json --goals .../goals.json --times 1,2.2,3.5,5.5
## Goals the layout can check: 17 of 17 PASS
## Faults measured over the whole loop
  no measured faults at any moment
```

Reaches, all OK against her arm of 0.28 u: 0.20 / 0.22 / 0.23 / 0.18 u (the 1.6 – 2.0 reach reports the fist stopping
0.07 u short of its point — the target is inside the elbow's dead zone, so the hand stops a little before it; the
touches and clear goals are measured on where the hand really is and pass). No TOO FAR, no snap.

## Round 1: what I changed

Three new files, committed as `Qwen plans 置く (task 063)`:

- `plans/qwen/qplans/063-oku/plan.md` — the story, the people and props with their sizes and positions in u, the beat
  table over the 8 s loop, the kit calls with the same seconds, the Goals-and-checks section, the commit line.
- `plans/qwen/qplans/063-oku/goals.json` — 17 goals (16 in round 1; round 2 added `clear`).
- `plans/qwen/qplans/063-oku/layout.json` — the blockout of the key moments (the table, the ring, the cup as real
  `make` shapes, `gal2` with her turn, bow and the chained hand reaches; round 2 re-timed the descent to 1.6 – 2.4 and
  re-chained the hand).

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
2. ~~The blockout's one fault: her fist inside the cup while she carries it~~ — **fixed in round 2** (see above): the
   hand rides the cup's side in chained reaches and the whole-loop fault list is now empty, so the `clear` goal is in.
3. The cup leaves her hand, so it cannot come back: it shrinks away on the ring (6.4 – 6.7), is out of sight
   6.7 – 7.15 and pops back into her hand (7.15 – 7.5), the way `q-ponder.js` and `q-try-hats.js` do. A child may read
   that as the cup vanishing; it is the standard way to close such a loop.
4. Her bow is small (0.3) because the table is low and she is a 0.93 u adult: `kit-try` on the real model put her left
   hand at (0.718, 0.45, 0.074), 0.156 u from the cup's middle, i.e. the palm resting on its side. If the built scene
   looks like she is hardly bending, the fix is `a.bow(0.4)`, not a new position.

## Checks (round 1's last lines; round 2's are at the top)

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

(`kit-try` on `a.grip('L', ...)` is quoted in plan.md; `pop`, `between`, `inOut`, `bump` all exist where the plan
says (`helpers.js`, `timeline.js`, `q-common.js`).)

## What I see in the render

There is no built scene to render (I wrote no code). The blockout's `seat.jpg` (`.cache/plan-check/w1421850/seat.jpg`,
the learner's view at t+1.0, 2.2, 3.5, 5.5): at t+1.0 she stands beside 置く with the cup up at her chest; at t+2.2 she
has turned to the table and the cup is half way down to it; at t+3.5 and t+5.5 the cup stands on the table and her hand
is back at her side. The table reads as a small table, the cup as a cup, and nothing is cut off by the picture's edge.

## Inspection

No built scene, so no `inspect.mjs` run; `plan-check`'s own whole-loop scan is the fault list pasted above (the one
blockout fault, explained in 2 above).