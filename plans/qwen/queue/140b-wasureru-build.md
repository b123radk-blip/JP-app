> **Build from Qwen's own plan** (planning task 140-plan-wasureru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `bench`, `bag3` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['bench'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 140: 忘れる "to forget; to leave carelessly" (card w1519210), new scene `q-forget`

Card: w1519210
Model: basalt
Reviewer: local
Inspect: --loop 10

A new word card: 忘れる (わすれる), "to forget; to leave carelessly". This plan is in words, with **goals** in
`plans/qwen/qplans/140-wasureru/goals.json`, the checked blockout in `plans/qwen/qplans/140-wasureru/layout.json` and the
objects in `plans/qwen/qplans/140-wasureru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers. The layout is measured with the real models and the
real library objects by `plan_check` (its last Goals line is pasted under "Goals and checks"); the two picture questions
are checked once built.

**Round 2 (rework).** An idea judge saw the first draft and gave it sense 1: *"Putting the bag back after retrieving it
destroys the payoff and contradicts why she returned."* It was right — nobody puts a thing back that they came for. The
story is changed, not patched: she **arrives carrying** the bag, sets it down, walks off without it, notices, comes back
and **walks off with it in her arms**. Nothing is put back, so the loop's ending is the beginning (bag in her arms) and
the meaning still lands. Ideas and scores are rescored below.

**The idea a child should get:** a park at dusk. A woman **comes to the bench carrying her handbag**, sets it down on
the seat, and **walks away without it** — the bag just sits there, alone. A few steps on she **stops, turns to the
learner and shakes her head**: "oh no — I forgot it!" She walks **back**, bends down, **takes the bag off the bench and
holds it in her arms**, and stays there with it — she has it again, and she is not leaving it behind this time. What
everyone sees is a person **walking away from a bag she left behind, noticing it, and coming back for it** — that *is*
忘れる (and its second meaning, leaving a thing behind).

## Ideas

1. (reworked) A woman comes to a park bench carrying her handbag, sets it on the seat, walks away without it, stops,
   turns to the learner and shakes her head, walks back, bends down, takes the bag off the bench and walks off holding
   it in her arms — she never puts it back. Every actor now has a real-life reason: she carries the bag because she
   brought it, sets it down because her hands are full, walks off having forgotten it, and comes back for it because it
   is hers. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] At dusk in the rain, an umbrella stands alone against a closed market stall while the rain beats on it and
   the wind rocks it; nobody comes for it. Scores: instant 2, story 1, life 2, new 3, sense 2 = 10
3. A shiba carries a bone off to bury it, stops halfway, sets it down, sniffs round in circles and cannot find the
   place again. Scores: instant 1, story 2, life 3, new 3, sense 3 = 12

**Pick: idea 1 (reworked)** — the rework removed the one thing the judge faulted (the put-back) and added the reason
every actor was missing (she came to the bench with the bag, not with nothing in her hands).

Payoff: 0.7 s: she has stopped and turned to face the learner (4.3 s); 0.05 s later (4.35 s) she shakes her head — "oh
no, I forgot it!" — and the result of that shake, her walking back and taking the bag off the bench with her, is on
screen from 7.75 s to 10 s and again from 0 s (the loop's own start, the bag already in her arms), so the meaning lands
from 4.35 s to 10 s and reads again at the top of the loop.

Child test, one sentence: what is on screen *is* the meaning — a bag sitting alone on a bench while its owner walks away
from it, then her shaking her head and coming back to take it with her.

**Verb:** none. Nothing in `plans/qwen/verbs/index.json` fits: nothing is swept, handed over, worn, unlocked, leapt at or
eaten here — 忘れる is a walk away from a left-behind thing, a head shake and a take-away, so no template's goals apply
and this plan writes its own motion goals (`moves` for the two walks, `turns` for the four turns, `still` for the hold).

Skills: pose-a-person, animate-beats, hold-a-prop, read-from-the-seat

## Code

- `src/effects/vignettes/q-forget.js` is a stub: replace it with the scene `q-forget`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card already
  uses it (`"vignette": {"type": "q-forget"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-forget': VM(...)`): keep the type, list the model (`['gal2']`)
  and set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the bench `pdc('bench')`, the bag
  `pdc('bag3')`, and the grass strip about `pdc(4)`. Nothing else in the scene is drawn.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT` from `./q-common.js`; `acts`,
  `timeline`, `inOut`, `between`, `bump` from `./timeline.js`; `THREE` from `three`; `OBJECTS` from
  `../pieces/objects/index.js`. No other prop is drawn: the grass is one `solidProp` box (`G` from
  `../pieces/shape-kit.js`, `solidProp` from `../pieces/kit-rig.js`).
- **The ground**: `grass` a solidProp box 1.35 x 0.03 x 0.62 whose **bottom** is at y −0.03 with its top on the ground
  line, centre (0.62, −0.03, 0.02), 0x5f9a4a, `grass.name = 'grass'`. Flat, top on the ground line, so the bench, the
  bag and her feet all rest on y 0 and nobody floats or sinks.
- **The bench** is the library object at its real size: `const bench = OBJECTS['bench'](u * 1); bench.name = 'bench';`
  at (0.80, 0, −0.06), facing the learner (turn 0). It stands still all loop. Its seat's top is at 0.2255 u (`bench.js`),
  so **the bag's base rests on the seat at y 0.24** (0.015 above the surface: under the 0.02 the resting check allows).
- **The bag** is the library object at its real size: `const bag = OBJECTS['bag3'](u * 1); bag.name = 'bag';` — a
  library object rests on its origin, so the key point is the bag's **base**, not its middle (its mesh is 0.21 x 0.18 x
  0.07 and rises 0.18 above the key's y). Two places only: **on the seat** at (0.66, 0.24, −0.02) — the front half of
  the seat, the side away from where she walks — and **in her left arm** at (0.81, 0.52, 0.40), its base at chest
  height (her chest 0.46, shoulders 0.55), 0.15 u to her left and in front of her.
- **The woman**: `const who = actor('gal2', ADULT * u);` — measured in the blockout: 0.37 wide x 0.93 tall facing the
  learner (0.42 deep), hips 0.28, chest 0.46, shoulders 0.55, arm 0.28 (a hand reaches up to about 0.83). She stands and
  walks on the grass **in front of** the bench at z 0.30, at x 0.66 by the bench and x 0.15 where she stops, and she
  reaches for the bag **with her left hand**: facing +x (turn 90) her left side is toward the bench (−z), so every reach
  is a straight side-down reach, not a twist behind her back.
- **Every frame is a pure function of t.** Right after `who.pose()` (or `poseBlend`) call `who.alive(v, { loop: 10, seed: 3 })`
  — the small idle motion (chest rising and falling, a weight shift, a glance) through the whole loop; nobody
  stands frozen (the `alive` goal measures it). She looks where the story needs: forward while walking, at the learner
  for the head shake (4.35 to 4.95 — she is turned to face the learner over 3.9 to 4.3 anyway), down at the bag while
  she takes it off the bench (6.7 to 7.0) and down at it in her arms (8.4 to 9.1 — the `looks` goal).
- **The clips blend, never switch**: `const wk = Math.min(1, inOut(v, 3.0, 0.3, 3.9, 0.3) + inOut(v, 5.4, 0.3, 6.3, 0.3));`
  then `who.poseBlend('Idle', t, 'Walk', 0.3, wk)` (walking 3.0 to 3.9 and 5.4 to 6.3). A hard Idle/Walk cut jumps a
  foot; the motion check fails it.
- **The gestures**, all 0..1 amounts from `inOut`/`bump` with the same seconds as the beats below:
  - the two bows (bending to the bag): `who.bow(0.5 * inOut(v, 0.9, 0.4, 2.0, 0.3) + 0.5 * inOut(v, 6.3, 0.4, 7.5, 0.3))`.
  - the head shake (the payoff, builder-side; the blockout cannot show it):
    `who.shake(Math.min(1, inOut(v, 4.35, 0.2, 4.95, 0.1)))` — amplitude up by 4.55, down by 4.95.
  - the hold: skill **hold-a-prop**. The bag is in her hand from **7.0 s through the loop's seam to 2.1 s** and on the
    bench from 2.1 to 7.0 — so one test covers the wrap: `const held = v >= 7.0 || v <= 2.1;`. While `held`, her left
    hand grips and `who.hold(bag, 'L', group, 0.012 * u)` places the bag at the hand **every frame** (never a fixed
    point while the hand moves): the grip point is the hand's aim in `layout.json` — (0.81, 0.52, 0.40) at the hug,
    (0.66, 0.33, 0.06) at the seat, the bag's front face plus the palm. `who.grip('L', point, toward, 0.012 * u, k)`:
    at the hug the palm faces her (hand → bag = +z, `new THREE.Vector3(0, 0, 1)`), at the seat her hand comes to the
    bag's front face from +z so `toward` is −z. Blend the held place and the keyed place over 0.15 s at 2.1 and 7.0 so
    nothing jumps. **The fist rests against the palm, never inside the bag** — the reach points are 0.045 u in front of
    the bag's faces, and the hand leads the bag (below), so no skin point sits inside it. While the bag travels her hips
    and chest follow the hand (the hold does this; do not `handTo` the bag with a still body — the realism check fails a
    held thing moved 0.4 u by a frozen torso).
  - **The hand leads the bag.** In `layout.json` the bag's own keys move it in straight lines while the hand eases on a
    smoothstep, so the blockout's straight path is only a measurement of where the two are; in the built scene the bag
    *is* at the hand while `held` and the hand's eased path is the bag's path. The one thing to keep: when she sets the
    bag down the hand leaves the hug **up and in front first** (the waypoint (0.76, 0.56, 0.32), 0.9 to 1.3 s) before it
    comes down to the seat, so the fist never travels through the bag it is carrying.
- **The turns and positions are pure functions of t** from the key table below (straight moves between keys); the builder
  may read them straight out of `layout.json`'s keys.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`) | feet on the grass at z 0.30: x 0.66 by the bench, x 0.15 where she stops; turn 0° at rest and holding the bag, 90° facing the bench, −90° walking away |
