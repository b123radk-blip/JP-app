> **Build from Qwen's own plan** (planning task 207-plan-snow.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `snow-tray` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['snow-tray'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/207b-snow-build.layout.json
Wait: 207b-snow-build-obj-snow-tray.md
Blind: q-\w+-qp\.js
Reviewer: local
Model: glimmer-basalt-mix
Card: w1386500
# Plan 207: 雪 "snow; snowfall" (card w1386500), new scene `q-snow`

Inspect: --loop 8

A new card. The word 雪 (ゆき) means **snow; snowfall**. A child who has never seen the word must get it from the
scene alone, at a glance, from the learner's seat. The scene plays to the right of the word; the word stays in view.
This plan is in words, with **goals** in `plans/qwen/qplans/207-snow/goals.json`, the **blockout** in
`plans/qwen/qplans/207-snow/layout.json` and the **object** (the tray) in `plans/qwen/qplans/207-snow/objects.json`.
Read `plans/qwen/CHEATSHEET.md` first. You write the code; the plan gives the numbers.

## Ideas
1. A person walks along a path in a plain coat as the sky darkens and the first white flakes drift down. The flakes thicken and settle on the shoulders, scarf, and path until everything nearby wears a soft white covering. Last seen is the path and the person's shoulders buried under a thick, still-falling layer of white flakes. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A bare tree and a low fence stand alone in an empty yard under a darkening sky. White flakes begin as a few specks, then pour down until the bare branches and fence rails pile up with white. Last seen is the yard under a deep, still-growing blanket of white flakes, with every branch outlined in white. Scores: instant 3, story 2, life 1, new 3, sense 3 = 12
3. A person holds a shallow, empty tray out flat and waits, looking up as the first white flakes drift past. The flakes keep coming and slowly heap up in the tray while the person holds it steady and watches it fill. Last seen is the tray heaped high with white flakes, held up for all to see. Scores: instant 2, story 3, life 2, new 3, sense 3 = 13

**Pick: idea 3**

Settled: idea 3 (tested on a fresh model before the plan)

**The idea a child should get:** a girl holds a shallow tray out flat in front of her and **white flakes keep
falling into it until it is heaped high** — snow falling, caught and piled up where everyone can see it. The tray is
the meaning: flakes go in at the top, a white heap grows in the tray, and the last thing seen is the full tray.

Payoff: 5.5: the tray is heaped high with white flakes (the heap has grown through the loop), she holds it steady and
looks at it. The heap stays full 5.5 to 6.0 (0.5 s), then shrinks back as the loop closes.

Child test, one sentence: what is on screen *is* the meaning — white flakes fall from above into a tray held out in
front of her, and the tray heaps up with snow.

**Verb:** none of the verb templates (sweep, hand-over, wear-face, wear-head, unlock-open, leap, eat-drink) fits
holding a tray while snow falls into it, so no `Verb:` line and no template goals to copy.

## Code

- `src/effects/vignettes/q-snow.js` is a stub: replace it with the scene `q-snow`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-snow': VM(...)`). Keep the description and models
  (`['gal2', 'snow-tray']`); set the cost so the cost check passes (`pdc('gal2')` + the tray's 2 draw calls + 1 for the
  heap + 1 for the flakes pool).
- The backdrop is already `sky:snow` on the card; add nothing behind it.
- Examples: `src/effects/vignettes/q-pour.js` (`grip`, `hold`, `alive`), `plans/qwen/qplans/069-abiru/layout.json`
  (a `many()` pool of falling drops), and the blockout in `plans/qwen/qplans/207-snow/layout.json` for the exact
  numbers. Skills: `hold-a-prop`, `pose-a-person`, `animate-beats`.

## The people and the tray (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`) | feet at x 0.604, z 0.142, facing the learner, always on the floor |
| the tray | `tray` (the object in `objects.json`; `group.name = 'tray'`), light wood, open and empty | bottom middle at x 0.7, y 0.535, z 0.26, tilted 40° toward the learner, held out to the side in front of her |
| the snow heap | `snow-heap` | inside the tray, growing from its bottom |
| the flakes | `flakes` (`many()` pool of white balls, r 0.011u) | falling over the tray, x 0.58–0.82, z 0.20–0.32, y 0.62–1.12 |

- **The tray is the object task's work, never drawn here:** `OBJECTS['snow-tray'](u * 1.3)` in a `THREE.Group`
  named `tray`; the group moves as the layout's keys say (a key's y is the tray's **bottom**). Shown at 1.3× its
  real size (the reason is in `objects.json`), tilted 40° toward the learner.
