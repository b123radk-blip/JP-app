# Plan 046: 鍵 "key" (card w1260490), scene `q-key-door-qp`

> **Plan test (build 049-kagi-qplan):** this plan was written by Qwen 4 itself (task 046, then fixed after Opus's plan review), not by Opus. Build it exactly as written. The scene is `q-key-door-qp` (a stub now); the card points at it on this branch. Do not look at `q-key-door.js` or any earlier plan, report or loop record for this card.

Card: w1260490
Model: qwen4
Reviewer: local
Inspect: --loop 8

A word card (鍵 かぎ, "key"), 17 strokes, the recipe underneath is `"material": "ivory"`, `"backdrop": "sky:night"`.
This plan is in words, with **goals** in `plans/qwen/goals/049-kagi-qplan.json` and a checked blockout in
`plans/qwen/qplans/046-kagi/layout.json`. Read `plans/qwen/CHEATSHEET.md` first.

**The idea a child should get:** a man stands at a locked door at night, holding a big golden key. He puts the key into
the lock, turns it a quarter turn — click — and the door swings open on a warm light. Then he pulls the key out, holds it
up so you can see it, and the door closes again and he does it all over. The thing everyone cares about is the key: it is
the only gold thing in the scene and it is what opens the door.

## Code

- `src/effects/vignettes/q-key-door-qp.js`: replace it with the scene `q-key-door-qp`, exported as `SCENES`. Start the file with
  a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card already uses it.
  (I was not allowed to open this file for this task, so if it turns out not to be a stub, stop and say so.)
- Its catalog line is in `src/effects/vcat-qw.js`
  (`'q-key-door-qp': VM(pdc('guy3') + 8, '鍵 (guy3): a man at a locked door puts a key into the keyhole, turns it with a
  click, and the door swings open', ['guy3'])`). Keep the description and the models; set the dc so the cost check
  passes. The recipe keeps `material`, `reveal` and `backdrop` as they are.
- Examples: `src/effects/vignettes/q-pour.js` (`grip` and `hold`).

Skills: hold-a-prop (the key in his fist), pose-a-person (the clips and the reach), animate-beats (the loop closing),
read-from-the-seat (the goals about what shows).
Verb: none — no template in `plans/qwen/verbs/` fits "insert, turn, open"; the three general realism rules still apply
(his chest works with the hand, the key's stroke comes back, nothing slides by itself).

## The people and the props (lengths in u: x from the kanji's right edge, y up from the ground, z toward the learner)

| Thing | Name | Size | Where |
|---|---|---|---|
| the man | `guy3`: `actor('guy3', ADULT * u)` | 1.01u tall as measured here; shoulders y 0.60, arm 0.31u, a hand reaches up to about 0.91u | feet at **(1.16, 0, 0.18)**, `group.rotation.y = -20°` (he faces the learner, turned a little toward the door, which
 is on his right — the hand that works is his **right** hand, the one on the door's side) |
| the wall, left of the door | `wallL` | 0.20 × 1.26 × 0.06 | x 0.26–0.46, z −0.09…−0.03, #5b6470 |
| the wall, right of the door | `wallR` | 0.24 × 1.26 × 0.06 | x 0.86–1.10, z −0.09…−0.03, #5b6470 |
| the piece over the doorway | `lintel` | 0.40 × 0.14 × 0.06 | x 0.46–0.86, y 1.12–1.26, z −0.09…−0.03, #5b6470 |
| the warm light in the doorway | `doorway` | 0.40 × 1.12 × 0.02 | x 0.46–0.86, y 0–1.12, z −0.11…−0.09, #ffcf7a, always there (the door hides it until it opens) |
| the door | `door` | 0.40 × 1.12 × 0.05 | closed: x 0.46–0.86, z −0.025…+0.025, #8a5a30 |
| the lock plate | `lock` | 0.06 × 0.10 × 0.02 | on the door's front face at **x 0.81, y 0.55**, #1a1208 |
| the knob | `knob` | a ball r 0.028 | on the door's front face at x 0.82, y 0.42, #c9a227 (not measured by any goal) |
| the key | `key` | **0.45 long**: a bow (ring, outer r 0.075, tube 0.022, or a plate 0.15 × 0.14 × 0.035) + a shaft 0.27 × 0.05 × 0.035 + two teeth 0.05 × 0.04 × 0.06 at the tip | in his right hand |

- **Name them exactly like that** and name every mesh inside them too (`m.name = 'key'`). A goal's name is matched by
  substring, so nothing else in the scene may have "key" in its name: that is why the lock plate is `lock` and not
  `keyhole` (with `keyhole` first in the scene, a goal on `key` finds the keyhole).
- **The door, the lock and the knob turn together**: put them in one group whose origin is at the hinge, the door's left
  edge, **(0.46, 0, 0)**, with the panel offset +0.20 in x and the lock and the knob on its front face. Turn the group's
  `rotation.y`; **negative brings the free edge toward the learner** (at −70° the panel's free edge is at (0.60, 0, 0.38)
  and the lock at (0.547, 0.55, 0.341)). `door.userData.moves = 'its hinge swings it open and back'`.
- **The key is one thing** named `key`; hold it with `grip('R', ...)` + `hold(key, 'R', group, 0.03)`: the fist closes on
  the shaft just behind the bow, the bow beyond the fist, never the fist around the middle of the shaft while it is in
  the lock. Its rotation is set every frame (see the beats), not left to `hold`.
- The wall pieces and the lintel stand on the ground line; the lintel and the light are pieces of the doorway, so a
  "high in the air" line for the lintel in an inspection is fine.

## Timing (loop 8 s; nothing moves while the strokes draw: `const v = A.u < 0 ? 0 : A.v`)

`const T = timeline(v, { insert: [0.9, 0.9], turn: [1.8, 0.8], pull: [2.6, 0.6], show: [3.2, 0.6], open: [3.6, 1.0, 'out'], shut: [5.6, 1.0, 'out'] })`

- 0 to 0.9: **idle.** `who.pose('Idle', t)` first every frame. The door is shut, the key is held up in his right hand,
  **the key's middle at (0.86, 0.70, 0.34)**, the bow up and the shaft hanging down, the fist just below the bow.
- 0.9 to 1.8: **the key into the lock** (`T.insert`). The key travels to **its middle at (0.81, 0.55, 0.25)**: the shaft
  points away from the learner (−z), level, at the lock's height, its tip at the lock's face (at most 0.02 inside — do not
  run it through the door or the inspection calls it passing into the door). He leans a little toward the door the whole
  time (`a.bow(0.15)` from 1.2 to 3.2, back to 0 by 3.4) so his chest works with the hand.
- 1.8 to 2.6: **the turn** (`T.turn`). The key turns **90° about its own shaft** (clockwise as the learner sees it: with
  the shaft along z that is `rotation.z` going to −90°), and nothing else about it moves. This is the beat that says
  "unlocked"; nothing else in the scene moves then.
- 2.6 to 3.2: **he pulls the key out** (`T.pull`): its middle back to **(0.88, 0.55, 0.34)**, the tip clear of the lock by
  2.9. The door must not move before this is finished.
- 3.2 to 3.8: **he shows the key** (`T.show`): its middle up to **(0.86, 0.68, 0.34)**, the bow up again, and he straightens
  up. The door stays shut.
- 3.6 to 4.6: **the door swings open** (`T.open`, eased `out`): the hinge group turns to **−70°**, and the warm `doorway`
  light shows behind it. The angle is `70 * (T.open - T.shut)` in degrees, so it comes back by itself.
- 4.6 to 5.6: **hold**: the door open, the key still held up, everything else still (let `Idle` breathe).
- 5.6 to 6.6: **the door swings shut again** (`T.shut`): the same hinge back to 0°. Nobody touches it (its hinge; that is
  what `userData.moves` says).
- 5.6 to 6.4: his hand brings the key back down to its start, **(0.86, 0.70, 0.34)**, and 6.4 to 8 is idle, so the last
  frame is the first frame.
- The key's whole path (its middle): (0.86, 0.70, 0.34) → (0.81, 0.55, 0.25) → same → (0.88, 0.55, 0.34) →
  (0.86, 0.68, 0.34) → same → (0.86, 0.70, 0.34). The blockout uses those points; the fist is on the shaft, about 0.06
  from the key's middle toward the bow; measured at the key's middle the fist is 0.17–0.19u from his shoulder (the arm is
  0.31u), so with the fist a little further out the reach is still comfortable and nothing is stretched.

## What the checked layout says (plan-check, loop 8)

- Every goal the blockout can measure passes: the key shows 17% as big as the kanji and 85% visible when he holds it up,
  the man 93% visible, the kanji 100%, the door 129%, the warm doorway 37% of itself when the door is open, his hand
  0.19u from the lock while the key is in it, and nothing passes into the man or into the key.
- The man measured 1.01u tall here, his shoulder 0.60 and his arm 0.31u; at every point of the key's path his fist is
  0.17–0.19u from that shoulder, so the reach is comfortable and he never has to stretch.
- The blockout draws the key as a plain 0.12 × 0.45 box, the held pose; while it is in the lock the real key lies along z,
  so judge only its **position** there. Its faults are the two above, plus one more of the same kind: while the door is
  mid-swing (t+3.75 and t+6.25) the lock and the door disagree, because the blockout moves the loose lock box in a
  straight line between its keys while the door turns. In the built scene the lock is a child of the door.

## Checks

- After every change: `check_goals` with card w1260490, goals `plans/qwen/goals/049-kagi-qplan.json`, loop 8. The goals
  the layout could not check (`touches`, `moves`, `turns`, `still`) are the ones the builder must meet.
- The faults the blockout shows and the built scene must not: **the fist inside the key** (there the hand reaches for the
  key's middle; yours grips the shaft with the palm against it), **the lock floating** and **the lock sunk into the door
  mid-swing** (there the lock is a loose box; yours is a child of the door). Everything else in `layout.json` is measured
  and passes.
- Then the usual: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-key-door-qp$"`, `node scripts/motion.mjs w1260490 --loop 8 --goals ...`
  (Snaps `none`, the beat timeline against the list above), then one full
  `node scripts/inspect.mjs w1260490 --goals plans/qwen/goals/049-kagi-qplan.json --loop 8 --times 0.5,2.2,5.0 --out plans/qwen/renders/046-kagi`
  and `node scripts/orbit.mjs w1260490 --times 0.5,2.2,5.0 --out plans/qwen/renders/046-kagi.jpg`.
  Ask yourself: without being told, would a child say the word means "key"?

## Commit

`鍵: a man unlocks a door with a golden key (plan 046)`, then the report as the README says.