> **Build from Qwen's own plan** (planning task 134-plan-oku.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `umbrella` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['umbrella'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 134: 置く "to put; to place" (card w1421850), new scene `q-put-down3`

Card: w1421850
Model: basalt
Reviewer: local
Inspect: --loop 8

A new word card: 置く (おく), "to put; to place". This plan is in words, with **goals** in `plans/qwen/qplans/134-oku/goals.json`
and the checked blockout in `plans/qwen/qplans/134-oku/layout.json` (plan-check on it: **15 of 15 PASS**, no snap,
reach inside the arm, **no measured fault at any moment**). Read `plans/qwen/CHEATSHEET.md` first and the skills on
the `Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a man stands at the entryway where his closed umbrella stands **tip-down in its round
umbrella stand** by the wooden step. He takes it out **by the gold hooked handle**, holds it out and looks it over
while the house dog hops over to watch, then **puts it back tip-down in the stand**, lets go and stands up: it stays
there, in its place, and the loop ends with it exactly where it began. The thing everyone cares about is the umbrella
standing in its stand.

## Ideas

1. A man at the entryway lifts his closed umbrella out of its round stand by the step — by its gold hooked handle —
   holds it out and looks it over while the house dog hops over to watch, then puts it back tip-down in the stand,
   lets go and stands up: it stays there in its place. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13
   - How this answers the fresh judge, who scored the round-1 version 9 (instant 2, story 3, life 1, new 1, sense 2 —
     "a person merely doing the plain action, with an umbrella propped on a mat where it would tip over"): the flat mat
     is gone — the umbrella now stands tip-down in a proper round umbrella stand, which is where an umbrella really
     goes, so the placing reads instantly and makes sense (it can no longer tip over); the house dog waiting by the
     stand and hopping over to watch gives the moment the life the judge punished; the entryway ritual of taking the
     umbrella out, looking it over and putting it back — and the loop closing on the umbrella standing in its place —
     is a small story of its own, not just a plain action.
2. A woman sets a hot cooking pot down on a trivet on a low table, straightens up and nods while steam rises from it.
   Scores: instant 2, story 2, life 2, new 1, sense 2 = 9
3. [no person] An arcade claw machine lowers a plush toy over a prize basket, opens its claw, the toy drops in and
   stays; the claw goes back up empty. Scores: instant 2, story 3, life 2, new 3, sense 2 = 12

**Pick: idea 1**

Payoff: 5.4 s: he lowers the umbrella back into its stand and lets go of the hook; 0.4 s later his hand is back at his
side and he stands up out of his bow, and the umbrella stands tip-down in the stand from 5.4 to 8 s — the loop ends
with it exactly where it began, in its place.

Child test, one sentence: what is on screen *is* the meaning — a man takes an umbrella out of its stand, looks it over,
puts it back in its place and lets go: it stays standing there.

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-put-down3.js` is a stub: replace it with the scene `q-put-down3`, exported as `SCENES`. Start
  the file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-put-down3': VM(...)`): keep the description, list the models
  (`['guy2', 'shiba']`) and set the cost so `check-piece-costs` passes: the man and the dog are `pdc('guy2', 'shiba')`,
  the wall, the step and the stand are one draw call each, the umbrella is 3.
- Examples: `src/effects/vignettes/q-pour.js` (`grip` and `hold`), `src/effects/vignettes/q-try-hats.js` (a prop that
  moves with a hand), `plans/qwen/qplans/091-matsu/plan.md` (the shiba waiting by a bus).
- **The umbrella:** at `closed: 1` the library object comes back **leaning 55° across the view**, and upright it rests
  on its hook with the tip up. This scene stores it **tip-down, hook up** (that is how an umbrella stands in its
  stand, and how it hangs from the hand while it is taken out), so stand it up once at setup and flip it:
  ```js
  const um = OBJECTS['umbrella'](u, { closed: 1 });
  um.quaternion.premultiply(new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(-Math.SQRT1_2, 0, Math.SQRT1_2), -0.9599)); // upright
  um.rotateX(Math.PI);                            // tip down, hook up
  um.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(um);
  um.position.x -= (b.min.x + b.max.x) / 2; um.position.z -= (b.min.z + b.max.z) / 2; um.position.y -= b.min.y;
  ```
  Put it in a `THREE.Group` named `umbrella`, and move that Group by the keys below (its origin is the tip, on the
  ground). Never draw your own umbrella.
