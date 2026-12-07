# Plan 134: 置く "to put; to place" (card w1421850), new scene `q-put-down3`

Card: w1421850
Model: basalt
Reviewer: local
Inspect: --loop 8

A new word card: 置く (おく), "to put; to place". This plan is in words, with **goals** in `plans/qwen/qplans/134-oku/goals.json`
and the checked blockout in `plans/qwen/qplans/134-oku/layout.json` (plan-check on it: **15 of 15 PASS**, no snap, no
reach too far; the one fault it lists is explained under "Lint notes"). Read `plans/qwen/CHEATSHEET.md` first and the
skills on the `Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a man stands at the entryway with his closed umbrella in his hand. He carries it over
to the round straw mat on the little wooden step by the wall, sets it down **standing upright in the middle of the
mat**, lets go and stands back: it stays there, in its place, and he looks at it and nods. The thing everyone cares
about is the umbrella standing on the mat.

## Ideas

1. A man at the entryway carries his closed umbrella over and sets it upright on the straw mat on the low step by the
   wall, lets go, stands back and nods; it stays standing in the middle of the mat. Scores: instant 3, story 2, life 2,
   new 3, sense 3 = 13
2. A woman sets a hot cooking pot down on a trivet on a low table, straightens up and nods while steam rises from it.
   Scores: instant 3, story 1, life 1, new 1, sense 3 = 9
3. [no person] An arcade claw machine lowers a plush toy over a prize basket, opens its claw, the toy drops in and
   stays; the claw goes back up empty. Scores: instant 2, story 2, life 1, new 3, sense 1 = 9

**Pick: idea 1**

Payoff: 3.0 s: his hand lets go of the shaft and the umbrella stands there on the mat; 0.3 s later he straightens up
out of his bow and nods at it (and the umbrella rocks once and settles), and it stays on the mat from 3.0 to 5.2 s,
well inside the loop.

Child test, one sentence: what is on screen *is* the meaning — a man puts his umbrella into its place on the mat, takes
his hand away from it, and it stays there standing.

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-put-down3.js` is a stub: replace it with the scene `q-put-down3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-put-down3': VM(...)`): keep the description, list the models
  (`['guy2']`) and set the cost so `check-piece-costs` passes (the man is `pdc('guy2')`, the wall, the step and the mat
  are one draw call each, the library umbrella is 3).
- Examples: `src/effects/vignettes/q-pour.js` (`grip` and `hold`), `src/effects/vignettes/q-try-hats.js` (a prop that
  moves with a hand).

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | feet at x 0.72, z 0.10; he turns 0° → 35° → 60° → 0°, see the beats |
| the wall | `wall`, one box 1.30 × 0.98 × 0.05, #c8b394 | bottom middle at (0.62, 0, −0.30), behind everything |
| the step | `step`, one box 0.26 × 0.24 × 0.38, #7a5433 (a wooden entryway step) | bottom middle at (1.06, 0, 0); its top is at y 0.24 |
| the mat | `mat`, one flat disc, radius 0.11, height 0.02, #d3ac63 (straw) | bottom at (1.06, 0.24, 0), on the step's top; its top is at y 0.26, its middle at x 1.06 |
| the umbrella | `umbrella` (`umbrella.name = 'umbrella'`), the library object | `OBJECTS['umbrella'](u, { closed: 1 })`, stood upright, see below |

- **The umbrella, upright:** at `closed: 1` the library object comes back **leaning 55° across the view** (it is built
  to read that way on its own), so stand it up once at setup and never again:
  ```js
  const um = OBJECTS['umbrella'](u, { closed: 1 });
  um.quaternion.premultiply(new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(-Math.SQRT1_2, 0, Math.SQRT1_2), -0.9599));
  um.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(um);
  um.position.x -= (b.min.x + b.max.x) / 2; um.position.z -= (b.min.z + b.max.z) / 2; um.position.y -= b.min.y;
  ```
  (measured: upright it is 0.196 × 0.482 × 0.196 u, resting on y = 0 at its gold hook, shaft up, tip ball on top). Put
  it in a `THREE.Group` named `umbrella`, and move that Group by the keys below. Never draw your own umbrella.
- **The hand drives and the umbrella follows.** Every frame while he carries it: work out the grip point (the numbers
  in the beats), then `a.grip('L', gripPoint, <a direction from his hand to the shaft>, 0.013 * u, k)` — r is the
  shaft's radius, so his **palm rests against the shaft's skin and no fist is inside it** — and then place the
  umbrella Group with its **bottom 0.24 u below the grip point**, at the grip point's x and z, always vertical. The
  grip point is the umbrella's middle (bottom + 0.24), which is what the blockout's reaches (`"to": "umbrella"`) aim
  at, so the `touches` goal measures the palm against the shaft.
- **Alive:** right after `who.pose('Idle', t)` every frame, `who.alive(v, { loop: 8, look, lookK })` with `look` the
  world point he is looking at (the umbrella while he carries it, the mat while he lowers it, the umbrella again after
  he lets go — the `looks` windows below) and `lookK` its 0..1 amount. Nobody stands frozen and he never stares at the
  learner for 1.5 s while the umbrella is moving.
- He is 0.93u tall, his arm is 0.28u and plan-check measures every reach below at 0.11-0.26u from the shoulder: all
  inside his arm, with the bow of 0.22 while he sets it down. Don't move him; don't move the step.

## Timing (loop 8 s; nothing moves while the strokes draw)

