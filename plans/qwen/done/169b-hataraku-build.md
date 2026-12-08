# Report: 169b-hataraku-build.md — 働く "to work" (card w1451150), scene `q-work`

Built plan 169 exactly as written: a workman (`worker`, `ADULT * u`) stands right of 働く at the plan's place
(`B.maxX + 0.82 u`, turned −75°, facing the crate), nails a library `crate` shut on a bench with a 0.3-scale kit hammer,
then stops, sets the hammer down, wipes his brow, and comes back to seat the nails with light taps. Loop 8 s.

## What I changed

- `src/effects/vignettes/q-work.js`: the stub replaced with the scene, one line per beat at the top (three blows at
  1.3 / 1.92 / 2.48 with the lid held and a dust puff each, the hammer set down 2.9-3.7, the break and the brow wipe
  3.3-5.5 with the hammer lying on the bench, the hammer returned 5.1-7.3, two light taps 5.2-6.8, the loop closing on
  the pose it started in — `who.alive(pre ? 0 : v, ...)` so the strokes finishing does not snap the pose).
  - the bench as a `solidProp` box at the plan's place, the crate `OBJECTS['crate'](u)` nailed on it (no keys at all —
    it never moves), three named nails (`nail1..3`) at the plan's x 0.69 / 0.66 / 0.63 that sink a little per blow and
    come back for the wrap, two kit `burst` puffs named and `flies`-marked at the blow and the tap;
  - the hammer: `hammer(0.3 * u)` in a group named `hammer`, its place and pitch every frame from the plan's key list
    (a pure function of `v`), the right hand gripping the handle the whole loop and the left hand on the crate lid
    0-2.4 / 5-8, on the brow 3.3-4.6, and the gazes at the crate inside each hold;
  - everything measured in u against the kanji's frame; `stage.u`, `stage.box` only.
