# Loop: 094b-matsu-build.md

Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt)): pi --provider basalt --model Qwen4-35B-A3B --thinking high; repair rounds --thinking high.

Started 2026-12-06T20:44:04.659Z at 82058cf.

## Round 1: Qwen builds
pi (basalt): 0 after 3.3 min.
Watcher's checks: npm test passed; ## Goals: 21 of 21 PASS
```
  PASS the bus that comes shows big (t+4.6 to t+6.3): 3 moments, e.g. t+5: shows 51% as big as the kanji (needs ≥ 15)
  PASS the learner sees her: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the word: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS she stays at the stop while she waits (t+0.2 to t+3.4): 6 moments, e.g. t+0.5: at [0.02, -0.01, -0.06] from 0.28,0.28,-0.08
  PASS she lifts her hand to look at her watch (t+1.3 to t+2.3): 2 moments, e.g. t+1.5: at [0.04, -0.09, 0.26] from gal2 right shoulder
  PASS her right hand goes up beside her head (t+5.2 to t+6.2): 2 moments, e.g. t+5.5: at [-0.05, 0.2, 0.16] from gal2 right shoulder
  PASS her left hand goes up beside her head too (t+5.4 to t+6.1): 2 moments, e.g. t+5.5: at [0.09, 0.24, -0.04] from gal2 left shoulder
  PASS nothing passes into her: 16 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she waits at the stop, watching the empty road (t+1 to t+3.3): gal2's face is up to 42° off road (worst near t+3.3) (70 samples, needs ≤ 50°; face the target or move the hold inside the gaze ramp)
  PASS the bus comes along the road to the stop (t+3.4 to t+4.4): bus moves left 0.8u (needs ≥ 0.5; all of it: left (toward the kanji) 0.8)
  PASS the bus stops at the stop (t+4.5 to t+6.4): bus drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 3°; worst near t+4.5)
  PASS she turns her body to the bus (t+4.6 to t+5.2): gal2 turns 24° (needs ≥ 20)
  PASS she looks at the bus (t+5.3 to t+6.3): gal2's face is up to 26° off bus (worst near t+6.3) (31 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS picture question: the thing that pulls up is a bus: answered "a bus" all 2 times, choices shuffled (.cache/qwen-check/094b-matsu-build/probe/probe-1.png)
  PASS picture question: the payoff: the waiting ends and she greets it: answered "the road is empty, then a bus pulls up and the person lifts both arms to it" all 2 times, choices shuffled (.cache/qwen-check/094b-matsu-build/probe/probe-2.png)
```
local reviewer reviews (call 1 of 2)
local basalt: fix

> Everything passes on the numbers (21/21 goals, no snaps, no faults, beats within 0.2 s, plan numbers kept), except that the bus pops half into frame at its arrival: at the visibility gate (v > 3.39, bx = 1.85) the seat shows its box at x 94.2–106.8, so ~6 picture units of its tail appear in one frame at the right edge every loop — the same problem the builder already fixed on the drive-away side.
- F1 (src/effects/vignettes/q-wait3.js, step() — the bus arrival/bx formula and the `arrive` beat in timeline()): bus.visible flips on at v > 3.39 with T.arrive = 0, so bx = 1.85: seat measures the bus box at x 94.2–106.8 at t+3.4, i.e. about 46% of the bus (picture x 94.2–100, over the road that ends at 99.2) pops into frame in one frame, every 8 s loop. The hide side is already off-frame (x 99.3–112 at t+7.18). -> Start the arrival off-frame instead of at the plan's on-picture key: split the first beat, e.g. `arrive: [3.4, 0.15, 'out']` moving bx 2.15 → 1.85, then `enter: [3.55, 0.45, 'out']` 1.85 → 1.3, with `stop: [4.0, 0.4, 'back']` → 1.05 unchanged (bx = lerp(lerp(lerp(2.15, 1.85, T.arrive), 1.3, T.enter), 1.05, T.stop) + 1.1 * T.away). Keep the visibility gate at v > 3.39. Check with seat at t+3.4/3.45 that the whole bus box is right of picture x 100, then check_goals: `the bus comes along the road to the stop` (left move grows to ~1.1u, needs ≥ 0.5) and `the bus stops at the stop` must still PASS, and Snaps must stay none.

