# Plan 134: 置く "to put; to place" (card w1421850), new scene `q-put-down3`

Card: w1421850
Model: basalt
Reviewer: local
Inspect: --loop 8

A new word card: 置く (おく), "to put; to place". This plan is in words, with **goals** in `plans/qwen/qplans/134-oku/goals.json`
and the checked blockout in `plans/qwen/qplans/134-oku/layout.json` (the umbrella there is a rough upright stand-in of
exactly the size the built object has; see "Lint notes"). Read `plans/qwen/CHEATSHEET.md` first, and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a man comes to the entryway with his closed umbrella in his hand. He carries it over
to the round straw mat on the little wooden step by the wall, sets it down **standing upright in the middle of the
mat**, lets go and stands back: it stays there, in its place, and he nods, glad it is put away. The thing everyone
cares about is the umbrella standing on the mat.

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
and nods at it (and the umbrella rocks once and settles), and it stays on the mat from 3.0 to 5.2 s, inside the loop.

Child test, one sentence: what is on screen *is* the meaning — a man puts his umbrella into its place on the mat and
walks his hand away from it, and it stays there.

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-put-down3.js` is a stub: replace it with the scene `q-put-down3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-put-down3': VM(...)`): keep the description, list the models
  (`['guy2']`) and set the cost so `check-piece-costs` passes (the man is `pdc('guy2')`, the four shapes below are 4 dc
  each unless one is merged, the library umbrella is 3 dc).
- Examples: `src/effects/vignettes/q-pour.js` (`grip` and `hold`), `src/effects/vignettes/q-try-hats.js` (a prop that
  moves with a hand).

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | feet at x 0.72, z 0.10, facing the learner (turn 0), the whole loop |
| the wall | `wall`, one box 1.24 × 0.98 × 0.05, #c8b394 | bottom middle at (0.60, 0, −0.30), behind everything |
| the step | `step`, one box 0.28 × 0.24 × 0.40, #7a5433 (a wooden entryway step) | bottom middle at (0.98, 0, 0); its top is at y 0.24 |
| the mat | `mat`, one flat disc, radius 0.13, height 0.02, #d3ac63 (straw) | bottom at (0.98, 0.24, 0), on the step's top; its top is at y 0.26, its middle at x 0.98 |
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
- **He holds it with `grip`, never a fist in it:** the hand drives and the umbrella follows. Every frame while he
  carries it: work out the grip point (the numbers in the beats below), `a.handTo('L', gripPoint, k)` or the reach's own
  easing, then `a.grip('L', gripPoint, <a direction from his hand to the shaft>, 0.013 * u, k)` — r is the shaft's
  radius — and then place the umbrella Group with its **bottom 0.24 u below the grip point** at the grip point's x and
  z, always vertical. So the grip point is the umbrella's middle (bottom + 0.24), which is what the layout's reaches
  (`"to": "umbrella"`) aim at, and the hand goal measures the palm against the shaft's skin.
- **Alive:** right after `who.pose('Idle', t)` every frame, `who.alive(v, { loop: 8, look, lookK })` with `look` the
  world point he is looking at (the umbrella while he carries it, the mat while he lowers it, the umbrella again after
  he lets go — the `looks` windows below) and `lookK` its 0..1 amount; nobody stands frozen and he never stares at the
  learner for 1.5 s while the umbrella is moving.
- He is 0.9u tall and an arm is about 0.27u: everything he touches is inside that from where he stands (0.72, 0, 0.10),
  with the bow of 0.22 while he sets it down. Don't move him; don't move the step.

## Timing (loop 8 s; nothing moves while the strokes draw)

Grip point = the umbrella's bottom + 0.24, so the two lists below are the same motion seen from the hand and from the
umbrella. A reach eases in over 0.4 s from its window's start and out after it ends.

- 0.0 to 0.9: **Idle**, facing the learner, the closed umbrella hanging from his left hand at his side: its bottom at
  (0.83, 0.30, 0.12), so the grip point is (0.83, 0.54, 0.12) — the layout's reach window 0.0 to 0.9. He **looks at
  the umbrella** (`looks` 0.0 to 0.9).
- 0.9 to 2.3: **he carries it out over the step**: his body turns from 0° to 30° (toward the step, +x) between 0.9 and
  1.7, and the grip point goes from (0.83, 0.54, 0.12) to (0.98, 0.58, 0.00) — the umbrella's bottom from
  (0.83, 0.30, 0.12) to (0.98, 0.34, 0.00), lifted a little as it travels. The reach window is 0.9 to 3.0, so the hand
  is on the shaft from 1.3 on and holds it the whole way. He **looks at the mat** from 1.0 to 2.8.
- 1.7 to 3.2: **the bow**: `a.bow(0.22 * inOut(v, a, 1.7, 0.6, 0.6))` — he bends a little to reach the mat.
- 2.3 to 2.7: **he lowers it onto the mat**: the grip point goes down to (0.98, 0.49, 0.00) and the umbrella's bottom
  to **(0.98, 0.25, 0.00)** by 2.7: 0.01 u into the mat's top so it rests on it, in the middle of it. The umbrella is
  vertical the whole way.
- 2.7 to 3.0: **he lets go**: the reach window ends at 3.0 and eases out; his hand comes back to his side.
- 3.0 to 3.5: **the payoff**: the umbrella stands on the mat and rocks once about its own y and z by about 3°, back to
  vertical (a smooth `bump(v, 3.0, 0.5)`), and 0.3 s later he straightens up out of the bow and **nods** at it.
- 3.5 to 4.6: he stands straight and **looks at the umbrella** (`looks` 3.4 to 5.0), nodding once more; the umbrella
  does not move at all from 2.9 to 4.4.
- 4.6 to 8.0: **he takes it up again** so the loop closes, and keeps holding it: the reach window is 4.6 to 8.0 (the
  hand is on the shaft from 5.0, so the umbrella never hangs in the air). The umbrella's bottom goes from
  (0.98, 0.25, 0.00) to (0.98, 0.34, 0.00) by 5.8 and back to (0.83, 0.30, 0.12) by 6.6, still vertical; his body
  turns back from 30° to 0° between 5.4 and 6.4.
- 6.6 to 8.0: **Idle**, the umbrella at his side exactly where it was at t = 0 and his hand still on its shaft (the
  reach runs to the end of the loop), so the loop ends where it started.

## Goals and checks

- After every change: `check_goals` with card w1421850, goals `plans/qwen/qplans/134-oku/goals.json`, loop 8.
- The reach windows are the numbers above: a hand goal starts 0.4 s after its reach starts.
- If "his left hand holds the umbrella's shaft" FAILs, `measure` (`what: "guy2 left hand,umbrella"`) at 2.0 and move
  the grip point or the radius, never the fist into the shaft.
- If "the umbrella rests on the mat" FAILs, its bottom is off the mat's top (0.26): keep all bobbing under 0.025u and
  start it 0.01u in (y 0.25).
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
- rests: the umbrella's 0.012 u rock at 3.0 to 3.5 is the deliberate settle after he lets go — the payoff — and it is
  inside the 0.025 u a resting thing may bob; it starts 0.01 u into the mat's top, so the gap stays under 0.02 u.

## Commit

`置く: a man puts his closed umbrella upright on its mat at the entryway (plan 134)`, then the report as the README says.