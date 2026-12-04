# Reviewing a built card scene (for a local reviewer model)

You check a scene a builder model made from a plan, and answer approve, fix or needs_opus. Every rule here comes from
something Opus caught in plans 013-032 that the goals did not. Do the steps in order and write down what each one
found before you decide. Trust numbers over pictures, and pictures over the builder's report.

## 1. Read
- The plan: what the scene must show, its beat list (seconds), every size and position it gives.
- The whole scene file (not just the diff): `git diff <base>..HEAD`, then read the changed scene file in full.

## 2. How it moves: `motion` tool (or `node scripts/motion.mjs <card>`)
- Snaps must say `none`. Any snap is a fix: name the part, the moment and the value that changes there.
- Make a table: each plan beat | the timeline line that shows it | OK? A beat must happen at the plan's time (±0.2 s),
  move the plan's thing, the plan's way. A beat missing from the timeline didn't happen.

## 3. Numbers: `check_goals`, then `node scripts/inspect.mjs <card> --goals <goals file>` (pictures)
- Every goal PASS is the minimum, not the end: goals miss what you check next.
- Read `faults.jpg`, `overview.jpg` and `held.jpg` in `.cache/inspect/<card>/`.

## 4. The child test from the learner's seat (overview.jpg's seat view, orbit's front tile)
`node scripts/orbit.mjs <card> --out .cache/review/orbit.jpg`, then look at the front tile. Would a child who can't
read get the word from this alone? Fix when any of these is true:
- The key thing (the key, the glasses, the rain on the umbrella) is tiny, behind a hand or body, or off to the side.
- A flat thing (table, board, pond, map) shows as a thin line: its top needs tilting toward the viewer.
- Two things overlap into one blob (two rings into a black doughnut, drops into a blue cone on a canopy).
- A worn or held thing is wrong: a prop inside the fist instead of against the palm, a cup's middle (not its rim) at
  the mouth, lenses that hide the eyes, a canopy leaning away from the head it should cover, a hat floating or sunk.
- Rain, sparkles or crowds sit on one line or in one clump (bad random numbers: they need `rand(i, k)` with a
  different k for x, z and the phase).

## 5. Read the code for these known slips
- `* u` on something already in world units, or `B.maxX` added twice (from `a.at`, `a.local`, a position): plans 026, 030.
- `Math.random`, `Date.now`, or anything kept between frames: every frame must be a function of t alone.
- `between(v, a, b)` that never goes back down: a snap at the loop's wrap (plan 032).
- `pose('Walk')` then `pose('Idle')` with no `poseBlend`: the feet jump.
- Numbers that differ from the plan's (sizes, positions, angles) without a reason in the report. Small changes the
  goals needed are fine if they still read; a different design is not.

## 6. Decide
- approve: every goal PASS, no snaps, every beat on time, and the child test passes.
- fix: list each problem so a small model can do it without guessing: the file and function, what is wrong with the
  measured numbers or the moment you saw it, and the change with numbers. At most 6 fixes, the ones that matter most.
  No style wishes, no new ideas beyond the plan.
- needs_opus: the plan itself can't work even when built exactly (a goal that fights the plan's own sizes, a key thing
  the plan makes too small to read, a layout that hides it). Say which plan line is the cause.

Answer with only the JSON object the prompt describes, at the very end.
