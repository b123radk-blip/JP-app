# Report: 065-plan-haru (plan for 貼る, card w1427900)

**The idea in one sentence:** a woman turns to a little wall section, sets a white poster with a red sun on it,
presses it flat with her palm, lets go — and it stays stuck on the wall while she looks at it and nods; the poster
then shrinks away and grows back in her hand so the loop closes.

**Why a child gets it:** the whole meaning is in the chain of gestures with no words: paper in hand → up onto a
vertical surface → a palm press-and-smooth → the hand comes off and the paper does not come with it. The letting go
on a wall (not a table top, unlike 置く) plus the flat pressed paper is the one thing that reads as 貼る.

**Files:** `plans/qwen/qplans/065-haru/plan.md`, `goals.json` (13 goals), `layout.json` (blockout, loop 8),
committed as "Qwen plans 貼る (task 065)".

**What could still look unnatural (for the builder to watch):**
- The poster carries `userData.flies = true` for the whole loop: it is stuck on a vertical wall, and without it the
  fault scan calls it FLOATING at every moment. It skips FLOATS ABOVE only — if a built scene shows the poster
  "floating" while held, do not remove the flag.
- The press is a small slide down the poster's left edge (0.95, 0.52, 0.024) → (0.955, 0.47, 0.024) with the grip's
  `r` at half the poster's width (+0.005u while pressing). If the built palm sinks into the paper, raise `r`; if the
  `touches` goal fails, lower it. The blockout's hand is a point reach, so its lumpy carry chain is a layout device
  only — the built scene rides one `grip` on the poster's live middle.
- The nod at 4.9 (`a.turn('Head', 0.15 * bump(v, 4.9, 0.7))`) is small on purpose; if it reads as nothing, keep it —
  the `still note` and `beyond` goals carry the beat.

**Rounds:** round 1 — first blockout: 3 TOO FAR reaches (the press targets were past her arm) and `clear gal2`
failing at 1.75 / 2.25–2.5 / 3.25 (the eased hand crossing the moving poster's edge), plus FLOATS faults on the
poster (vertical wall) and a red-disc-over-blue-stripe fault. Fixed: feet 0.66 → 0.70, work turn 55° → 45°, rest
turn 15° → 0° (the rest reach was 0.30 from the shoulder), the note path given smoothstep-matched keys so the hand
chain stays a hand-width off the moving edge, the press moved from the poster's face to its left edge, the blue
stripe dropped, `flies` added. Round 2 — press z 0.07 → 0.024 (the face-press measured 0.025–0.031 of skin gap,
FAIL; the edge-press measures 0.012, PASS). Round 3 — goals raised (note `big` min 15, measured 24%) and a
`visible note` goal added: 17 of 17.

**Last plan-check:** `node scripts/plan-check.mjs w1427900 plans/qwen/qplans/065-haru/layout.json --goals
plans/qwen/qplans/065-haru/goals.json --times 1.8,2.5,3.0,4.5` —
**17 of 17 PASS**, every reach OK (0.19 – 0.29u against her 0.28u arm), no snaps, the loop closes, nothing slides,
every held move has the body in it, and "no measured faults at any moment". `plan-lint`: **0 errors, 0 warnings**.
The seat picture at 1.8 / 2.5 / 3.0 / 4.5 reads at a glance: woman, wall, poster going up, pressed flat, stuck.