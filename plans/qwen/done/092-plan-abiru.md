# Report: 092-plan-abiru

## What I planned

**浴びる (w1547450, "to dash over oneself; to take") — scene `q-shower3`, loop 7.5 s.** A teen girl (`gal2`, TEEN) stands
beside a shower pipe on her left (the learner's right). She pushes its little red valve **up**, water comes down from
above **over her head and body**, she flinches back and puts a hand up under the stream, shivers and shakes her head,
then pushes the valve back **down** and stands dripping. Files:
`plans/qwen/qplans/092-abiru/{plan.md, goals.json, layout.json, objects.json}`.

**Why a child gets it:** what is on screen *is* the meaning — she turns a valve, water pours down onto herself from
above, and she jumps back and shakes it off: water dashed over oneself. Cause and result are separate goals (the valve
moves up, AND the water is over her, AND she flinches), so none of them passes with another taken away.

Three ideas were scored in `plan.md`: [no person] a shiba shaking off a downpour (10), the shower (11, **picked**), and
a girl tipping a bucket over her head (11 on score but **not buildable as measured**: her arm is 0.23u and reaches to
y 0.69, so the overhead bucket was TOO FAR by 0.2u and sat where her head is). `objects.json` is an empty list on
purpose: the shower, the valve, the water drops and the puddle are all small kit shapes described with sizes and
colours in the plan; nothing needs an object task.

## What could still look unnatural

- The water must stay **sparse** (14 separate 0.02u drops, spread in x and z): with a solid cone the seat measured the
  girl at 31% visible. The plan says this and splits `visible gal2` into min 85 before the water and min 60 during it.
- A puddle under her feet: the layout's is 0.01u tall so her feet do not report SUNK INTO; a builder making it thicker
  will get that fault.
- The head shake (30°+, 3.1 to 3.9) is in the beats but has **no goal**: the blockout cannot turn a head, so a `turns`
  goal FAILed on the layout. The builder must do it with `who.turn('Head', ...)` and `motion` will show it.
- Two plan-lint WARNs are left and explained in the plan: no `looks` goal (inspect does not filter it, so it would FAIL
  plan-check — the glances are the builder's `alive` call), and the water drops inside the puddle's box (both hidden
  before t+1.6).
- Tool note for the builder: `inspect.mjs` **crashes** on a probe goal whose `t` is a single number
  (`TypeError ... lerpVectors`); write probe `t` as a list (`[3.0, 3.2]`). Found while planning, written into the plan.

## Checks (real last lines)

`node scripts/plan-lint.mjs plans/qwen/qplans/092-abiru/plan.md`
```
WARN looks: no `looks` goal for any actor
WARN flies: water (flies) is inside puddle's box at 0 s: flies only skips the floating check, PASSES INTO still counts
plan-lint: 0 errors, 2 warnings
```

`node scripts/plan-check.mjs w1547450 plans/qwen/qplans/092-abiru/layout.json --goals .../goals.json --times 2.2`
```
## Goals the layout can check: 18 of 18 PASS (2 more only once built)
  BUILD reads as water being poured over herself: a picture question (scripts/probe.mjs), asked once built
  BUILD the payoff strip: the water arrives over her: a picture question (scripts/probe.mjs), asked once built
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
```
Reaches: left hand to the valve 0.17u and 0.18u, right hand up under the water 0.16u, all against an arm of 0.23u —
`OK`, no TOO FAR. The faults list is empty (no FLOATS ABOVE, no SUNK INTO, no PASSES INTO): the knob is marked `flies`
because a wall valve is not on the ground, and the water is drops, not a cone.

The two `probe` goals are BUILD until the scene exists; I did not run `probe.mjs` (nothing to ask about yet).

## Commit

`225abc29 Qwen plans 浴びる (task 092)` — four files, not pushed.