| the bench | `bench` — the library `bench` object, real size (0.795 x 0.451 x 0.265), facing the learner | (0.80, 0, −0.06), on the grass behind her walking line |
| the bag | `bag` — the library `bag3` object, real size (0.212 x 0.159 x 0.08, mesh 0.21 x 0.18 x 0.07 above its base) | on the seat with its base at (0.66, 0.24, −0.02) from 2.1 to 7.0; in her left arm at (0.81, 0.52, 0.40) from 7.75 to 1.15 (through the loop's start) |
| the grass | `grass` | flat green strip 1.35 x 0.62, top on the ground line, centre (0.62, 0.02) |

Both library objects show at their real size beside her (the library's `k`, scale 1): a 1.5 m park bench and a 0.4 m
handbag next to a 1.7 m woman.

## Timing (loop 10 s; nothing moves while the strokes draw)

- **0.0 to 0.5 — rest, the bag already in her arms**: `Idle` at (0.66, 0.30), turned to the learner; the bag's base at
  (0.81, 0.52, 0.40) in her left arm, its palm against its side. This is also where the loop ends (9.1 to 10.0), so the
  seam is quiet and the `touches` goal (0.1 to 0.5) measures the hold here.
- **0.5 to 0.9 — she turns to the bench**: her turn eases 0° → 90° (facing +x, the bench on her left) — the first
  `turns` goal (90°).
- **0.9 to 2.0 — she sets the bag down**: the first bow eases in (k 0.5) over 0.9 to 1.7; her left hand leaves the hug
  **up and in front** to the waypoint (0.76, 0.56, 0.32) over 0.9 to 1.3 (0.19 u from the shoulder), then down to the
  bag's front face at (0.66, 0.33, 0.06) over 1.3 to 2.1 (0.24 u from the shoulder, arm 0.28 — measured), arriving at
  1.7. The bag's base travels from the hug to the seat over 1.15 to 1.8 (0.43 u) with the hand leading it. The hand stays
  on the bag's face 1.7 to 2.1: the `touches` goal (1.75 to 2.05) measures it here.
- **2.1 to 2.6 — she lets go**: her hand moves off to the point in front of her chest at (0.72, 0.45, 0.26) (0.19 u) and
  then eases back to her side; the bow is out by 2.0. The bag stays on the seat — `rests` measures it from 3.0.
- **2.4 to 3.0 — she turns around**: 90° → −90°, a 180° turn (the second `turns` goal) — she has not forgotten anything
  yet; she is only walking off.
- **3.0 to 3.9 — the walk away**: x 0.66 → 0.15 at z 0.30, turned −90° (Walk blends in from 3.0 over 0.3 s). She leaves
  the bag sitting on the bench behind her. Measured 0.51 u — the first `moves` goal.
- **3.9 to 4.3 — she stops and turns**: x holds at 0.15, her turn eases −90° → 0° (facing the learner; the third
  `turns` goal); Walk blends out from 3.9.
- **4.3 to 5.0 — the shake (the payoff)**: facing the learner she shakes her head, 4.35 to 4.95, amplitude eased in and
  out — "oh no, I forgot it!". The bag sits alone on the bench behind her and her back is turned to it: the `visible`
  goals on the bench (50%) and the bag (60%) ask this window on purpose (4.35 to 4.95).
- **5.0 to 5.4 — she turns back**: 0° → 90° (facing the bench again; the fourth `turns` goal).
- **5.4 to 6.3 — the walk back**: x 0.15 → 0.66 at z 0.30, turned 90° (Walk blends in from 5.4) — she stops right beside
  the bag, her left side to it. Measured 0.51 u — the second `moves` goal.
- **6.3 to 7.0 — she bends and grips**: the second bow eases in (k 0.5) over 6.3 to 6.9; her left hand reaches the bag's
  front face at (0.66, 0.33, 0.06) — the window is 6.3 to 7.0, it arrives at 6.7, 0.23 u from the shoulder against her
  0.28 u arm (measured) — and grips from 6.7: the `touches` goal (6.72 to 6.98) measures the hand on the bag here. She
  looks down at it (6.7 to 7.0).
- **7.0 to 7.75 — she takes it with her**: the hand comes up to the waypoint (0.76, 0.56, 0.32) over 7.0 to 7.45 and on
  to the hug point (0.81, 0.52, 0.40) over 7.45 to 10 (it arrives at 7.85 and stays); the bag's base rises from the seat
  to the hug over 7.1 to 7.75 with the hand leading it. From 7.0 the bag is hers again — nothing is put back.
- **7.6 to 8.1 — she turns**: 90° → 0°, facing the learner with the bag in her arms.
- **8.1 to 10.0 — rest with the bag**: `Idle` at (0.66, 0.30) turned 0°, the bag in her left arm; she stands still
  (8.3 to 8.8 — the `still` goal, 0.06 u and 12°) and looks down at it (8.4 to 9.1 — the `looks` goal, max 60°: the bag
  hangs at chest height under her eyes). The loop ends exactly where it started (place, turn, clip, bag, bench all back
  at t = 0): the quiet run at the seam is 0.5 s + 0.9 s = 1.4 s and `alive` keeps it moving through all of it.

## Goals and checks

- After every change: `check_goals` with card w1519210, goals `plans/qwen/qplans/140-wasureru/goals.json`, loop 10.
- The layout is checked before the build: `node scripts/plan-check.mjs w1519210
  plans/qwen/qplans/140-wasureru/layout.json --goals plans/qwen/qplans/140-wasureru/goals.json --times 1.3,1.9,3.4,4.6,7.2,8.6`
  → **27 of 27 PASS (2 more only once built), no measured faults at any moment, no snaps, every reach within the arm**
  (0.24 u and 0.23 u at the two grips, the two waypoints 0.19 u, the hug 0.15 u and 0.16 u, all against her 0.28 u arm).
  The blockout plays `Idle` only (its leg motion is not what the built scene shows); run it again after any change to the
  layout or the goals.
- **The order of `things` in `layout.json` matters and must not be "cleaned up"**: `bag` is listed **before** `bench`.
  blockout.js marks a thing as held by whichever earlier-listed thing's box (grown by 0.06 u) the reaching hand is in,
  and the grip point on the seat is inside the bench's box — with the bench listed first the bench takes the hold, the
  bag does not, and the fist touching the bag's face then reads as `gal2 PASSES INTO mesh bag` (19 skin points, seen at
  t+1.75). The built scene parents the bag to the hand instead, so it never has this problem; the order only keeps the
  blockout honest.
- The `touches` goals sit where the hand and the bag are both **still** (1.75 to 2.05 at the seat as she sets it down,
  6.72 to 6.98 as she takes it, 7.95 to 9.5 in her arms): while the bag travels with the hand the blockout's straight
  keys and the hand's eased reach differ, which the built scene's hold (the bag *is* at the hand) does not have. The
  `rests` goal asks 3.0 to 4.2, from the moment her hand has let go (2.6) and eased back to her side.
- The two `visible` goals on the bench and the bag ask their window (4.35 to 4.95) on purpose: at rest she stands in
  front of the bench's right half, and while she walks away and back she is between the learner and the bag — the
  moments that carry the meaning are the ones measured (bench 81%, bag 100%, the bag 9% of the kanji's size there).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-forget$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1519210 --goals plans/qwen/qplans/140-wasureru/goals.json --loop 10 --times 1.3,1.9,3.4,4.6,7.2,8.6 --out
  plans/qwen/renders/140-wasureru`, then `node scripts/orbit.mjs w1519210 --times 1.3,1.9,3.4,4.6,7.2,8.6 --out
  plans/qwen/renders/140-wasureru.jpg`. Ask yourself: would a child see a bag left alone on a bench, its owner shaking
  her head and coming back to take it with her — and would she ever put it back? (She must not.)

## Lint notes

- looks: fixed — `she looks down at the bag in her arms` (8.4 to 9.1, max 60: the bag hangs at chest height under her
  eyes, so the head tips far down; 30 would be a glance, this is a look at what she holds). Measured 25°.
- rests: the bag never rises on the seat — its keys return to exactly the same base point (0.66, 0.24, −0.02) at both
  ends of the window and the built scene blends the release to that point, not to a hand offset; the 0.012 in the
  warning is the grip palm's radius (how far the hand stands off the bag), not a lift of the bag itself. plan_check
  measures the bag touching the bench at every moment of the rests window.
- unheld: the set-down is split into chained reaches (0.9→1.3→2.1) and the take-up into (6.3→7.0→7.45→10) so a hand
  reach is always on the bag while its keys carry it (1.15→1.8 down, 7.1→7.75 up); the bag entry carries its real
  `size` (bag3's 0.21 x 0.16 x 0.08) so the check measures the hand against the real bag, not a 0.1 default.
- grip: every hand goal on the bag is a `touches` goal with `within: 0.015` (plan-lint's `grip` rule), never a fist
  centre `near`/`point`.

## Commit

`忘れる: she leaves her bag on the bench, walks away, shakes her head and comes back with it (plan 140, rework)`, then
the report as the README says.