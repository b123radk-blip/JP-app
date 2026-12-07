# Plan 140: 忘れる "to forget; to leave carelessly" (card w1519210), new scene `q-forget`

Card: w1519210
Model: basalt
Reviewer: local
Inspect: --loop 10

A new word card: 忘れる (わすれる), "to forget; to leave carelessly". This plan is in words, with **goals** in
`plans/qwen/qplans/140-wasureru/goals.json`, the checked blockout in `plans/qwen/qplans/140-wasureru/layout.json` and the
objects in `plans/qwen/qplans/140-wasureru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers. The layout is measured with the real models and
the real library objects by `plan_check` (its last Goals line is pasted under "Goals and checks"); the two picture
questions are checked once built.

**The idea a child should get:** a park at dusk. A woman leaves her **bag** sitting on the park bench and **walks
away** — and the bag just stays there, alone on the bench. A few steps on she **stops, turns to the learner and shakes
her head**: "oh no — I forgot it!" She walks **back**, bends down, **picks the bag up and holds it against her chest**,
puts it back on the bench, and goes on as if nothing happened. What everyone sees is a person **walking away from a bag
she left behind, noticing it, and coming back for it** — that *is* 忘れる (and its second meaning, leaving a thing
behind).

## Ideas

1. A woman leaves her handbag on a park bench, walks away, stops, turns and shakes her head, walks back, bends down,
   picks the bag up and holds it to her chest, then puts it back. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] At dusk in the rain, an umbrella stands alone against a closed shop front while the rain beats on it and
   the wind rocks it; nobody comes for it. Scores: instant 2, story 1, life 2, new 3, sense 2 = 10
3. A shiba carries a bone off to bury it, stops halfway, sets it down, sniffs round in circles and cannot find the
   place again. Scores: instant 1, story 2, life 3, new 3, sense 3 = 12

**Pick: idea 1**

Payoff: 2.4 s: she has stopped and turned to face the learner; 0.15 s later (2.55 s) she shakes her head — "oh no, I
forgot it!" — and the result of that shake, her walking back and holding the bag to her chest, stays on screen from
5.9 s to 7.4 s (1.5 s, inside the loop), so the meaning lands from 2.55 s to 7.4 s.

Child test, one sentence: what is on screen *is* the meaning — a bag sitting alone on a bench while its owner walks
away from it, then her shaking her head and coming back to pick it up.

**Verb:** none. Nothing in `plans/qwen/verbs/index.json` fits: nothing is swept, handed over, worn, unlocked, leapt at
or eaten here — 忘れる is a walk away from a left-behind thing, a head shake and a pick-up, so no template's goals
apply and this plan writes its own motion goals (`moves` for the three walks, `turns` for the two turns, `still` for
the hold).

Skills: pose-a-person, animate-beats, hold-a-prop, read-from-the-seat

## Code

- `src/effects/vignettes/q-forget.js` is a stub: replace it with the scene `q-forget`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card
  already uses it (`"vignette": {"type": "q-forget"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-forget': VM(...)`): keep the type, list the model (`['gal2']`)
  and set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the bench `pdc('bench')`, the bag
  `pdc('bag3')`, and the grass strip about `pdc(4)`. Nothing else in the scene is drawn.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT` from `./q-common.js`; `acts`,
  `timeline`, `inOut`, `between`, `bump` from `./timeline.js`; `THREE` from `three`; `OBJECTS` from
  `../pieces/objects/index.js`. No other prop is drawn: the grass is one `solidProp` box (`G` from
  `../pieces/shape-kit.js`, `solidProp` from `../pieces/kit-rig.js`).
- **The ground**: `grass` a solidProp box 1.35 x 0.03 x 0.62 whose **bottom** is at y −0.03 with its top on the
  ground line, centre (0.62, −0.03, 0.02), 0x5f9a4a, `grass.name = 'grass'`. Flat, top on the ground line, so the
  bench, the bag and her feet all rest on y 0 and nobody floats or sinks.
- **The bench** is the library object at its real size: `const bench = OBJECTS['bench'](u * 1); bench.name = 'bench';`
  at (0.80, 0, −0.06), facing the learner (turn 0). It stands still all loop. Its seat is at half its height
  (0.2255 u, `bench.js`), so **the bag rests on the seat at y 0.24**.
- **The bag** is the library object at its real size: `const bag = OBJECTS['bag3'](u * 1); bag.name = 'bag';` on the
  seat at (0.55, 0.24, −0.02) — the front half of the seat, the side away from where she walks. Its own keys move it
  only while a hand holds it (see the beats): on the bench 0 to 5.5, in her arms 5.9 to 7.4, back on the bench 7.9 on.
- **The woman**: `const who = actor('gal2', ADULT * u);` — measured in the blockout: 0.37 wide x 0.93 tall facing
  the learner (0.42 deep), hips 0.28, chest 0.46, shoulders 0.55, arm 0.28 (a hand reaches up to about 0.83). She walks on the grass **in front of** the bench at
  z 0.30 (the bench's front edge is z 0.07; her body's back edge stays 0.1 u clear of it all loop, so the `clear`
  goal passes), and she reaches for the bag **with her left hand**: she walks with her left side toward the bench,
  so the reach is a straight side-down reach, not a twist behind her back.
- **Every frame is a pure function of t.** Right after `who.pose()` (or `poseBlend`) call
  `who.alive(v, { loop: 10, seed: 3 })` — breath and weight shift through the whole loop; nobody stands frozen.
  She looks where the story needs: forward while walking, at the learner for the head shake (2.4 to 3.1: she is
  turned to face the learner anyway), down at her hand while she picks the bag up (4.5 to 5.5).
- **The clips blend, never switch**: `const wk = Math.min(1, inOut(v, 0.9, 0.3, 2.0, 0.3) + inOut(v, 3.5, 0.3, 4.4, 0.3)
  + inOut(v, 7.9, 0.3, 8.5, 0.3));` then `who.poseBlend('Idle', t, 'Walk', 0.3, wk)` (walking 0.9 to 2.0, 3.5 to 4.4
  and 7.9 to 8.5). A hard Idle/Walk cut jumps a foot; the motion check fails it.
- **The gestures**, all 0..1 amounts from `inOut`/`bump` with the same seconds as the beats below:
  - the two bows (bending to the bag): `who.bow(0.5 * inOut(v, 4.5, 0.4, 5.2, 0.4) + 0.45 * inOut(v, 7.0, 0.4, 7.3, 0.4))`.
  - the head shake: `who.shake(Math.min(1, inOut(v, 2.55, 0.2, 3.05, 0.1)))` — amplitude up by 2.75, down by 3.15.
  - the hold: skill **hold-a-prop**. From 4.9 (the reach has arrived) her left hand grips the bag by its side:
    `who.grip('L', bagLiveCentre, new THREE.Vector3(0, 0, -1), 0.012 * u, k)` with the palm against the bag's +z side
    (her hand comes to it from the +z side, so `toward`, hand → bag, is −z); the reach point is (0.55, 0.33, 0.06),
    the bag's front face plus the palm — never the bag's middle, or the fist sits inside it. Then
    `who.hold(bag, 'L', group, 0.012 * u)` places the bag at the hand
    **every frame from 4.9 to 7.9** — never a fixed point while the hand moves, and the fist never inside the
    bag (it rests against the palm). Before 4.9 and after 7.9 the bag sits at its keyed place on the seat; blend the
    held place and the seat place over the grip's k so nothing jumps at 4.9 or 7.9. While the bag is held, her hips
    and chest follow the hand (the hold does this; do not `handTo` the bag with a still body — the realism check
    fails a held thing moved 0.4 u by a frozen torso).
- **The turns and positions are pure functions of t** from the key table below (straight moves between keys); the
  builder may read them straight out of `layout.json`'s keys.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height (`actor('gal2', ADULT * u)`) | feet on the grass at z 0.30: x 0.85 at rest, x 0.15 where she stops, x 0.55 at the bag; turn 0° at rest, −90° walking away, 0° for the shake, 90° walking back and picking up |
| the bench | `bench` — the library `bench` object, real size (0.795 x 0.451 x 0.265), facing the learner | (0.80, 0, −0.06), on the grass behind her walking line |
| the bag | `bag` — the library `bag3` object, real size (0.212 x 0.159 x 0.08) | on the seat at (0.55, 0.24, −0.02) at rest; in her left arm at (0.70, 0.52, 0.40) from 5.9 to 7.4 |
| the grass | `grass` | flat green strip 1.35 x 0.62, top on the ground line, centre (0.62, 0.02) |

Both library objects show at their real size beside her (the library's `k`, scale 1): a 1.5 m park bench and a 0.4 m
handbag next to a 1.7 m woman.

## Timing (loop 10 s; nothing moves while the strokes draw)

- **0.0 to 0.5 — rest**: `Idle` at (0.85, 0.30), turned to the learner; the bag sits on the bench at her left.
- **0.5 to 0.9 — she turns to walk away**: her turn eases 0° → −90° (facing −x, along the grass, away from the kanji).
- **0.9 to 2.0 — the walk away**: x 0.85 → 0.15 at z 0.30 (the Walk clip blends in from 0.9 over 0.3 s). She passes
  in front of the bench and **leaves the bag sitting on it** — the bag does not move. Measured: 0.70u left — the
  first `moves` goal.
- **2.0 to 2.4 — she stops and turns**: x holds at 0.15, her turn eases −90° → 0° (a 90° turn — the first `turns`
  goal); the Walk clip blends out from 2.0.
- **2.4 to 3.1 — the shake (the payoff)**: facing the learner she shakes her head (2.55 to 3.15, amplitude eased in
  and out) — "oh no, I forgot it!". The bag sits alone on the bench behind her, in view (the `visible` goals ask for
  it here).
- **3.1 to 3.5 — she turns back**: her turn eases 0° → 90° (facing +x, toward the bag; the second `turns` goal).
- **3.5 to 4.4 — the walk back**: x 0.15 → 0.55 at z 0.30, turned 90° (Walk blends in from 3.5) — she stops right
  beside the bag, her left side to it. Measured 0.40u — the second `moves` goal.
- **4.4 to 5.5 — she bends and grips**: the bow eases in over 4.5 to 4.9 (k 0.5); her left hand reaches the front
  of the bag at (0.55, 0.33, 0.06) — the reach window is 4.5 to 5.5, it arrives at 4.9 — and grips from 4.9. The
  shoulder-to-reach distance is 0.23u against her 0.28u arm (measured in the blockout); the palm rests against the
  bag's +z face, never inside it.
- **5.5 to 5.9 — she lifts**: the hand carries the bag up and across to her chest at (0.70, 0.52, 0.40) (the hand's
  window runs on to 7.2 — it stays there); her turn eases 90° → 0° over 5.5 to 6.0 so she faces the learner holding
  it; the first bow is out by 5.6.
- **5.9 to 6.7 — the hold**: she stands with the bag against her chest, facing the learner, looks down at it
  (6.2 to 6.9 — the `looks` goal, max 60° because the bag hangs at chest height under her eyes) and gives one small
  nod (6.1 to 6.6 — `a.nod` can come out ~0, so if it does, `who.turn('Head', 0.18 * inOut(v, 6.1, 0.25, 6.55, 0.05))`
  instead). The `still` goal measures this window (0.06u, 12°: the nod stays under it). The result of the whole
  story — the bag back in her arms — is on screen 5.9 to 7.4.
- **6.7 to 7.2 — she turns back**: her turn eases 0° → 90° again (the bag's side); her hand stays at the hug point
  (its window ends at 7.2) and the bag stays in her arms.
- **7.2 to 7.9 — she puts it back**: the second bow eases in over 7.0 to 7.4 (k 0.45, out by 7.7); her hand leaves
  the hug for the point in front of her chest at (0.625, 0.43, 0.28) over 7.2 to 7.6 (chained, 0.18u from the
  shoulder), then hovers **over the seat** at (0.55, 0.45, 0.05) over 7.6 to 8.0 — the bag's keys carry it down from
  the hug to the seat over 7.4 to 7.9 (in the built scene the hand carries it down — the blockout's straight keys
  just measure the path); at 7.9 the grip lets go and the bag stays on the seat (blend the held place to the seat
  place over the release so nothing jumps). Over 8.0 to 8.3 her hand moves off the bag to the point away from it at
  (0.62, 0.42, 0.22) (0.13u) and then eases back to her side — it never pulls back through the bag's top edge.
- **7.9 to 8.5 — she walks back to her place**: x 0.55 → 0.85 at z 0.30, turned 90° (Walk blends in from 7.9; the
  bow is out by 7.7). Measured 0.30u — the third `moves` goal.
- **8.5 to 9.1 — she turns**: 90° → 0°, facing the learner.
- **9.1 to 10.0 — rest**: `Idle` at (0.85, 0.30) turned 0°, the bag on the bench — the loop ends exactly where it
  started (place, turn, clip, bag, bench all back at t = 0). The quiet run at the seam is 0.5 s + 0.9 s = 1.4 s and
  `alive` breathes through all of it.

## Goals and checks

- After every change: `check_goals` with card w1519210, goals `plans/qwen/qplans/140-wasureru/goals.json`, loop 10.
- The layout is checked before the build: `node scripts/plan-check.mjs w1519210
  plans/qwen/qplans/140-wasureru/layout.json --goals plans/qwen/qplans/140-wasureru/goals.json --times 1.5,2.8,5.0,6.4`
  → **24 of 24 PASS, no measured faults at any moment, no snaps, every reach within the arm** (0.23u and 0.17u at
  the two grips; the three put-back reaches 0.18u, 0.15u and 0.13u against her 0.28u arm). The blockout plays
  `Idle` only (its leg motion is not what the built scene shows); run it again after any change to the layout or the
  goals.
- The `touches` goals sit where the hand and the bag are both **still** (4.9 to 5.4 at the seat, 5.95 to 7.2 in her
  arms): while the bag travels with the hand the blockout's straight-line keys and the hand's eased reach differ,
  which the built scene's hold (the bag *is* at the hand) does not have. The `rests` goal asks 8.5 to
  9.9: the hand eases away from the bag until 8.3, and only then is the bag's resting on the bench unambiguous.
- The two `visible` goals on the bench and the bag ask their window (2.5 to 3.0) on purpose: at rest she stands in
  front of the bench's right half, and while she walks back she is between the learner and the bag — the moments
  that carry the meaning are the ones measured (bench 81%, bag 100% there).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-forget$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1519210 --goals plans/qwen/qplans/140-wasureru/goals.json --loop 10 --times 1.5,2.8,5.0,6.4 --out
  plans/qwen/renders/140-wasureru`, then `node scripts/orbit.mjs w1519210 --times 1.5,2.8,5.0,6.4 --out
  plans/qwen/renders/140-wasureru.jpg`. Ask yourself: would a child see a bag left alone on a bench, its owner
  shaking her head and coming back for it?

## Lint notes

- looks: fixed — `she looks down at the bag in her arms` (6.2 to 6.9, max 60: the bag hangs at chest height under
  her eyes, so the head tips far down; 30 would be a glance, this is a look at what she holds).
- rests: the bag never bobs on the seat — its keys return to exactly the t = 0 place (0.55, 0.24, −0.02) and the
  built scene blends the release to that key, not to a hand offset; the 0.012 in the warning is the grip palm's
  radius (how far the hand stands off the bag), not a lift of the bag itself. plan_check measures the bag touching
  the bench at every moment of the rests window.
- unheld: the put-back is split into three chained reaches (7.2→7.6→8.0→8.3) so a hand reach is always active while
  the bag's keys carry it down 7.4→7.9; the bag entry carries its real `size` (bag3's 0.21 x 0.16 x 0.08) so the
  check measures the hand against the real bag, not a 0.1 default.

## Commit

`忘れる: she leaves her bag on the bench, walks away, shakes her head and comes back for it (plan 140)`, then the
report as the README says.