- **She holds it by its two rims, never inside it:** `a.grip('L', ...)` and `a.grip('R', ...)` on the tray's left and
  right rim edges (layout hand points L [0.59, 0.54, 0.27], R [0.81, 0.54, 0.27]), palm against the rim, r 0.015u,
  from 0.4 to 7.6 (the hands ease back to her sides 7.6 to 8.0, so the loop closes; the heap shrinks back while she still holds it). Place the tray yourself every frame from the layout keys (position [0.7, 0.535, 0.26], pitch
  40°; it does not move), never with a fist inside it. Note: her right arm is nearly straight at this reach — do
  not move the tray further right or forward.
- **The heap grows in the tray:** one white dome (flattened sphere, wider along x than z), origin at its bottom,
  following the tray's 40° tilt. Scale it from 0 at 0.8 to 1.3 at 5.5 (its top reaching about 0.06u above the
  tray's rim, and its half-width never past 0.085u, inside the rim edges at ±0.11), hold to 6.0, then shrink back
  to 0 by 7.6, so the loop closes. Keep the heap's bottom on the tray's inside floor.
- **The flakes fall, spread over the tray:** a `many()` pool of about 24 white balls (r 0.011u, `userData.flies`
  via `flies()`). Every frame, each flake falls from y 1.12 to the heap's current top over its own fixed phase
  (deterministic `rand(i, k)`, loop length 2.4 s per flake so every flake lands and restarts inside the loop),
  drifting slightly in x/z but staying over the tray (x 0.58–0.82, z 0.20–0.32). Keep every flake above y 0.62
  until it lands on the heap, so none falls through her head or body.
- **Alive and looking:** `gal2.pose('Idle', t)` first, then `a.alive(v, { loop: 8, look: toWorld(trayMid),
  lookK: 1 })` from 0.4 to 6.4 — she looks at the tray filling. She never leaves the floor, never raises the tray
  toward her face; the tray stays at y 0.545 the whole loop.
- Every frame, right after `pose()`: `a.alive(v, { loop: 8, look: toWorld(trayMid), lookK: 1 })` (0.4 to 6.4),
  then the grips.
- Imports line: `const { L, W, toWorld } = places(stage, group)` (`./helpers.js`); `OBJECTS` from
  `../pieces/objects/index.js`; `many`, `flies` from `../pieces/kit-things.js`; `between`, `bump`, `inOut`, `rand`
  from `./timeline.js` / `./helpers.js` as in `q-pour.js`.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 0.4: `Idle`, tray held out at [0.7, 0.535, 0.26], pitch 40° (hands ease in over 0.4 s), heap at 0, flakes already falling.
- 0.4 to 5.5: she holds the tray steady, both grips on the rims; flakes fall into it; the heap grows 0 → 1.3.
- 5.5 to 6.0: **payoff** — the tray is heaped high with white, held up for all to see; she looks at it.
- 6.0 to 7.6: the heap shrinks back to 0 (the snow blows off) while she still holds the tray by its rims;
  hands ease back to her sides 7.6 to 8.0, `Idle` so the loop ends where it started. The tray itself never moves in the loop.

## Goals and checks

- After every change: `check_goals` with card w1386500, goals `plans/qwen/qplans/207-snow/goals.json`, loop 8.
- The hand goals measure skin to tray surface: if one FAILs, `measure` the hand and the tray at the failing moment
  and move the grip point out to the rim (not into the tray).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-snow$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1386500 --goals plans/qwen/qplans/207-snow/goals.json --loop 8 --times 0.5,2,4.5,6.0
  --out plans/qwen/renders/207-snow`. Then the orbit render: `node scripts/orbit.mjs w1386500 --times 2,4.5,6.0
  --out plans/qwen/renders/207-snow.jpg`. Ask yourself: would a child see snow falling and heaping up in a tray?

## Lint notes

- idle: the layout's pool is static, but in the built scene the flakes fall continuously (each flake on its own 2.4 s phase) and the heap grows steadily 1 to 5.5, so the learner never sees a still scene; the only true rest is the 0.4 s hand ease-in.

## Commit

`雪: girl holds a tray as snow falls and heaps up in it (plan 207)`, then the report as the README says. Paste the
last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.

## Notes from the snow-tray check

- "it is open and shallow" does not show from the card view, only three-quarter / from above. If the scene depends on it, turn or tilt the snow-tray so that side faces the learner.
- "has what a real one doesn't: thin dark vertical dividers dividing the front into about five compartments" is not right on it yet: don't build the action on that part.
- "has what a real one doesn't: protruding lower base/lip like a thin shelf under the main rim" is not right on it yet: don't build the action on that part.
- "missing: four low upright walls around the bottom" is not right on it yet: don't build the action on that part.

## Notes from the real objects

The plan was measured with plain boxes. With the real objects in their places these goals miss; move, turn or scale
things a little so the built scene meets them:

- the learner sees the tray (t+1 to t+6.4): fails at 3 of 25 moments; t+1: 54% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair), snow-heap; t+1.25: 55% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair), snow-heap; t+1.5: 56% shows in the picture (needs ≥ 60); covered by gal2 (own body: hand, arm or hair), snow-heap
