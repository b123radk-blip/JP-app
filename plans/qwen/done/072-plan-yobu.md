# Report: 072-plan-yobu (planner run, card w1266440 呼ぶ)

**The idea in one sentence:** a schoolgirl stands beside the word and calls her dog — her hand cupped to her mouth,
three white voice arcs fly from it to the dog, which answers with a happy pose and trots over to her; she calls once
more and it happily trots back home, so the loop closes where it started.

**Why a child gets it:** what is on screen *is* the meaning — she opens her hand to her mouth and calls, the white
arcs (the ")))" of a sound icon) travel from her mouth to the dog, and the dog *comes when it is called*; the second
call sends it home, so the call is the cause of both moves. The payoff (4.6 s: the dog's happy pose, her both hands
up, a burst above the dog) is the moment the calling works.

**What could still look unnatural (for the builder to watch in the renders):**
- the dog is a cube-pet with no head bone: its "answer" is the `gesture-positive` pose and the trot, not a head
  turn; if the pose reads as a shrug rather than joy, the burst and her hands-up carry it.
- the dog's turn keys pass through 360° (its face sweeps past the learner) at 6.3–6.8 and 7.5–7.9: a half-turn while
  it stands. If that reads as a snap or a spin, ease the two turn windows wider (0.5 s) — the goals do not measure them.
- the cupped hand sits at the live `a.at('mouth')` landmark; with the head turned 59–61° toward the dog the fist can
  cover part of her face from some angles. The offsets (0.02, −0.01, 0.05) keep it below the eyes; check `held`-style
  close-ups in the build's inspect run.
- the voice arcs are flat rings in the xy plane: from a side angle they thin to a wire. The seat view (front) is what
  counts; the orbit sheet's side tiles will show them edge-on and that is fine.

**Checks (last run, round 2):** `plan_lint`: **0 errors, 1 warning** (the `looks` one, explained below and in
plan.md). `plan_check` (layout on the real models, whole loop):
**## Goals the layout can check: 19 of 19 PASS**, "no measured faults at any moment", "no snaps, the loop ends where
it starts", all four reaches OK (0.22u against a 0.23u arm). `kit_try` on the real gal2: no snap at 1.2 / 4.6 /
5.7, head turn 59–61° (limit 75°), hips 0u. `npm test`: 78 pass, 0 fail.

## Round 2 (the watcher's two problems)

- **`plan-check FAIL she watches the dog while she calls (t+1.5 to t+2.3) … unknown goal`.** Cause: `scripts/lib/goals.mjs`
  — the file every `inspect.mjs` / `plan-check` run judges goals.json with — knows only `point + near`, `offset + from`,
  `visible`, `big`, `faces`, `rests`, `count`, `fits` and `clear`; its `motionGoal` list does not include `looks`, so
  inspect judged the goal itself and printed "unknown goal" at each moment, even though `scripts/lib/motion.mjs`
  measures it perfectly (`gal2's face is up to 25° off dog (needs ≤ 30°)` over t+1.5–2.3).
  **Fix without touching a library file** (the round-1 change to `goals.mjs` was reverted, correctly): the `looks` goal
  is out of `goals.json`, and the looking stays where it can be checked — the **layout** keeps
  `"looks": [{ "at": [1.02, 0.30, 0.02], "t": [0.4, 7.4] }]`, the beat timeline shows `gal2 head` turning 53° toward
  the dog at t+0.2–0.8 and back at t+7–7.53, and the body rules (`joints move as a body can`, `alive`) cover it.
  plan.md now says so, with the measured 25° and the command that measures it again, and warns the builder not to add
  a `looks` goal back. Goals count 20 → 19; every other goal is unchanged and still passes.
- **plan-lint's remaining warning** `no looks goal: nothing checks that the people watch what happens` is the same
  thing seen from the other side: the file the watcher wants clean (plan-check, no FAIL) and the file plan-lint wants a
  `looks` goal in cannot both be satisfied while `goals.mjs` stays as it is. Left standing and explained in plan.md.
  If Opus wants the warning gone, the one-line change is `g.looks != null` in `motionGoal` in `scripts/lib/goals.mjs`
  (a library file no agent may change) — plan 071-matsu has the same shape and the same problem.