- **The hand drives and the umbrella follows.** The grip point is the straight part of the hooked handle: the
  umbrella's bottom (tip) + (−0.014, 0.52, 0.028) in u. Every frame while he holds it: `a.grip('L', gripPoint, <a direction from
  his hand to the hook>, 0.011 * u, k)` — r is the hook tube's radius, so his **palm rests against the hook's skin and
  no fist is inside it** — then place the umbrella Group at the keys' bottom position, always vertical. **Two-stage
  reach-in (this is what keeps the fist out of the canopy):** from 0.1 to 0.5 raise the hand in open air **in front of
  the furled canopy** to the waypoint (0.98, 0.56, 0.12) u — the canopy's front face is at z 0.16, so the hand never
  crosses it — then from 0.5 to 0.9 bring it back to the hook, closing the grip **above the canopy's top** (y 0.25).
  The release is one motion, 5.4 to 5.8, back to his side.
- **Alive:** right after `who.pose('Idle', t)` every frame, `who.alive(v, { loop: 8, look, lookK })` with `look` the
  umbrella's hook while he holds it and the stand while he lowers it (the `looks` windows below) and `lookK` its 0..1
  amount. Nobody stands frozen and he never stares at the learner for 1.5 s while the umbrella is moving.
- He is 0.93u tall, his arm is 0.28u and plan-check measures the hold reach at 0.27u from the shoulder: inside his
  arm, with the bow of 0.35 while he shows it. Don't move him; don't move the stand or the step.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy2` at `ADULT` height: `actor('guy2', ADULT * u)` | feet at x 0.82, z 0.14; he turns 0° → 20° → 0°, see the beats |
| the dog | `shiba` at h 0.4: `actor('shiba', 0.4 * u)` | feet at x 0.32, z 0.20, turned 55° (he watches the man); two small hops at 3.15–3.95 |
| the wall | `wall`, one box 1.30 × 0.98 × 0.05, #c8b394 | bottom middle at (0.62, 0, −0.30), behind everything |
| the step | `step`, one box 0.26 × 0.24 × 0.38, #7a5433 (a wooden entryway step) | bottom middle at (1.20, 0, −0.08); its top is at y 0.24 |
| the stand | `stand`, a round cup (lathe), #5a3d26 | bottom middle at (1.0, 0, 0.26): outer r 0.118, inner r 0.105, rim y 0.1, floor y 0.015 |
| the umbrella | `umbrella` (`umbrella.name = 'umbrella'`), the library object flipped tip-down | bottom (the tip) keyed below; the hook is at bottom + 0.52 |

The stand-in the blockout draws (for plan-check's numbers only) is 0.54 u tall: gold tip ball at the bottom, dark
shaft, a red furled-canopy bundle 0.18 u wide × 0.19 u tall just above the tip, and the long gold hook handle at the
top (tube r 0.011, curling toward the man). It is **anchored at the hook's grip point** (the tip + (−0.014, 0.52,
0.028)), so its keys place that point — (0.986, 0.535, 0.288) standing, (0.966, 0.65, 0.308) held — not the tip; the
built Group is anchored at the tip and keyed by the bottom positions in the beats below. The built library object is a
little wider (0.196 u): the stand's inner radius (0.105) fits it with room.

## Timing (loop 8 s; nothing moves while the strokes draw)

The umbrella's bottom and the grip point are the same motion seen from two ends: the grip point is the bottom +
(−0.014, 0.52, 0.028). The beats below give the built scene's bottom (tip) positions; the blockout stand-in is
anchored at the grip point and its keys place that point instead (0.986, 0.535, 0.288) → (0.966, 0.65, 0.308). A
reach eases in over 0.4 s from its window's start; the two-stage hand above eases the same way.

- 0.0 to 0.1: **Idle**, facing the learner (turn 0°), his left hand at his side. The umbrella stands tip-down in the
  stand by the step: its bottom at (1.0, 0.015, 0.26) on the stand's floor, the hook at (0.986, 0.535, 0.288).