Grip point = the umbrella's bottom + 0.24, so the two lists below are the same motion seen from the hand and from the
umbrella. A reach eases in over 0.4 s from its window's start and out after it ends.

- 0.0 to 0.9: **Idle**, facing the learner (turn 0°), the closed umbrella hanging from his left hand at his side: its
  bottom at (0.84, 0.30, 0.12), so the grip point is (0.84, 0.54, 0.12). Reach window 0.0 to 0.9. He **looks at the
  umbrella** (`looks` 0.0 to 0.9).
- 0.9 to 2.3: **he carries it out over the step**: his body turns from 0° to 35° between 0.9 and 1.7 (toward the step,
  +x), and the grip point goes from (0.84, 0.54, 0.12) to (1.06, 0.58, 0.00) — the umbrella's bottom from
  (0.84, 0.30, 0.12) to (1.06, 0.34, 0.00), lifted a little as it travels. The reach window is 0.9 to 3.0, so the hand
  is on the shaft from 1.3 on and holds it the whole way. He **looks at the mat** from 1.0 to 2.8.
- 1.7 to 3.2: **the bow**: `a.bow(0.22 * inOut(v, a, 1.7, 0.6, 0.6))` — he bends a little to reach the mat.
- 2.3 to 2.7: **he lowers it onto the mat**: the grip point goes down to (1.06, 0.51, 0.00) and the umbrella's bottom
  to **(1.06, 0.27, 0.00)** by 2.7: 0.01 u above the mat's top (y 0.26) so it rests on it without any mesh overlapping,
  in the middle of it. The umbrella is vertical the whole way.
- 2.7 to 3.0: **he lets go**: the reach window ends at 3.0 and eases out; his hand comes back to his side.
- 3.0 to 5.2: **the payoff**: he turns his body on to the step (60° by 3.0), the umbrella stands on the mat and rocks
  once about its own y and z by about 3°, back to vertical (`bump(v, 3.0, 0.5)`), and 0.3 s later he straightens up out
  of the bow and **nods** at it. He **looks at the umbrella** (`looks` 3.4 to 5.0); the umbrella does not move at all
  from 2.9 to 4.4.
- 4.6 to 8.0: **he takes it up again** so the loop closes, and keeps holding it: the reach window is 4.6 to 8.0 (the
  hand is on the shaft from 5.0, so the umbrella never hangs in the air). The umbrella's bottom goes from
  (1.06, 0.27, 0.00) to (1.06, 0.34, 0.00) by 5.8 and back to (0.84, 0.30, 0.12) by 6.6, still vertical; his body turns
  back from 60° to 0° between 5.2 and 6.4.
- 6.6 to 8.0: **Idle**, the umbrella at his side exactly where it was at t = 0 and his hand still on its shaft (the
  reach runs to the end of the loop), so the loop ends where it started.

## Goals and checks

- After every change: `check_goals` with card w1421850, goals `plans/qwen/qplans/134-oku/goals.json`, loop 8.
- The reach windows are the numbers above: a hand goal starts 0.4 s after its reach starts.
- If "his left hand holds the umbrella's shaft" FAILs, `measure` (`what: "guy2 left hand,umbrella"`) at 2.0 and move
  the grip point or the radius, never the fist into the shaft.
- If "the umbrella rests on the mat" FAILs, its bottom is off the mat's top (0.26): keep all bobbing under 0.025u.
- The goals file has **no `clear` goal on purpose** (see "Lint notes"): the builder must still keep the fist out of the
  shaft, and the inspect report will say so ("its own: the hand is inside what it holds") if it does not.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-put-down3$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1421850 --goals plans/qwen/qplans/134-oku/goals.json --loop 8 --times 0.5,2.0,2.8,4.0,6.0
  --out plans/qwen/renders/134-oku`, then `node scripts/orbit.mjs w1421850 --times 2.0,4.0 --out
  plans/qwen/renders/134-oku.jpg`. Ask yourself: would a child see a man put his umbrella into its place and let it stay?

## Lint notes

- objects: umbrella is listed but the layout never places it with `"object"`: at `closed: 1` the library object comes
  back leaning 55° across the view, which is not the pose this scene needs, so the blockout draws it with `make` as an
  upright stand-in of exactly the upright object's measured size (0.196 × 0.482 × 0.196 u, resting at y = 0), and the
  built scene uses `OBJECTS['umbrella'](u, { closed: 1 })` counter-rotated upright (the code above). The stand-in is
  only for plan-check's numbers: reach lengths, faults and the seat map.
- clear: the blockout's only fault, `guy2 PASSES INTO umbrella` with 6-12 fist points around the shaft, is an artifact
  of the blockout: a reach aims the fist's centre at a point (there is no palm there), while the built scene calls
  `a.grip(..., 0.013 * u, k)` so the palm rests on the shaft's skin. That is why the goals file leaves `clear` out:
  on the layout it can only fail, and the requirement is written above for the builder, where inspect measures it for
  real.
- rests: the umbrella's 0.012 u rock at 3.0 to 3.5 is the deliberate settle after he lets go — the payoff — inside the
  0.025 u a resting thing may bob, and it stands 0.01 u above the mat's top, so the gap stays under the 0.02 u the goal
  allows.
- big: the umbrella is a thin thing (0.196 u wide, 0.482 tall), so from the seat it shows 5-6% of the kanji's size: the
  goal asks min 5 while it stands on the mat (t 2.8 to 6), not min 15 like a broad main object.

## Commit

`置く: a man puts his closed umbrella upright on its mat at the entryway (plan 134)`, then the report as the README says.