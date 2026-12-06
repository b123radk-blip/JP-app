# Report: 062-plan-yobu (planning only — no scene code written)

**The idea in one sentence:** a boy beside the word cups both hands round his mouth, tips in toward a friend standing far
away with her back turned, and shouts — five yellow arcs of sound cross the gap between them, her head whips round, then
her whole body turns round to face him and she lifts a hand and waves, while he beckons her over; then everything goes
back to the start pose so the loop can call again.

**Why a child gets it:** three things on screen *are* the meaning and none of them needs a word: the cupped hands at his
mouth and his body leaning in (he is shouting), the arcs of sound travelling away from him across open space (the shout
goes *to* someone), and the far-away person turning round and answering (she was called). Neither of them walks, nothing
is held, and the two stand 0.78u apart head to head, so "calling across to someone" is the only thing the scene can be.
It is unlike the rest of the batch: no waiting, no door or key, nothing worn, no walking in from off the picture, no
prop at all — just two people and the sound.

**What could still look unnatural (for the builder and Opus):**

- **She never comes.** A friend who walks toward him cannot be back where she started when the loop closes, and one who
  walks off again looks as if she reversed, so the "come" is only *asked for*: his beckoning hand at 4.5 to 5.4 s. If
  Opus wants her to arrive, that is a new design (and a loop that does not close), not a number.
- **Her turn passes through "facing +x".** The layout keys her 160° → 140° → 20°, so between 2.5 and 3.3 s she swings
  past facing the open field for a moment before she faces him. It reads as a quick turn round, but if Opus dislikes the
  swing, the fix is a key or two, not a redesign.
- **The cupped hands sit at y 0.63, just under his mouth (0.71).** Aiming them at the mouth itself is 0.31u from his
  shoulder against an arm of 0.23u and `plan_check` calls it TOO FAR (the real `handTo` IK does reach the mouth — I
  measured it with `kit_try` — but the layout's bone-distance rule does not allow it). The plan keeps the checked point.
- **Her answer is a reach plus a hand-drawn wobble, not `a.wave`.** `a.wave('R', 1, t)` measured on her puts the hand at
  (0.94, 0.76, −0.17), which the layout scores 0.35u from her shoulder (TOO FAR); the plan's (0.98, 0.62, −0.24) is 0.19u
  and `wob` supplies the side to side. A builder may prefer the gesture and lose the reach check.
- **The arcs are the weakest link**: 7% of the kanji's size at the seat (goal min 5), and their left end already hides 4%
  of the girl from the learner. They are one instanced mesh with `flies`, so no goal measures their travel — only that
  they show while he shouts (1.6 to 3.2 s).
- `q-call` is a stub that draws nothing, so nothing in this run measured a built scene: every number comes from the
  blockout (`plan_check`) on the real `guy2` and `gal2` models and the made arcs.

**The last plan-check Goals line:**

```
## Goals the layout can check: 20 of 20 PASS
  PASS the sound waves show big (t+1.6 to t+3.2): 7 moments, e.g. t+1.75: shows 7% as big as the kanji (needs ≥ 5)
  PASS the learner sees the boy who calls: 35 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the friend he calls to: 35 moments, e.g. t+0: 96% visible (needs ≥ 55)
  PASS the learner sees the word: 35 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he lifts both hands to his mouth to shout: guy2 right hand moves up 0.41u (needs ≥ 0.08)
  PASS and his other hand too: guy2 left hand moves up 0.4u (needs ≥ 0.08)
  PASS his hands stay cupped at his mouth while he calls: 0u apart (needs ≤ 0.1)
  PASS she turns round at his call: gal2 turns 124° (needs ≥ 60)
  PASS she answers: her hand comes up beside her head: moves up 0.39u (needs ≥ 0.06)
  PASS he beckons her over: moves up 0.23u (needs ≥ 0.05)
  PASS she waves back: moves up 0.39u (needs ≥ 0.05)
  PASS he never leaves his spot / she never leaves her spot: 0.09u / 0.07u (needs ≤ 0.12)
  PASS the two are far apart: 0.78u (needs ≥ 0.6)
  PASS nothing passes through the boy / the girl
...
## Faults measured over the whole loop
  no measured faults at any moment
```

All five reaches OK (0.21 / 0.23 / 0.21 / 0.19 / 0.18u from the shoulder against an arm of 0.23u), no TOO FAR, no snap,
the loop ends where it starts. `node scripts/plan-lint.mjs plans/qwen/qplans/062-yobu/plan.md`: **0 errors, 0 warnings**.

Files: `plans/qwen/qplans/062-yobu/plan.md`, `goals.json` (16 goals), `layout.json`, committed as `Qwen plans 呼ぶ
(task 062)`. Not pushed.