# Plan 050: 池 "pond" (card w1421700), scene `q-pond`

Card: w1421700
Model: qwen4
Reviewer: local
Inspect: --loop 6

**The idea a child should get:** a round pond of blue water, tilted so you look into it, with a yellow duck floating on
the back left. An orange fish leaps clean out of the water in a high arc and splashes back in; rings of ripples run
across the water where it went in and where the duck bobbed. Water in a round hollow, a duck on it, a fish jumping out
of it: a child who has never seen 池 sees a pond.

## Code

- `src/effects/vignettes/q-pond.js` is the stub: replace it with the scene `q-pond`, exported as `SCENES` (the file is
  already registered through `qwen-batch.js`). Start it with a comment describing the scene beat by beat.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-pond': VM(pdc('fishOrange') + 12, ...)`). Keep the description and
  the two models; set the cost so `node scripts/check-piece-costs.mjs vignette "^q-pond$"` says 0 mismatches.
- The card still names the old placeholder: set `content/cards/w1421700.json` effect.vignette to `{ "type": "q-pond" }`.
- Read `src/effects/vignettes/h-sea.js` first: its fish (`fishOrange` in a pivot, `pose('Swim')`, an arc out of the water
  and back, a `many(DROP(...))` splash) is exactly this fish. Copy its fish idiom.
- The layout is checked with the real models and every goal PASSes on it:
  `plans/qwen/qplans/050-ike/layout.json` (goals: `plans/qwen/qplans/050-ike/goals.json`).

## The things (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | What it is |
|---|---|---|
| the pond | `pond` | one cylinder, r 0.42, h 0.06, blue #2f6fa8, tilted 30° toward the learner (`rotation.x = +30°`), its front edge resting on the ground, pivot at (0.62, 0.21, 0). The water is its top face: the surface height at depth z is `y = 0.262 − (z − 0.03) * tan 30°`. |
| the rim | `rim` | grey #8d8578 torus, r 0.42, tube 0.014, lying in the water plane (`rotation.x = -60°`), at (0.62, 0.262, 0.03). `userData.flies = true`. |
| the duck | `duck` | a made rubber duck (two yellow #ffd820 spheres and a #ff8a20 cone beak; the layout's `make` code is the exact sizes, 0.8× the duck of `chores.js`), holder at (0.45, 0.436, -0.12), turned 60°: it floats on the back left of the water, its belly a hair under the surface (the layout measures it touching). |
| the fish | the model `fishOrange` | `createModel('fishOrange', { height: 0.12 * u })` inside a pivot group; `fish.group.position.y = -0.06 * u` and `rotation.y = -Math.PI / 2`, so the pivot is the fish's middle and it swims along -x, side-on to the learner (the model's nose is +z before the turn). `pose('Swim', t)` every frame while it is out. |
| ripple1, ripple2 | same | two white #cfe8ff torus rings, tube 0.006, lying in the water plane (`rotation.x = -60°`): ripple1 at (0.88, 0.248, 0.06) where the fish goes in, ripple2 at (0.45, 0.352, -0.12) round the duck. Scale 0 while not running. `userData.flies = true` on both (a tilted ring's box dips under the water). |
| the splash | `splash` | `many(DROP(u, 0xe8f6ff), 10, 0.6)` at (0.34, 0.245, 0.06): ten drops placed with `mesh.set(i, x, y, z, k)` every frame; `userData.flies = true`; every instance at scale 0 outside 1.95-2.6. |
| the reeds | `reeds` | two green stalks with a brown head (the layout's `make` code), standing on the ground at (1.12, 0, 0.02), right of the pond. |

## Timing (loop 6 s; nothing moves while the strokes draw: `const A = acts(ctx, t, 6)`, `v = A.v < 0 ? 0 : A.v`)

- 0.0-1.0 **rest.** The duck breathes on the water: `y += 0.008 * u * sin(2πt/3)`, `rotation.z += 0.05 * sin(2πt/3 + 1)`
  (a 3 s period, so at 6 s it is exactly back where it began). Fish, ripples and splash all at scale 0.
- 1.0-1.15 **the fish grows out of the water** at (0.88, 0.38, 0.06), nose up 40°:
  `piv.scale.setScalar(min(between(v, 1.0, 1.15), 1))`.
- 1.0-2.0 **the leap**, `f = v - 1.0` over 1 s: `x = 0.88 - 0.54f`, `y = 0.38 + 0.54 * 4f(1-f)` (apex 0.92 at 1.5),
  `z = 0.06`; `piv.rotation.z = 0.7 * (2f - 1)` rad (nose up 40° leaving, level at the apex, nose down 40° diving;
  the fish swims along -x, so -z is nose up); scale 1 to 0 over 1.85-2.0 as it dives in.
  `userData.flies = true` on the fish's meshes for the whole 1.0-2.0 (the arc is in the air on purpose).
- 2.0-2.6 **the splash** at (0.34, 0.245, 0.06): the ten drops rise 0.10-0.16u and fall back, `k` a staggered bump
  (0.03 apart) that stays above 0.5 from 2.05 to 2.45 (the goal's window), every instance scale 0 again by 2.6.
- 2.0-4.2 **ripple1** runs from the entry: scale 0 to 1 over 2.0-3.2, then the material fades out over 3.2-4.2,
  scale 0 by 4.3.
- 2.6-5.2 **ripple2** runs round the duck: scale 0 to 1 over 2.6-3.6, fade 3.6-4.8, scale 0 by 5.0.
- 2.5-3.6 **the duck startles** at the splash: a quick double bob, `y += 0.018 * u * bump(v, 2.7, 0.5) +
  0.018 * u * bump(v, 3.2, 0.5)`, `rotation.z += 0.12 * bump(v, 2.7, 0.9)`; back to the breath by 3.7.
- 3.6-6.0 the water settles. At 6.0 every hidden thing is hidden and the duck's breath is where it began: the loop
  closes on its start.

Rest is 0.0-1.0 and 5.4-6.0; the action fills the rest of the loop.

## Goals and checks

`goals.json` holds 16 numbers (the pond big and its top showing, the kanji and pond visible, the duck on the water,
the fish's leap up / down / across, the splash, the pond still). All of them PASS on the checked layout. After every
change: `check_goals` with card w1421700, goals `plans/qwen/qplans/050-ike/goals.json`, loop 6. When every goal passes
and the fault list is empty: one full inspect run
(`node scripts/inspect.mjs w1421700 --goals plans/qwen/qplans/050-ike/goals.json --loop 6 --times 0.5,1.5,2.2`) and
look at it; then the orbit render. Ask yourself: would a child see water, a duck on it and a fish jumping out?

plan-lint's warnings, answered here: the splash goal asks only 1.5% because the splash is a momentary accent of ten
drops (the ripples and the leap carry the beat, and 1.5% is what the seat measures of it); the rim, the two ripple rings
and the splash are meshes lying in the water plane or in the air above it — PASSES INTO is only measured between a
model's skin and things, so a mesh can never trip it, and `flies` is set on all of them anyway so FLOATS ABOVE is
skipped. The duck's breath and startle are the layout's duck keys (a 0.008u breath on a 3 s period plus two 0.018u
startle bumps), so the loop is never idle for long. The layout's "idle from 3.7 s" is the blockout's coarse duck keys:
the built duck breathes on its 3 s period over the whole loop and ripple2 runs until 5.2 s, so no idle window that
long exists there.

Skills: animate-beats, read-from-the-seat

## Commit

`池: a fish leaps out of the pond the duck floats on (plan 050)`