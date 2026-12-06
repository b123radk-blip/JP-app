# Report: 080-plan-tsukeru

## What I did
Planned the card つける (w1610400, "to turn on; to switch on") as a new scene `q-switch-on2`, in four checked stages.
Files: `plans/qwen/qplans/080-tsukeru/plan.md`, `goals.json`, `layout.json` (committed as "Qwen plans つける
(task 080)"). No scene code written.

**The idea in one sentence:** at night a girl lifts a TV remote toward the dark screen, presses its red button, and
the screen blazes yellow with a star pop while she watches — then she presses it back off so the loop closes.

**Why a child gets it:** what is on screen *is* the meaning — a hand presses a remote and a dark TV screen becomes a
lit one; it matches the card's own sentence (テレビをつけて). It is a different story from `q-switch-on` (a woman
pushing a wall knob under a bulb) and from the blind list's scenes; the three scored ideas are in plan.md's `## Ideas`
(remote + TV 10, a lantern's pull chain with no person 8, a flashlight 8).

## How it was checked
- `plan_lint`: **0 errors, 0 warnings**.
- `plan_check` (times 1.6, 2.5, 4.5, 6.3): last Goals line:
  `## Goals the layout can check: 15 of 17 PASS` — the two FAILs are the `looks` goals printing "unknown goal" in
  inspect's stage (inspect's goals.mjs does not know motion goals, and the watcher reverts any fix — `git log
  scripts/lib/goals.mjs`; plan 071 hit the same). The real check for them is motion.mjs, which I ran on the layout:
  `## Motion goals: 10 of 10 PASS` (her face 5–7° off the screen, needs ≤ 30). No TOO FAR reach (0.18–0.26u from the
  shoulder against her 0.28u arm), no snap, `no measured faults at any moment`.
- `kit_try`: the grip + hold on the remote works (hand at the lift point, remote 0.055u from the fist centre against
  the palm); it also showed `hold` does not aim the remote, so plan.md tells the builder to turn it about the palm.
- Seat numbers: the girl is 100% visible at 131–135% of the kanji, the TV shows 43% (goal 12), the screen 20% (goal
  8); seat.jpg reads: kanji left, girl with remote middle-right, TV at the right edge, label clear.

## What could still look unnatural (for the builder and Opus)
- The screen's dark → glowing swap is a material blend (1.75–1.9 s, and back 6.5–6.65 s); a hard switch would snap.
- The second press (6.0 s) is the loop's reset — the light goes dark again; plan.md says the meaning is the first
  press, and the beat table keeps every change returning by t = 8.
- One kit fact cost a round and is written into plan.md: a named mesh must carry its own `.position` (not an offset
  baked into the geometry), or the motion tracks and `looks` goals measure the group's origin (her face measured 43°
  off "the screen" that was really the TV's base).
- The girl's body turn is 30° toward the TV: at 0° her neck could not cover the screen (the looks goals measured
  43–47° off even when the head tracked well), and at 50° the lift reach became TOO FAR.