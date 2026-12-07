# Report: 136-plan-neru

**The idea in one sentence:** a man already lying in his bed (on his side, head on the bed's own pillow, face toward
the learner) gives one last yawn, then Z letters pop up one by one above his head and drift away while he nuzzles into
the pillow and lies still breathing — the lying-in-bed with the Z letters *is* 寝る.

**Why a child gets it:** what is on screen is the meaning: a person lying down in a bed (headboard, pillow, blanket
all read as a bed from the seat, 49% of the kanji's size) with letters floating up from him — the universal picture of
falling asleep. The yawn is the turn (he was awake), the Z letters are the payoff (0.3 s after the yawn ends), and the
stillness afterwards is the result. No word needed: the seat probe asks "What piece of furniture is in the scene?"
and the strip asks what changes from picture 1 to picture 3.

**What could still look unnatural (for the builder and Opus to settle):**

- The blockout models the yawn as a hand reach to (0.52, 0.27, 0.05) — 0.19 u from the shoulder, inside the arm, but
  that point is at his chest, not his mouth: lying on his side the mouth is 0.39 u from the right shoulder, past his
  0.28 u arm, so the built scene must use `toMouth('R', bump(v, 0.5, 0.8))`, whose IK stops the fist at his chin. If
  the fist ends up looking like it touches his cheek, that is the clamp, and it is fine (a hand resting on a thing may
  show a few points).
- His side rests 0.005 u into the blanket's top and his crown clears the headboard by 0.03 u: measured, no fault, but
  the margin is thin — if the built model sinks or the crown clips the headboard, move the feet key x (1.20) by ±0.02
  before anything else.
- The Z letters are small white planes in the air on purpose (`userData.flies = true`); if the built inspect still
  lists them as floating, it is meant.
- The sleeper's eyes are open dots (the model has no eyelids); the Z letters and the stillness carry "asleep". The
  `sees` goal measures 82% at t+2 on the layout.

**Checks:**

- `node scripts/plan-lint.mjs plans/qwen/qplans/136-neru/plan.md`: `plan-lint: 0 errors, 1 warning` — the one warning
  (`looks`: no looks goal) is answered in the plan's `## Lint notes`: the only actor is the sleeper himself, who is
  falling asleep and has nothing to look at; there is no watcher.
- `node scripts/plan-check.mjs w1360010 ... --goals ... --times 0.3,1.0,2.2,4.8,7.0`: reach `0.19u from the shoulder,
  arm 0.28u; OK`; `Faults measured over the whole loop: no measured faults at any moment`; no snaps.

**Last plan-check Goals line:**

    Goals the layout can check: 14 of 14 PASS (2 more only once built)

(the two BUILD lines are the picture questions, asked once the scene is built)

**Files:** `plans/qwen/qplans/136-neru/plan.md`, `goals.json`, `layout.json`, `objects.json` (the bed is the library
object `bed`, k 1, real size; its own pillow and blanket are used, none drawn by hand).