- 0.1 to 0.5: **the hand rises in open air** in front of the furled canopy to the waypoint (0.98, 0.56, 0.12).
- 0.5 to 0.9: **the hand comes back to the hook** and the grip closes on it (above the canopy's top). The blockout
  models the hold as two chained reaches — to the hook in the stand 0.1 to 0.9, to the hold hook point
  (0.966, 0.65, 0.308) 0.9 to 5.4 — so the hand rises with the lift and holds it through the showing, then eases back
  to the side after 5.4. The built scene's grip tracks the hook exactly; the hand is on it from 0.9 to 5.4.
- 0.3 to 1.1: **the body turns** from 0° to 20° (toward the stand, +x).
- 0.9 to 1.6: **he lifts the umbrella up out of its stand**: the bottom goes from (1.0, 0.015, 0.26) to
  (0.98, 0.13, 0.28) — up 0.115, a little toward himself and forward; the tip clears the stand's rim (y 0.1) at once.
- 1.0 to 5.6: **he looks at the umbrella** (`looks` window; his face stays within 30° of it).
- 1.2 to 5.2: **the bow**: `a.bow(0.35 * inOut(v, a, 1.2, 0.4, 0.4))` — he bends a little to look at it.
- 1.6 to 4.6: **the hold**: the umbrella stands still in his hand at (0.98, 0.13, 0.28), held out by the hook, and he
  looks at it. **The dog hops over to watch**: two small hops, x 0.32 → 0.42 → 0.34 → 0.40 → 0.32 over 3.15 to 3.95.
- 4.6 to 5.4: **he lowers it back into the stand**: the bottom goes from (0.98, 0.13, 0.28) to (1.0, 0.015, 0.26):
  the tip goes onto the stand's floor, the hook stays up, the canopy bundle stays clear of the rim (r 0.09 < 0.105).
- 5.2 to 6.0: **the body turns back** from 20° to 0°.
- 5.4 to 5.8: **he lets go**: the grip opens and the hand eases back to his side.
- 5.8 to 8.0: **Idle**: the umbrella stands in the stand exactly where it was at t = 0 and his hand is at his side, so
  the loop ends where it started.

## Goals and checks

- After every change: `check_goals` with card w1421850, goals `plans/qwen/qplans/134-oku/goals.json`, loop 8.
- The reach starts at 0.1 and the grip only closes at 0.9 (two-stage hand), so hand goals start at 0.9; the touch goal
  is measured during the still hold (1.7 to 4.5), where the blockout's hand and the hook are both static.
- If "his left hand holds the umbrella by its hooked handle" FAILs, `measure` (`what: "guy2 left hand,umbrella"`) at
  2.0 and move the grip point or the radius, never the fist into the hook tube.
- If "he lifts the umbrella up out of its stand" FAILs, the bottom must rise 0.115 u (0.015 → 0.13) over 0.9 to 1.6.
- The goals file has **no `clear` goal on purpose** (see "Lint notes"): the builder must still keep the fist out of
  the hook tube and off the canopy, and the inspect report will say so if it does not.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-put-down3$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1421850 --goals plans/qwen/qplans/134-oku/goals.json --loop 8 --times 0.5,2.0,3.5,5.0,6.5
  --out plans/qwen/renders/134-oku`, then `node scripts/orbit.mjs w1421850 --times 2.0,3.5 --out
  plans/qwen/renders/134-oku.jpg`. Ask yourself: would a child see a man put his umbrella back into its stand and let
  it stay?

## Lint notes

- objects: umbrella is listed but the layout never places it with `"object"`: at `closed: 1` the library object comes
  back leaning 55° across the view and upright it rests on its hook with the tip up, which is not the pose this scene
  needs, so the blockout draws it with `make` as a tip-down stand-in (0.54 u tall, 0.18 u wide at the canopy), and the
  built scene uses `OBJECTS['umbrella'](u, { closed: 1 })` counter-rotated upright and flipped tip-down (the code
  above). The stand-in is only for plan-check's numbers: reach lengths, faults and the seat map. The library object's
  furled bundle is a little wider (0.196 u) than the stand-in's (0.18 u); the stand's inner radius (0.105) fits it.
- clear: the blockout models the hand as two chained reaches (to the hook in the stand 0.1 to 0.9, to the hold hook
  point 0.9 to 5.4), and the first reach's two-bone IK arc sags low and forward: at t+0.25 the fist passes about
  0.02 u in front of the furled canopy's front face. The plan-check scan comes back clean (the stand-in's canopy
  bundle is 0.19 u tall, so the hand crosses above it), but the margin is thin. The built scene uses the two-stage
  hand above — raise in open air in front of the canopy (waypoint (0.98, 0.56, 0.12), z 0.12 is in front of the
  canopy's front face z 0.16), then close the grip above the canopy's top — so no fist point ever enters the canopy.
  That is why goals.json leaves `clear` out: on the layout it can only be marginal, and the requirement is written
  above for the builder, where inspect measures it for real.
- big: the umbrella is a thin thing (0.18 u wide, 0.54 u tall), so from the seat it shows 12-13% of the kanji's size:
  the goal asks min 5 while he holds it (t 1.5 to 5.5), not min 15 like a broad main object.
- idle: the hold (1.6 to 4.6) is the looking beat — he bows and looks at the umbrella, the dog hops over to watch
  (3.15 to 3.95) — and plan-check's `alive` goal passes (no frozen interval outside declared rest holds).

## Commit

`置く: a man puts his closed umbrella back tip-down in its stand at the entryway (plan 134)`, then the report as the
README says.