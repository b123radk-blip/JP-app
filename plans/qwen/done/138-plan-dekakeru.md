# NOT DONE (written by qwen-watch)

pi ended (0) after 22.6 min without a report. Last lines of its output:

```
Done. The plan for **w1598550 出かける (でかける, "to go out; to leave")** is complete and committed as `a8c65004` (branch `claude/project-thread-qtx77d`, **not pushed**).

## What was delivered
Four files in `plans/qwen/qplans/138-dekakeru/`: `plan.md`, `goals.json`, `layout.json`, `objects.json`.

**Story (idea 1):** a woman with a handbag at her front door turns the knob, the door swings open into warm morning light, she waves once and walks out through the doorway; the door shuts and she is back before it (loop restarts). New scene `q-go-out` (stub exists, no code yet — this is plan-only).

## Final verification
- **plan-check: 19 of 19 goals PASS** (2 probe goals BUILD until the scene exists), **no measured faults at any moment, no snaps**, the loop closes. Every reach inside the arm (knob 0.21u, bag strap crown 0.27u vs a 0.28u arm).
- **plan-lint: 0 errors, 0 warnings.**

## The hard-won geometry decisions (measured, not guessed)
- **Door swings *away* (+75°, into the house), not toward the learner.** A toward-the-learner swing swept the stopped hand through the slab — 4 numeric tuning tries failed before this structural fix. With the leaf sweeping to −z and the withdrawing hand at +z the two diverge, so the fist never meets the door.
- **Knob arcs with the leaf;** the right-hand reach runs 0.7–1.7 to cover its whole opening arc (satisfies the `unheld` rule); on the far arc the fist stops short but stays ~0.2u clear of the away-swinging leaf.
- **Handbag (library `bag3`) sits low** at (1.08, 0.12, 0.44) so the idle left fist/leg miss its body, and the return reach starts at 4.0 so the fist is on the strap crown by the time she is back (kills the t+4.5 fault).
- **No whole-loop `clear` goal** — documented in plan.md: plan-lint rejects a windowed `clear`, and the woman is `hidden` 2.8–4.3 while she is out (a hidden body reads as "not in the scene"). The whole-loop fault scan gates intersections instead and measures clear at every visible moment.

plan.md is fully re-synced to this final geometry (door direction, knob arc, wall/light/bag positions, walk keys, reach timings), and the commit message records the validation numbers and each decision.

```
