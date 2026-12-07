# Report: 137-plan-nugu

**The idea in one sentence:** a man on a hot day stands wearing a big straw sun hat, hooks his hand under the brim,
**takes the hat off his head** (payoff 1.8 s, his bare head shows), **fans himself with it twice** at chest height, then
puts the hat back on and stands easy — the straw hat leaving his head into his hand *is* 脱ぐ.

**Why a child gets it:** the only actor is a person and the only thing that moves is a thing leaving his body into his
hand: he reaches up, the hat comes off, his head is bare, and he waves the hat in the air to cool himself — the same
motion a child sees when anyone takes a hat off. The hat is big on screen (20% of the kanji, `big` min 8 passes with
room), pale straw against the scene, and its brim reads as a hat (the object's own probes ask it). Two picture
questions carry it: "What is on his head at the start?" (a straw hat) and the strip 0.6 / 2.3 / 3.7 s ("the hat leaves
his head and he waves it in the air").

**What the plan measured before it was written (this is why the plan looks the way it does):**

- **Not shoes.** On the real `guy2` at ADULT the shoulders are y 0.55 and the arm is 0.28u, so a hand at foot height
  (y 0.01) is 0.54u below the shoulder — TOO FAR by 0.26u before any bow — and a shoe already on the foot is a body
  inside a prop. Plan.md carries the full justification for Opus.
- **Not the library `sun-hat`.** Its crown radius is 0.043u at real size against this model's 0.25u-wide head, and
  `wear` seats a hat where the head is as wide as its rim: real size perches (fits 2–55%), 2.4x still stuck out
  (fits 66%, the brim at eye level), and a hat whose crown fits his head would be 3x real — 0.6u across, wider than the
  man. So objects.json describes a new `straw-hat` at 2x real (scaleWhy) with a 1.45x brim, sized from his measured head
  (`headR(0.14) + 0.012`), worn with `wear(..., 0.137)`: the blockout measures that seat at the brim's underside y 0.88
  covering **100%** of the head and hair above it.
- **His own arm sets the choreography.** The hand can only reach y ≈ 0.83, so the hat is taken off at the brim's edge
  (the hand at (0.28, 0.77, 0.09), 0.27u from the shoulder), and while the hat rises over his head (4.3 s) the hand
  cannot follow — it waits under the brim and meets the hat on the way down. Every reach in the layout is 0.26–0.28u
  against a 0.28u arm: no TOO FAR.

**What could still look unnatural (for the builder and Opus to settle):**

- **`clear` FAILs in the blockout and is judged by hand once built.** Holding a hat means the fist is against its brim:
  the report counts 18–22 skin points of his fist inside the hat's surface at the grab and up to 46 where the brim
  passes his chin. Four layouts were tried (the fist at the brim's centre, outside its edge, below its rim, and lower
  down the fan); all still show some. The built hat is a thin disc the palm rests against, so this should read as
  contact — check `held.jpg` and only move `hatBrimEdge` (0.19u toward −x) if the fist is really inside the crown.
- The hat is held with the hand **under** the brim's right edge while he fans; if the built grip puts the palm inside
  the crown instead of against the brim, that is `grip`'s `toward` facing the wrong way (it must point from the hand up
  into the brim).
- The take-off lift is only 0.05u of rise (0.10u toward the kanji) with a 6° tip: that is what the arm can do above the
  head. If the built motion does not read as "off", the fix is a bigger tip (−10°) and more −x travel, not a higher lift
  — the hand cannot go above y 0.83.
- He does not look at the hat he fans with (the head stays toward the learner all loop, `glanceK: 0`), because looking
  57° down at it is past this neck's range (measured 65° off) and a second look window snapped his head 11° in a frame.
  The lint warning about the missing `looks` goal is answered in the plan's Lint notes.
- The fan strokes are small (0.04u each) because the hand must stay within the arm; if they read as too slight on the
  contact sheet, lengthen the hat's path and the hand's reach window together (the layout's keys and the hand points are
  written to be moved as a pair).

**Checks:**

- `node scripts/plan-lint.mjs plans/qwen/qplans/137-nugu/plan.md`: `plan-lint: 0 errors, 1 warning` — the warning is the
  missing `looks` goal, answered in the plan's Lint notes (reason above).
- `node scripts/plan-check.mjs w1416400 plans/qwen/qplans/137-nugu/layout.json --goals ...`:
  **`## Goals the layout can check: 20 of 21 PASS (2 more only once built)`** — the one FAIL is `clear`, above. Every
  reach OK (0.26–0.28u against 0.28u), **no snaps**, the loop ends where it starts, `fits` 100%, `big` 20%, `touches`
  0.01u while he fans, `moves down` 0.10u, `still` 0.02u / 1°, `visible guy2` 98%, `visible kanji` 100%, and the
  realism lines all PASS (no frozen interval, nothing slides, the body works with the hands, no held thing creeps).
- Files: `plans/qwen/qplans/137-nugu/{plan.md, goals.json, layout.json, objects.json}`, committed. No scene code written.