## Round 2: Qwen fixes
pi (basalt, --thinking high): 0 after 2.0 min.
Watcher's checks: npm test passed; ## Goals: 18 of 19 PASS
```
  PASS the bus that comes shows big (t+4.6 to t+6.3): 3 moments, e.g. t+5: shows 51% as big as the kanji (needs ≥ 15)
  PASS the learner sees her: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the word: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS she stays at the stop while she waits (t+0.2 to t+3.4): 6 moments, e.g. t+0.5: at [0.02, -0.01, -0.06] from 0.28,0.28,-0.08
  PASS she lifts her hand to look at her watch (t+1.3 to t+2.3): 2 moments, e.g. t+1.5: at [0.04, -0.09, 0.26] from gal2 right shoulder
  PASS her right hand goes up beside her head (t+5.2 to t+6.2): 2 moments, e.g. t+5.5: at [-0.05, 0.2, 0.16] from gal2 right shoulder
  PASS her left hand goes up beside her head too (t+5.4 to t+6.1): 2 moments, e.g. t+5.5: at [0.09, 0.24, -0.04] from gal2 left shoulder
  PASS nothing passes into her: 16 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she waits at the stop, watching the empty road (t+1 to t+3.3): gal2's face is up to 42° off road (worst near t+3.3) (70 samples, needs ≤ 50°; face the target or move the hold inside the gaze ramp)
  FAIL the bus comes along the road to the stop (t+3.4 to t+4.4): bus is hidden at t+3.4
  PASS the bus stops at the stop (t+4.5 to t+6.4): bus drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 3°; worst near t+4.5)
  PASS she turns her body to the bus (t+4.6 to t+5.2): gal2 turns 24° (needs ≥ 20)
  PASS she looks at the bus (t+5.3 to t+6.3): gal2's face is up to 26° off bus (worst near t+6.3) (31 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
```
## Round 3: Qwen fixes
pi (basalt, --thinking high): 0 after 1.7 min.
Watcher's checks: npm test passed; ## Goals: 21 of 21 PASS
```
  PASS the bus that comes shows big (t+4.6 to t+6.3): 3 moments, e.g. t+5: shows 51% as big as the kanji (needs ≥ 15)
  PASS the learner sees her: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the word: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS she stays at the stop while she waits (t+0.2 to t+3.4): 6 moments, e.g. t+0.5: at [0.02, -0.01, -0.06] from 0.28,0.28,-0.08
  PASS she lifts her hand to look at her watch (t+1.3 to t+2.3): 2 moments, e.g. t+1.5: at [0.04, -0.09, 0.26] from gal2 right shoulder
  PASS her right hand goes up beside her head (t+5.2 to t+6.2): 2 moments, e.g. t+5.5: at [-0.05, 0.2, 0.16] from gal2 right shoulder
  PASS her left hand goes up beside her head too (t+5.4 to t+6.1): 2 moments, e.g. t+5.5: at [0.09, 0.24, -0.04] from gal2 left shoulder
  PASS nothing passes into her: 16 moments, e.g. t+0: nothing passes into it
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s (a breath, a glance, a weight shift: kit a.alive): no frozen interval found outside declared rest holds
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS she waits at the stop, watching the empty road (t+1 to t+3.3): gal2's face is up to 42° off road (worst near t+3.3) (70 samples, needs ≤ 50°; face the target or move the hold inside the gaze ramp)
  PASS the bus comes along the road to the stop (t+3.4 to t+4.4): bus moves left 0.8u (needs ≥ 0.5; all of it: left (toward the kanji) 0.8)
  PASS the bus stops at the stop (t+4.5 to t+6.4): bus drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 3°; worst near t+4.5)
  PASS she turns her body to the bus (t+4.6 to t+5.2): gal2 turns 24° (needs ≥ 20)
  PASS she looks at the bus (t+5.3 to t+6.3): gal2's face is up to 26° off bus (worst near t+6.3) (31 samples, needs ≤ 45°; face the target or move the hold inside the gaze ramp)
  PASS picture question: the thing that pulls up is a bus: answered "a bus" all 2 times, choices shuffled (.cache/qwen-check/094b-matsu-build/probe/probe-1.png)
  PASS picture question: the payoff: the waiting ends and she greets it: answered "the road is empty, then a bus pulls up and the person lifts both arms to it" all 2 times, choices shuffled (.cache/qwen-check/094b-matsu-build/probe/probe-2.png)
```
local reviewer reviews (call 2 of 2)
local basalt: approve

> All 19 checks PASS with no snaps and no whole-loop faults; beats land within 0.2 s of the plan (both hands up 0.17 s early) and the round-3 creep-in removes the bus pop while keeping every plan key (1.85 → 1.3 → 1.05) and the 0.8u move goal. Seat map confirms she is ~100% of the kanji's height and the stopped bus 51% (the plan's own measured size), with nothing hidden or blobbed.

## Outcome: APPROVED by local basalt (8.7 min, 2 local review calls)
