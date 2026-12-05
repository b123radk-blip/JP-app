# Loop: 049-kagi-qplan.md

Model: qwen4 (Qwen 4 35B A3B (qwen4-local)): pi --provider qwen4-local --model qwen4-35b-a3b --thinking high; repair rounds --thinking high.

Started 2026-12-05T19:46:59.484Z at 7821091.

## Round 1: Qwen builds
pi (qwen4): 0 after 19.0 min.
Watcher's checks: npm test passed; ## Goals: 20 of 20 PASS
```
  PASS the key shows big when he holds it up (t+0 to t+0.9): 2 moments, e.g. t+0: shows 10% as big as the kanji (needs ≥ 7)
  PASS the learner sees the key in his hand (t+0 to t+0.9): 2 moments, e.g. t+0: 97% visible (needs ≥ 70)
  PASS his right hand is at the lock while the key is in it (t+1.7 to t+2.7): 2 moments, e.g. t+2: 0.18u apart (needs ≤ 0.3)
  PASS the key is out of the lock before the door moves (t+3.4 to t+3.6): 1 moments, e.g. t+3.5: 0.12u apart (needs ≥ 0.1)
  PASS nothing passes into the man (the key in his hand is his, not a fault): 16 moments, e.g. t+0: nothing passes into it
  PASS nothing passes into the key: 16 moments, e.g. t+0: nothing passes into it
  PASS the learner sees the man: 16 moments, e.g. t+0: 97% visible (needs ≥ 85)
  PASS the warm doorway shows behind the open door (t+4.6 to t+5.6): 2 moments, e.g. t+5: 37% visible (needs ≥ 30)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the door shows big: 16 moments, e.g. t+0: shows 128% as big as the kanji (needs ≥ 12)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it: every move has a cause
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving: every long move of a held thing has the body in it
  PASS tools go and come back: a held tool used in strokes returns between them: no held thing creeps one way in steps
  PASS the key goes into the keyhole (t+0.9 to t+1.8): key moves away 0.09u (needs ≥ 0.08; all of it: down 0.15, away 0.09, left (toward the kanji) 0.05)
  PASS the key turns a quarter turn in the lock (t+1.8 to t+2.6): key turns 90° (needs ≥ 60)
  PASS the key stays in the lock while it turns (t+1.9 to t+2.5): key drifts up to 0u and turns up to 82° (needs ≤ 0.02u, ≤ 90°; worst near t+2.5)
  PASS the door swings open (t+3.6 to t+4.6): door turns 70° (needs ≥ 60)
  PASS the door swings shut again before the loop ends (t+5.6 to t+6.6): door turns 70° (needs ≥ 60)
  PASS his right hand holds the key the whole time (t+0 to t+8): 33 moments, e.g. t+0: 0.008u from skin to surface (8 of 475 skin points within 0.01u); to meet the hand the key would move 0.007u left (needs ≤ 0.03)
```
local reviewer reviews (call 1 of 2)
local qwen4: approve

> All 20 goals PASS with no snaps, every beat within 0.07 s of the plan, and the key contact, sizes and visibility all measured well inside their windows. The three remaining fault lines are plan-sanctioned (key tip in the lock face), the knob is a door fitting the plan exempts like the lintel, and the single 6-point forearm graze at t+3.5 is documented with every alternative measured worse.

## Outcome: APPROVED by local qwen4 (19.6 min, 1 local review call)
