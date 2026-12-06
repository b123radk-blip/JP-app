# 054 — 鍵 — key

Verb: unlock-open

The action verb is `unlock-open` (plans/qwen/verbs/unlock-open.json).

A man stands at a locked wooden door and puts the big brass key into the lock, turns it, pulls it
out, and the door swings open into warm light; then he shuts the door again and holds the key out,
so the loop can start over.

**Child test.** "He unlocks the door and opens it" — the key goes into the lock, the key turns, the
door swings open.

## How it loops (t+ seconds after the last stroke; loop 8 s)

| t+ | who | where | what |
|----|-----|-------|------|
| 0.0 | the man (guy3) | to the right of the door, turned a little toward it | stands, the key in his right hand held up at chest height, the bow toward the learner |
| 0.0 – 1.0 | the man | — | **rest**: idle breathing, the key held still in front of the lock |
| 1.0 – 1.8 | the man's right hand | the keyhole, 0.12u nearer the door | eases the key **into** the keyhole: the tip passes the door's face and the shaft sits in the lock |
| 1.8 – 2.6 | the man's right hand | the same | the key **turns 78°** about its own shaft; the hand does not travel |
| 2.6 – 3.2 | the man | — | **rest**: the key held turned in the lock — the click |
| 3.2 – 3.8 | the man's right hand | back out 0.12u | the key comes out of the lock |
| 3.8 – 4.8 | the door | hinged at its left post | the door **swings open 68°**, the warm light behind the doorway showing |
| 4.8 – 6.0 | the man and the door | — | **rest**: the open door, the man still holding the key up beside it |
| 6.0 – 7.0 | the door, the man's right hand | back at the start | the door swings shut (68° back to 0), the key comes back to in front of the lock |
| 7.0 – 8.0 | everyone | — | **rest**: everything back at its t+0 pose |

The longest stretch with nothing moving is 1.2 s (4.8 – 6.0); the loop closes on its own start pose,
so the key, the hand and the door all read the same at t+0 and t+8.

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
  and ≤ 5°.
- `unlock-open: a hand is on the key the whole time` — `touches` `key` / the man's right hand,
  window 0.0 – 8.0, within 0.02u.
- `unlock-open: the key's tip is in the lock, not through the man` — `clear` of the key, window
  0.0 – 8.0, excepting the man and the door (the hand is at the lock and on the door's plate while
  it turns: that is the action, not a fault).
- `the key shows big` — `big` on `key`, min 8 (measured 10% of the kanji's size at its smallest).
- `the door shows big` — `big` on `door`, min 15 (measured 107%).
- `the learner sees the man` — `visible` on the man, min 85 (measured 96%).
- `the learner sees the kanji` — `visible` on the kanji, min 95 (measured 100%).

Measured on the layout: **15 of 15 PASS** at every moment of the loop (`node scripts/plan-check.mjs
w1260490 plans/qwen/qplans/054-kagi/layout.json --goals plans/qwen/qplans/054-kagi/goals.json`),
every reach inside the arm (0.06 – 0.17u against a 0.3u arm), no snaps, the loop closes.
The only faults the blockout shows are the man's fist inside the key's own volume and inside the
lock plate, which is what a fixed-point reach aimed at the key's middle looks like; the built scene
grips the bow instead (below) and must show neither.

## Code notes

The card already declares the scene (`content/cards/w1260490.json`:
`"vignette": { "type": "q-key-door-qp" }`); this plan is that type's build.

- **People.** One `actor('guy3', 0.9 * u)` from `vignettes/model-kit.js` (ADULT 0.9; `q-common.js`),
  standing at x +0.84, z +0.14, turned -18° (toward the kanji), clip `Idle` for the whole loop.
  Nothing else moves but his right arm: `a.pose('Idle', t)` then the reach, so he breathes through
  the rests and the loop still closes (Idle loops on itself).
- **The key.** Built **along z** with its origin at the **centre of the bow** (ring R 0.075u, tube
  0.03u, shaft 0.05u square 0.17u long pointing to -z, two teeth under the tip): then the layout's
  `roll` keys are the turn about the shaft and nothing has to be re-aimed. One `solidProp`
  (`mergeGeometries`) so the goal and the fault scans see one thing.
- **Holding it.** Every frame, after the pose:
  `a.grip('R', keyMiddle, handToKey, 0.105 * u, k)` — the palm comes to rest against the bow's rim
  (radius 0.105u), never inside the fist — then place the key from the palm so the shaft points at
  the keyhole and the roll is the turn beat. `a.hold(key, 'R', group, 0.105 * u)` after the grip.
  The reach windows above are where the fist is; `handToKey` is from the fist to the bow.
- **The door.** One `solidProp`: the panel 0.40u × 1.00u × 0.05u, the lock plate, the dark keyhole
  and the knob, all at their local positions. The group's pivot is the **left post**
  (`pivot: [-0.20, 0, 0]`), so turning the group about y swings it about the hinge and the warm
  `beyond` panel stays behind it. Keys: 0° to 3.8, 0 → -68° over 3.8 – 4.8, held to 5.8, back to 0
  over 6.0 – 7.0, 0 to 8.
- **Timing.** `acts(ctx, t, loop)` → `v = t % 8`; every beat above is a `timeline(v, { beat: [...] })`
  or `bump`/`between` on that `v`. The key's move out and back and its roll return to their t+0
  values by t+7.0 and hold, so t+8 and t+0 are the same frame.
- **Determinism.** No `Math.random`, no state carried between frames, nothing seeded from the clock:
  every pose, the door's angle and the key's position are pure functions of `v`.
- **Checks before handing on.** `node scripts/plan-lint.mjs plans/qwen/qplans/054-kagi/plan.md`,
  `node scripts/inspect.mjs w1260490 --goals plans/qwen/qplans/054-kagi/goals.json`,
  `node scripts/motion.mjs w1260490 --goals ...` (no snaps, the loop closes),
  `node scripts/seat.mjs w1260490 --goals ...` (the key and the door read from the seat). Nobody
  can test a headset from here: the user must check that the key stays in the fist when the door
  swings and that the fist does not swallow the bow.