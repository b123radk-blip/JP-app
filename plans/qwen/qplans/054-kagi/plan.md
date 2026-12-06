# 054 — 鍵 — key

Card: w1260490
Model: qwen4
Reviewer: local
Inspect: --loop 8

Verb: unlock-open

Skills: hold-a-prop, pose-a-person, animate-beats, read-from-the-seat

Commit: Qwen plans 鍵 (task 054)

The action verb is `unlock-open` (plans/qwen/verbs/unlock-open.json); the plan meets all seven of its goals.

A man stands at a locked wooden door and puts the big brass key into the lock, turns it, pulls it
out, and the door swings open into warm light; then he brings the key back and the door swings shut
again, so the loop can start over.

**Child test.** "He unlocks the door and opens it" — the key goes into the lock, the key turns, the
door swings open.

## Layout and files

`plans/qwen/qplans/054-kagi/layout.json` (the blockout this plan's numbers come from) and
`plans/qwen/qplans/054-kagi/goals.json`. Positions below are in u: x from the kanji's right edge, y
above the ground line, z toward the learner. The man stands at **x +0.95**, z +0.14, turned **-18°**;
the door's frame stands at x 0.06 – 0.62, its plane at z -0.10.

## How it loops (t+ seconds after the last stroke; loop 8 s)

| t+ | who | where | what |
|----|-----|-------|------|
| 0.0 | the man (guy3) | x +0.95, turned -18° toward the door | stands, the key in his right hand in front of the lock: the bow's centre at (0.49, 0.62, 0.20), the shaft pointing at the lock (-z), the bow toward the learner |
| 0.0 – 1.0 | the man | — | **rest**: idle breathing, the key held still |
| 1.0 – 1.4 | the man's right hand | to (0.633, 0.665, 0.08) | eases the key **into** the keyhole: the bow's centre goes from z 0.20 to z 0.08, so the tip (0.19u down the shaft) passes the door's face at z -0.075 and the shaft sits in the lock. The hand's own 0.4 s ease is the key's ease (the layout's key keys are sampled on that ease, so the two never separate) |
| 1.4 – 1.8 | the man's right hand | the same | the key sits in the lock (the goal's window 1.0 – 1.8 measures the 0.12u it moved away) |
| 1.8 – 2.6 | the man's right hand | the same | the key **turns 78°** about its own shaft (`roll`); the hand does not travel |
| 2.6 – 3.2 | the man | — | **rest**: the key held turned in the lock — the click |
| 3.2 – 3.6 | the man's right hand | to (0.650, 0.592, 0.347) | the key comes **out** of the lock and down toward the learner: the bow goes (0.49, 0.62, 0.08) → (0.52, 0.54, 0.34) and the turn comes back to 0 on the same ease |
| 3.6 – 3.8 | — | — | **rest** |
| 3.8 – 4.8 | the door | hinged at its left post | the door **swings open 68°**, the warm light behind the doorway showing |
| 4.8 – 5.6 | the man and the door | — | **rest**: the open door, the man still holding the key low beside it |
| 5.6 – 6.0 | the man's right hand | back to (0.633, 0.665, 0.20) | the key comes back to in front of the lock (the same 0.4 s ease, sampled in the layout's keys) |
| 5.6 – 6.6 | the door | back at 0 | the door swings shut again (the loop's own device: nothing else can reach it) |
| 6.6 – 8.0 | everyone | — | **rest**: everything back at its t+0 pose, so t+8 and t+0 are the same frame |

The longest stretch with nothing moving is 1.4 s (6.6 – 8.0); every beat comes back before the loop
ends, so the key, the hand and the door all read the same at t+0 and t+8.

## Goals

plans/qwen/qplans/054-kagi/goals.json. The verb's seven come from `plans/qwen/verbs/unlock-open.json`
with `key` = the key prop, `door` = the door group, `man` = the man, and the template's separate
`lock` thing folded into the door (the lock plate, the keyhole and the knob are parts of the door's
one solid prop, so they move with it); the last four are the card's own.

- `unlock-open: the key goes into the lock` — `moves` on `key`, `away`, window 1.0 – 1.8, ≥ 0.08u
  (it moves 0.12u).
- `unlock-open: the key turns in the lock` — `turns` on `key`, window 1.8 – 2.6, ≥ 60° (it turns 78°).
- `unlock-open: the key stays in the lock while it turns` — `still` on `key`, window 1.9 – 2.5,
  drift ≤ 0.02u and ≤ 120° while it turns.
- `unlock-open: the door swings open` — `turns` on `door`, window 3.8 – 4.8, ≥ 60° (it turns 68°).
- `unlock-open: the door is shut again by the end` — `still` on `door`, window 6.9 – 8.0, ≤ 0.02u
  and ≤ 5° (it is shut at 6.6).
- `unlock-open: a hand is on the key the whole time` — `touches` `key` / the man's right hand,
  window 0.0 – 8.0, within 0.02u (measured 0.019u at its worst: the fist's skin just off the bow's
  rim, never inside it).
- `unlock-open: the key's tip is in the lock, not through the man` — `clear` of the key, window
  0.0 – 8.0, excepting the man and the door (the hand is at the lock and on the door's plate while
  it turns: that is the action, not a fault).
- `the key shows big` — `big` on `key`, min 8 (measured 10% of the kanji's size).
- `the door shows big` — `big` on `door`, min 15 (measured 107%).
- `the learner sees the man` — `visible` on the man, min 85 (measured 100%).
- `the learner sees the kanji` — `visible` on the kanji, min 95 (measured 100%).

Measured on the layout (`node scripts/plan-check.mjs w1260490 plans/qwen/qplans/054-kagi/layout.json
--goals plans/qwen/qplans/054-kagi/goals.json`): **15 of 15 PASS** at every moment of the loop, all
four reaches inside the arm (0.15 – 0.21u against a 0.3u arm), no snaps, the loop closes, and
**"no measured faults at any moment"** — nothing of the man passes into the key or the door, nothing
sinks, nothing floats. The layout marks the key `"flies": true` only because the blockout cannot
parent the key to the hand (in the built scene `a.hold` does that and the key reads as held, not
floating); it changes no other check.

## Code notes

The card already declares the scene (`content/cards/w1260490.json`:
`"vignette": { "type": "q-key-door-qp" }`); this plan is that type's build.

- **People.** One `actor('guy3', 0.9 * u)` from `vignettes/model-kit.js` (ADULT 0.9; `q-common.js`),
  standing at **x +0.95**, z +0.14, turned -18° (toward the kanji), clip `Idle` for the whole loop.
  Nothing else moves but his right arm: `a.pose('Idle', t)` then the reach, so he breathes through
  the rests and the loop still closes (Idle loops on itself).
  **Keep him at x +0.95.** His right arm reaches 0.15 – 0.21u from the shoulder against a 0.3u arm,
  so it is nearly straight and his elbow stays clear of the key; one step closer (x +0.84) folds the
  arm and the forearm passes through the key — that was the fault the last layout showed, and the
  man also stays 100% in the picture at +0.95.
- **The key.** Built **along z** with its origin at the **centre of the bow** (ring R 0.075u, tube
  0.03u so its outer radius is 0.105u, shaft 0.05u square 0.17u long pointing to -z, two teeth under
  the tip): then the layout's `roll` keys are the turn about the shaft and nothing has to be re-aimed.
  One `solidProp` (`mergeGeometries`) so the goal and the fault scans see one thing.
- **Holding it.** The hand's four targets are the fist's own places, each 0.143u to the man's side
  and 0.045u above the bow's centre of the moment
  (`(0.633, 0.665, 0.20)` → `(0.633, 0.665, 0.08)` → `(0.650, 0.592, 0.347)` → back), so the hand
  grips the bow's rim from the man's side and never sits over the shaft. Every frame, after the pose:
  reach that point with `a.handTo('R', W(H), k, { out: 0.4, down: 0.6 })`, then bring the palm to
  rest against the bow's rim with `a.grip('R', keyBowCentre, fromHandToBow, 0.105 * u, 1)` and place
  the key with `a.hold(key, 'R', group, 0.105 * u)` — the palm against the rim, never the fist inside
  the ring (measured 0.019u of skin to the bow's surface at the closest; a builder who lets the fist
  swallow the bow brings the `touches` and `clear` goals back as faults). The key's own positions and
  `roll` are the layout's keys, which are sampled on the same 0.4 s ease as the reach, so the key and
  the hand travel together; if the built scene parents the key to the hand instead, use the hand's
  eased position and the same ease for the `roll`.
- **The door.** One `solidProp`: the panel 0.40u × 1.00u × 0.05u, the lock plate, the dark keyhole
  and the knob, all at their local positions. The group's pivot is the **left post**
  (`pivot: [-0.20, 0, 0]`), so turning the group about y swings it about the hinge and the warm
  `beyond` panel stays behind it. Keys: 0° to 3.8, 0 → -68° over 3.8 – 4.8, held to 5.6, back to 0
  over 5.6 – 6.6, 0 to 8.
- **Timing.** `acts(ctx, t, loop)` → `v = t % 8`; every beat above is a `timeline(v, { beat: [...] })`
  or `between`/`smooth` on that `v`, with the reach's 0.4 s smoothstep as the ease. The key's move
  out and back and its roll return to their t+0 values by t+6.6 and hold, so t+8 and t+0 are the same
  frame.
- **Determinism.** No `Math.random`, no state carried between frames, nothing seeded from the clock:
  every pose, the door's angle and the key's position are pure functions of `v`.
- **Checks before handing on.** `node scripts/plan-lint.mjs plans/qwen/qplans/054-kagi/plan.md`
  (0 errors, 0 warnings), `node scripts/inspect.mjs w1260490 --goals plans/qwen/qplans/054-kagi/goals.json`,
  `node scripts/motion.mjs w1260490 --goals ...` (no snaps, the loop closes),
  `node scripts/seat.mjs w1260490 --goals ...` (the key and the door read from the seat). Nobody
  can test a headset from here: the user must check that the key stays in the fist when the door
  swings and that the fist does not swallow the bow.