- `src/effects/vcat-qw.js`: the stub line is now
  `'q-work': VM(pdc('worker') + 8, '働く (worker): a workman nails a crate shut on a bench, then stops to set the hammer down and wipe his brow', ['worker'])`,
  with the dc comment above it (the worker 6, bench / crate / hammer / 3 nails / 2 dust = 8 more → the plan's 14).

Deviations from the plan's literal numbers (each one fixed a measured fault; see Checks and Inspection):

1. **`G` comes from `../pieces/shape-kit.js`, not `../pieces/kit-rig.js`.** The plan's import list puts `G, solidProp`
   in kit-rig.js; kit-rig exports `solidProp` but not `G`, and the first build crashed on it. `solidProp` stays from
   kit-rig.js, `G` from shape-kit.js, everything else as the plan lists it.
2. **The grip radius: `r = 0` with a 0.004 u `GRIP_OFF`, not the plan's `0.012 * u`.** With 0.012 the fist swallowed
   part of the hammer at rest and during the break (6 skin points inside the hammer mesh near FistR, t+4-5) and the
   touch goals measured 0.037-0.045 u of skin to surface (needs ≤ 0.015). With r = 0 the palm rests against the
   handle: the touch goals pass at 0.007-0.015 u, and the whole-loop fault scan is clean. `GRIP_OFF = (0, 0, 0.004)`
   puts the wrist twist's fist a little toward the viewer, which is where the palm lands on the handle.
3. **The lid hold moved 0.05 u toward the viewer: `(0.66, 0.50, 0.22)` instead of the plan's `(0.66, 0.50, 0.17)`.**
   At z 0.17 the steadying fist sat inside the hammer head's swing depth (the head spans z 0.08-0.14 at the nails;
   the twisted fist's corners reached z 0.14): 4 skin points inside the hammer at t+1.32, t+1.94 and t+6.9 with the
   plan's numbers. At z 0.22 the palm rests on the crate's front face (front at z 0.195), 0.055 u clear of the head's
   swing in depth, and the fault moments drop from three to two. The left touch still passes (0.013 u, needs ≤ 0.03).
   Tried and rejected first: x 0.45 (the arm's reach is ~0.275 u from the shoulder — measured, the hand stops short
   at (0.62, 0.51, 0.14), right on the nail line, and the fault got worse), y 0.42 and (0.45, 0.38, 0.22) (the
   stopping fist lands inside the crate's front face, 23-47 skin points). The plan's own note at line 137 says the
   hold is "away from the strike line": in x it is (the nails are at 0.63-0.69 and the head 0.06 wide), in z it was
   not.
4. **The nails' names are literals** (`['nail1', 'nail2', 'nail3'][i]`) so `scene-lint` rule 8 finds them; `'nail' +
   (i + 1)` read as dynamic and warned about the goals' `nail1`.

## Where I left the plan, and why

Only the four deviations above. Every beat time, key, window, gaze, the worker's place and turn, the nail x's, the
bench and crate places, the hammer's 0.3 scale and the blow pitches are the plan's numbers.

## Checks (the real last lines of each)

- `node --check` on both changed files: prints nothing (SYNTAX-OK).
- `npm test`: `ℹ tests 91 / ℹ pass 90 / ℹ fail 0` (1 skipped: needs ffmpeg),
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-work$"`: `751 recipes, 0 cost mismatches`.
- `node scripts/scene-lint.mjs w1451150`: `## Code check: src/effects/vignettes/q-work.js (scene q-work): 0 errors, 0 warnings`.
- `check_goals` with `plans/qwen/goals/169b-hataraku-build.json`, loop 8: **All checks: 22 of 22 PASS**,
  `## The whole loop, every 0.5 s from t+0 to t+7.5: no measured faults at any moment`,
  `## Snaps: none: everything moves smoothly, through the wrap and the strokes finishing`;
  motion goals 14 of 14 PASS (the three blow goals, the crate still between blows, the hammer resting in the break,
  the brow wipe up 0.36 u, the two gaze goals at 21° and 17° off the crate), seat goals 4 of 4 PASS
  (crate 91% shows; right hand 0.007 u to the hammer before the first blow, touching at the end; left hand 0.013 u
  to the crate).
- `motion` (loop 8): `Snaps: none`; `Motion goals: 6 of 6 PASS`. The beat timeline against the plan's table:
  hammer out-and-back t+0.1-2.7 (the three blows, 131° of pitch), down t+2.9-3.7 (set on the bench), up t+5.1-7.3
  (returned); left hand on the lid until t+2.17, brow t+3.3-5.53 (up 0.26, back 0.24), lid again t+6.2-7.93 — the
  plan's windows, each with its ease.
- `seat` at 0.5 / 1.32 / 4.2: the kanji 100% visible and never covered; the worker 102-105% of the kanji's height and
  0.91-0.97 kanji widths right of it; the crate 90-92% of itself shows (the bench covers its lower 9 rays, the story);
  the right hand 0.009-0.015 u to the hammer and touching at the break; the left hand 0.013 u to the crate while it
  holds and 0.197 u while it wipes the brow (t+4.2, as planned). The worker's eyes show 0-9% at t+0.5-1.32 because he
  is bent over the crate looking down at it (his own arm and hair cross 23 of 25 rays); 51% at t+4.2 standing up. No
  goal asks for his eyes; the two gaze goals pass on face angle.
- `node scripts/inspect.mjs w1451150 --goals ... --loop 8 --times 0.5,1.32,1.94,2.5,4.2,6.9 --out
  plans/qwen/renders/169-hataraku`: `## Goals: 3 of 4 PASS` with the one FAIL pasted in Inspection below;
  `## The whole loop, every 0.5 s: no measured faults at any moment`; both the bench and the crate rest on the ground
  line through the worker, the hammer is carried by the worker, no body passes into the bench or the crate.
- `node scripts/orbit.mjs w1451150 --times 1.32,3.8 --out plans/qwen/renders/169-hataraku.jpg`: rendered (six angles
  at each of the two moments). The inspect sheet stays in `plans/qwen/renders/169-hataraku/` (untracked, like 168b's).

## What I see in the render (each of the six views, one line each, and any fault left)

- front: t+1.32 the workman bent over the crate mid-blow with the hammer at the lid; t+3.8 he stands upright with the
  hammer set down — the scene sits right of 働く and never covers it. Clean.
- right side: t+1.32 the worker seen from behind his bench side, body clear of the crate; t+3.8 he stands with the
  crate in front of him — clean.
- top: t+1.32 his head over the lid with the hammer across it; t+3.8 his head beside the crate, the hammer lying on
  the bench — clean.
- back-left: t+1.32 leaning over the crate, hammer at the lid; t+3.8 upright, hammer set down at his side — clean.
- front-right: t+1.32 働く, the crate on the bench and the worker leaning on it with the hammer; t+3.8 he stands and
  the hammer lies on the bench beyond the crate — clean, and the kanji reads beside the scene.
- low front: t+1.32 the worker bent over the crate, the hammer head at the lid; t+3.8 standing upright — clean.

The one thing the renders show that the numbers also show: at the two blow moments the gripping fist wraps the
handle so close that four of its skin points sit inside the hammer mesh (Inspection below). Nothing floats, nothing
is sunk, the feet are on the ground line, and the story reads in every view: a man nailing a crate, stopping, wiping
his brow.

## Inspection (the POSSIBLE FAULTS lines of the last run, and what is left)

The last full run's faults sheet lists the same line at its two worst moments:

- T1 model worker PASSES INTO T4 mesh grey/brown #8a94a4/#a8703c: 4 skin points inside it, near the bones FistR
  (fault 1 at t+1.32, fault 2 at t+1.94 — the two blow moments; t+6.9's fault is gone with the lid-hold fix)

What it is: the right fist gripping the hammer's handle while the hammer is vertical in the blow. The handle is
0.0105 u around and the fist is a flat paddle, so the grip's corners wrap the cylinder; four skin points of the
gripping hand sit inside the mesh the hand is holding. inspect's own header allows this ("a hand resting ON a thing
may show a few points"), the plan's touch goals ask for exactly this grip (≤ 0.015 u of skin to surface), and both
loop scans agree it is not a real penetration: `check_goals`' 17 moments and the whole-loop 0.5 s scan both say
"no measured faults at any moment", and the goal runner `check_goals` reports 22 of 22 PASS.

What I tried on it (all measured, all worse, all reverted — the plan's two-try budget on this goal is spent):
grip `r = 0.012` (the plan's number): the touch goals fail at 0.037-0.045 u and the fist swallowed the hammer at
rest; `GRIP_OFF` y +0.015 (fist up the handle, away from the head at the blow): the end touch fails at 0.018 u;
the grip point shifted 0.015 u toward the butt along the handle's own axis at any pitch: the first touch fails at
0.020-0.023 u; the lid hold at x 0.45: the arm stops short of its ~0.275 u reach and the fist lands on the nail
line (measured at (0.62, 0.51, 0.14)), which added faults instead of removing them.

So the goal line stands as the run prints it — `FAIL nothing passes through the worker: fails at t+1.32, t+1.94 of
21 moments; t+1.32: model worker PASSES INTO mesh grey/brown #8a94a4/#a8703c: 4 skin points inside it, near the
bones FistR` — and I am not calling it met. What is left for Opus: the kit's gripping fist on a 0.0105 u handle has
no radius that keeps both the touch goals (≤ 0.015 u) and the mesh scan (0 skin points inside) happy at the same
time; a grip that places the palm tangent to a cylinder of the handle's radius, or a blow pose that keeps the fist
off the head's sweep, would clear it.