# NOT DONE (written by qwen-watch)

pi ended (1) after 0.0 min without a report. Last lines of its output:

```
400: {"code":400,"message":"reasoning_effort \"medium\" is not supported by the chat template, supported levels: low, high, xhigh","type":"invalid_request_error"}

```

## Round 3

Four goals were failing at the round's start: the hand left the key, the blade never
entered the lock, his fist passed into the bow, and the key never showed big.

What changed, all in `src/effects/vignettes/q-key-door.js` (plus one catalog number):

- **The hold path was not scaled by `u`.** `inBow` and `preBow` were built with `-0.151`
  and `-0.1` where every other place in the scene multiplies by `u` (0.300 here), so the
  key flew about 3.3x past the lock and his hand had to stretch after it: that alone
  failed "hand stays on the key" and "blade is in the lock". Now `-0.151 * u` / `-0.1 * u`.
- **Grip radius 0.012u -> 0.03u.** At 0.012 the fist sat tangent to the bow's tube and
  its skin entered the ring ("nothing passes through him" failed at t+0-1 and t+7-7.5).
- **The man stands square to the learner** (`rotation.y` 0.6 -> 0.15). Turned 34 degrees
  toward the door, his left arm and the key were on the far side of his torso from the
  seat camera: at t+2.5 the key was 91% behind him and scored 0% big. Square to the
  learner, the reaching arm stays on the camera side.
- **The carry and the draw-back bow out toward the learner** (`bow.z +=` a 0.12u bump over
  each move, `bow.x +=` 0.05u during the carry, and his elbow drops with the carry,
  `down: 0.6 + bump(...)`). Mid-carry the straight line from hold to lock passes behind
  his chest and forearm, which covered the key completely at t+1.5 and t+3.5; arcing it
  out (and down-elbowing it) keeps the sight line clear. This was the last failing moment
  of "the key shows big" (it needs >= 1% of the kanji's seen area; a hidden key scores 0).
- **Catalog cost 16 -> 19** in `src/effects/vcat-qw.js`: the built scene is 19 draw calls
  (pdc('guy3') + 9); the plan says to set the cost so the cost check passes.

The header comment now describes the arc and the man's turn.

Checks (real last lines):

- `node --check src/effects/vignettes/q-key-door.js` and `src/effects/vcat-qw.js`: clean.
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-key-door$"`: `701 recipes, 0 cost mismatches`.
- `node scripts/orbit.mjs w1260490 --out plans/qwen/renders/028-kagi-key-qwen4.jpg`: written.
- `node scripts/inspect.mjs w1260490 --goals plans/qwen/goals/028-kagi-key-qwen4.json --loop 8
  --times 0.5,2.0,3.5 --out plans/qwen/renders/028-kagi-key-qwen4`:

```
## Goals: 10 of 10 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS he holds the key by its bow at first (t+0 to t+1): 3 moments, e.g. t+0: 0u apart (needs <= 0.04)
  PASS his hand stays on the key while it goes in and turns (t+1 to t+3.4): 5 moments, e.g. t+1: 0u apart (needs <= 0.04)
  PASS the key's blade is in the lock (t+1.85 to t+3.3): 3 moments, e.g. t+2: 0u apart (needs <= 0.01)
  PASS the door swings open (t+3.1 to t+5.4): 4 moments, e.g. t+3.5: 0.13u apart (needs >= 0.06)
  PASS the door is shut at first (t+0 to t+2.2): 5 moments, e.g. t+0: 0u apart (needs <= 0.03)
  PASS nothing passes through him (his hand against the key's bow, never through the door): 16 moments, e.g. t+0: nothing passes into it
  PASS the learner sees him: 16 moments, e.g. t+0: 99% visible (needs >= 85)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs >= 95)
  PASS the key shows big: 16 moments, e.g. t+0: shows 1% as big as the kanji (needs >= 1)
  PASS the door shows big (t+0 to t+2.2): 5 moments, e.g. t+0: shows 78% as big as the kanji (needs >= 40)
```

Two faults remain over the whole loop, both intended:

- `t+0 to t+1.5, t+3.5 to t+7.5: mesh lock: FLOATS ABOVE the ground line (gap 0.42u)` - the
  lock is a disc on the door's front face at handle height and swings with the leaf; it is
  meant to be up there, not on the ground (the "ground line" here is the kanji's base).
- `t+2 to t+3: mesh lock: SUNK INTO mesh gold key (gap -0.03u)` - the blade is meant to be
  inside the lock disc (that is the "blade is in the lock" goal at 0u apart); the overlap is
  the keyhole engagement, and it only shows while the key is in the lock.

In the render (overview.jpg): t+0.5 he holds the golden key up by its ring with a glint,
door shut behind him; t+2 the key is at the lock on the door leaf, his hand at the bow;
t+3.5 the door swings open on the warm room light and his hand lowers with the key. From
the seat (learner tiles) the man, the door and the key all read; the key is small but
visible against the door at every goalled moment. held.jpg shows the fist behind the ring
(palm against its flat side, never round it) from the front and left.
