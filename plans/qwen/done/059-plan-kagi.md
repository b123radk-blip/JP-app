# 059-plan-kagi — 鍵 "key" (card w1260490), scene `q-key-door`

**Idea (one sentence):** a man at a locked door holds out a long brass key, puts it into the keyhole, turns it with a
click, and the door swings open — the key's whole purpose, acted out.

**Why a child gets it:** on screen there *is* the meaning: a key (shaft, ring, teeth, seen in profile), a lock on the
door, the turn of the key, and the lit doorway the door opens onto. Nothing is labelled but the word itself.

**Files** (committed, not pushed): `plans/qwen/qplans/059-kagi/plan.md`, `.../goals.json`, `.../layout.json`.
Verb template: `unlock-open` (all seven of its goals are in `goals.json` with this scene's timings), plus
`visible guy3 ≥ 85` and `visible kanji ≥ 95`.

## Round 2: the two faults the watcher listed are fixed in the layout, not explained away

1. *guy3 PASSES INTO key (FistR)* — the blockout's reach went to the key's **middle**, so the fist sat inside the
   shaft. Fixed: the key now carries a 0.004u marker mesh named `grip` at local (0.055u, 0, 0.05u) — the point on the
   blade where the palm rests — and the hand reaches `"to": "grip"`. The blade lies against the edge of the fist
   (0.016u of skin to its surface), which is exactly what `a.grip` / `a.hold` with r = 0.016·u do in the built scene.
2. *key SUNK INTO guy3 (t 1.5, 3.5)* — that was the key's bounding box reading as "not held" while it was turned
   diagonally in mid-air, so the checker fell back to "what is it standing on". Fixed by taking the diagonal out of the
   scene: the key is held **in profile** (blade across the view, turn 90°, bow at his hand, teeth down), turns to lie
   along z only as it arrives at the lock, and rolls (−90°) **inside** the lock. The lock moved to the door's local
   x 0.38 (world x 0.66) so the key in the lock still overlaps the man's box.

While fixing them the key was rebuilt so it reads from the seat: the bow's ring now has its hole along the key's own x
(`ring.rotateY(Math.PI/2)`), so the learner sees a ring and not an edge-on line, and the two teeth point down in that
same profile plane. The shaft is 0.34u, the whole key 0.445u, and it shows **10%** of the kanji when held out.

**What could still look unnatural:** the key is held out sideways rather than up, so the "showing" beat points it at
the door instead of presenting it to the learner; the bow is out toward the learner while the key is in the lock, so the
hand is in front of the door; the door swings shut at the end only to close the loop; and the man stands close to the
door's free edge (its x 0.70 against his box from x 0.75), so a bigger lean would bring his arm into it.

**Last plan-check Goals line:** `## Goals the layout can check: 13 of 13 PASS` — no reach too far (0.17u from the
shoulder against a 0.3u arm), no snaps, `Faults measured over the whole loop: no measured faults at any moment` (also
with `inspect --scan 0.1`). `plan-lint`: 0 errors, 0 warnings.