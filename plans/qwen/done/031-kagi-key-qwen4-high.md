# Report: 031-kagi-key-qwen4-high

## What I changed

Round 3 (the only round with a report; round 2's pi session timed out and its work is the scene I started from):

- `src/effects/vignettes/q-key-door.js`: the man moved from the plan's `X(0.56)` to `X(0.48)` — at 0.56 his body and
  extended arm sat between the seat camera (at x 0) and the key, and the "the key shows big" goal measured 0% at
  t+1.5 to t+2.5 and t+7.5 (the whole key inside his silhouette). At 0.48 he still reaches the bow with his left arm
  (grip unchanged, hand still 0u from the key) and the fist stays clear of the key's box.
- `src/effects/vignettes/q-key-door.js`: the approach point in front of the lock now also rides 0.1u toward the viewer
  (`PAPP.z += 0.1 * u`), so while the blade lines up (t+1 to t+1.6) the key passes in front of the man's arm instead
  of behind it; the last segment into the lock is still straight along the door's back direction.
- `src/effects/vcat-qw.js`: the catalog cost 6 -> 7 (`pdc('guy3') + 7`). The built scene was 17 dc against a declared
  16 — a mismatch that was already there when round 3 started (I checked it with the change stashed); the plan says to
  set the cost so the cost check passes.

No other changes. The two whole-loop faults are the design: the door panel sits inside the frame opening (the frame's
box overlaps the door's box; visually the door is in the frame), and the lock floats 0.41u above the ground because the
plan puts it on the door at y 0.44.

## Where I left the plan, and why

Two numbers deviate from the plan's words, both to satisfy the plan's own goals (read-from-the-seat: "move the blocker
aside or the thing forward"):

- the man stands at x 0.48 instead of 0.56 (occlusion, above);
- the approach point is 0.1u nearer the viewer than "0.1u along the door's back direction", so the aligning move is a
  short diagonal and the final slide into the lock (t+1.6 to t+1.85) is still straight in along the blade.

## Checks

- `node --check src/effects/vignettes/q-key-door.js` — printed nothing (SYNTAX-OK).
- `npm test`: `ℹ tests 64 / ℹ pass 63 / ℹ fail 0`, `content check ok: 855 cards`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-key-door$"`: `701 recipes, 0 cost mismatches`.
- `node scripts/orbit.mjs w1260490 --out plans/qwen/renders/031-kagi-key-qwen4-high.jpg` — rendered (six angles, two
  moments each).
- `node scripts/inspect.mjs w1260490 --goals plans/qwen/goals/031-kagi-key-qwen4-high.json --loop 8 --times
  0.5,2.0,3.5 --out plans/qwen/renders/031-kagi-key-qwen4-high` — exit 0.

## Goals (last run, `check_goals`, loop 8)

## Goals: 10 of 10 PASS

  PASS he holds the key by its bow at first (t+0 to t+1): 3 moments, e.g. t+0: 0u apart (needs ≤ 0.04)
  PASS his hand stays on the key while it goes in and turns (t+1 to t+3.4): 5 moments, e.g. t+1: 0u apart (needs ≤ 0.04)
  PASS the key's blade is in the lock (t+1.85 to t+3.3): 3 moments, e.g. t+2: 0u apart (needs ≤ 0.01)
  PASS the door swings open (t+3.1 to t+5.4): 4 moments, e.g. t+3.5: 0.07u apart (needs ≥ 0.06)
  PASS the door is shut at first (t+0 to t+2.2): 5 moments, e.g. t+0: 0u apart (needs ≤ 0.03)
  PASS nothing passes through him (his hand against the key's bow, never through the door): 16 moments, e.g. t+0: nothing passes into it
  PASS the learner sees him: 16 moments, e.g. t+0: 99% visible (needs ≥ 85)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the key shows big: 16 moments, e.g. t+0: shows 2% as big as the kanji (needs ≥ 1)
  PASS the door shows big (t+0 to t+2.2): 5 moments, e.g. t+0: shows 82% as big as the kanji (needs ≥ 40)

## What I see in the render

- front: the man stands right of the kanji with the gold key by its bow, blade toward the door's lock; door shut, warm panel beside it.
- right side: the door and the light panel read as flat slabs from this angle; the man is behind the door's edge — a review angle, not a fault.
- top: the door's top and the moon glow; the key is a thin gold line by the man's hand.
- back-left: the man from behind at the door, key in his left hand, kanji beyond — fine.
- front-right: the key, bow ring and all, clearly in his hand at chest height — the clearest read.
- low front: the man, door and key together under the kanji; the key visible against the door.
- Faults left: the two the design owns (door inside the frame opening; the lock at door height). `held.jpg`: the palm
  rests against the bow's flat side, the blade points at the lock from front, left and right — the fist is not round
  the ring. `overview.jpg` learner tiles at t+0.5 / t+2 / t+3.5: the key shows as a small gold shape at the lock at
  t+2 and rides in his hand at t+3.5; a child would read "man puts key in door lock".

## Inspection

POSSIBLE FAULTS (last run):

  - T4 mesh lock (black #101010): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.41u)

This is the plan's own lock: on the door's front face at y 0.44, so it is 0.41u above the ground by design. The whole-loop
scan also lists the frame posts "SUNK INTO" the door (gap −0.85u) at t+0 to t+2 — the door panel standing inside the
frame's opening; the boxes overlap because the door is in the frame, which is what the plan asks for. No other faults:
bodies passing into things: none; guy3 99% visible; the kanji 100% visible.

## Round 3

Changed: the man from x 0.56 to x 0.48 (his body hid the key from the seat), the approach point +0.1u toward the
viewer (the key passed behind his arm while lining up), and the catalog dc 16 -> 17 to match the build (the mismatch
predated this round). Result: **10 of 10 PASS** (was 9 of 10; "the key shows big" failed at t+1.5, t+2, t+2.5, t+7.5),
whole-loop faults unchanged (the two above, both the design). npm test pass 63 / fail 0, cost check 0 mismatches,
inspect exit 0. Rendered and looked at orbit, overview, held and faults sheets.