# 054 — 鍵 (key), card w1260490 — plan report

**The idea.** A man puts a big brass key into a locked door's lock, turns it, pulls it out, and the
door swings open into warm light; he brings the key back and the door shuts, so the loop starts over.

**Why a child gets it.** Everything on screen *is* the meaning: the thing in his hand is a key (bow,
shaft, teeth), it goes into a keyhole on a door, it turns there, and the door opens. Nothing is a
symbol for it. The key is the biggest thing moving, it is held in a fist the whole loop, and the door
is 107% of the kanji's size, so both read at a glance from the learner's seat.

## What changed in round 2

The round-1 layout aimed the man's right hand at the key's **bounding-box middle**, which sits behind
the bow, on the shaft: the fist was inside the key at every moment and, when the key went into the
lock, his fist and forearm were inside the door too — eight PASSES INTO faults over the loop.

- The hand now reaches four **fixed fist points**, each 0.143u to the man's side and 0.045u above the
  bow's centre of the moment, chained window to window (`0 – 1.0`, `1.0 – 3.2`, `3.2 – 5.6`,
  `5.6 – 8`), so the palm rests on the bow's rim instead of over the shaft.
- The man moved from x +0.84 to **x +0.95**: at +0.84 his arm folded (0.09u of a 0.3u arm) and the
  elbow's swing put his forearm through the key; at +0.95 the reach is 0.15 – 0.21u, nearly straight,
  and the elbow clears the key. He is still 100% in the picture.
- The key's travel is now sampled on the reach's own 0.4 s smoothstep (keys at 3.28 / 3.36 / 3.44 /
  3.52 and 5.68 … 5.92), so the blockout's hand and key travel together the way the built scene's
  parented key will; the `touches` gap is 0.019u at its worst, inside the 0.02u goal.
- The layout marks the key `"flies": true`: the blockout cannot parent the key to the hand, so
  without the flag the support check calls a key held in the air FLOATS ABOVE. In the built scene
  `a.hold` parents it and it reads as held; the flag changes no other check.

`node scripts/plan-lint.mjs plans/qwen/qplans/054-kagi/plan.md` → **0 errors, 0 warnings**.

## What could still look unnatural

- One arm does everything: the door swings shut with no hand on it (the loop's own device). A builder
  who wants it honest could have him push it with the key hand on the way back.
- He stands still in `Idle` the whole loop, so the door's swing has no weight from him. The check's
  "the body works with the hands" passes, but a small turn of the chest toward the door as it opens
  would read better.
- The grip is measured, not built: the layout's fist is 0.019u off the bow's rim. The built scene must
  use `a.grip` / `a.hold` at 0.105u or the fist will swallow the ring (the user should check this in
  the headset; nobody can test one from here).
- The key is small against the door (10% of the kanji's size, the goal's floor is 8): from far away
  the turn may be hard to see, though the door opening carries the meaning anyway.

## Last plan-check

`node scripts/plan-check.mjs w1260490 plans/qwen/qplans/054-kagi/layout.json --goals
plans/qwen/qplans/054-kagi/goals.json`

    Goals the layout can check: 15 of 15 PASS
    The reaches: guy3 right hand 0.16 / 0.21 / 0.16 / 0.16u from the shoulder, arm 0.3u; OK
    Faults measured over the whole loop: no measured faults at any moment