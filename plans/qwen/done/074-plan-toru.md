# Report: 074-plan-toru (planning task, card w1298790 撮る)

**The idea in one sentence:** a man raises a chunky camera with both hands and aims it at a woman beside him; a
white-gold star flash pops at the lens and she throws both hands up in delight; he lowers the camera and they stand
easy again.

**Why a child gets it:** what is on screen *is* the meaning — a person holding a camera-box-with-a-lens up at another
person, a star-flash going off at the lens, and the person being photographed throwing both hands up in delight.
Camera + flash + reaction is how 撮る is done in real life, and the flash-and-hands-up is the moment the meaning
lands (the payoff at 3.6 s).

**Files:** `plans/qwen/qplans/074-toru/plan.md`, `goals.json`, `layout.json` (committed as "Qwen plans 撮る (task 074)").

**Rounds:** round 1 held the camera too high (TOO FAR reaches, head through it); round 2 lowered and narrowed it but
the girl's two ground hops left a FLOATS ABOVE fault the watcher fails the plan on; round 3 replaced the hops with the
hands-up reaction at the flash — her feet never leave the floor, and the fault list is empty.

**Checks (last runs):**
- `plan_lint`: `0 errors, 1 warning` — the warning is the missing `looks` goal, explained in plan.md: `scripts/lib/goals.mjs`
  calls a `looks` goal unknown and FAILs it (library file, not changeable), so each person's look is in the layout
  (`"looks": [{ "at": ..., "t": [0.4, 6.2] }]`, one long window each) and is to be read off the `motion` timeline
  (`guy head` / `gal2 head` lines) while building.
- `plan_check`: **23 of 23 PASS, no snaps, no reach TOO FAR, and the whole-loop fault list is empty** ("no measured
  faults at any moment"). The girl's reaction keeps her feet planted, so nothing floats.

**Last plan-check Goals lines (verbatim):**
- PASS the camera shows big: t+0: shows 7% as big as the kanji (needs ≥ 5)
- PASS the flash goes off at the lens at the payoff (t+3.6 to t+4): t+3.75: shows 8% (needs ≥ 5)
- PASS dad raises the camera up to aim it (t+1 to t+1.6): camera moves up 0.14u (needs ≥ 0.12)
- PASS the camera stays up while the flash goes off and she reacts (t+1.8 to t+4.5): drifts up to 0u (needs ≤ 0.02u)
- PASS dad lowers the camera again at the end (t+4.6 to t+5.2): camera moves down 0.14u (needs ≥ 0.12)
- PASS the girl's hands fly up when the flash goes off (t+3.6 to t+4.2): gal2 left hand moves up 0.49u (needs ≥ 0.2)
- PASS dad's left hand holds the camera at rest / while it is up / right hand too / back at rest: 0.005–0.016u from skin to surface (needs ≤ 0.04)
- PASS the learner sees dad 94% / the girl 100% / the word 100%; the camera reads 87% (needs ≥ 25)
- PASS nothing passes into dad / the girl / the camera: nothing passes into it at all 30 moments
- PASS moves smoothly (no snaps, the loop ends where it starts); joints move as a body can; alive; nothing slides by itself; the body works with the hands; tools go and come back

**What could still look unnatural (for the builder and Opus):**
- The camera is held at chest-chin height (y 0.40 → 0.54), not at his eye: his 0.27u arms and head put any higher
  hold through his head (measured: at y 0.66 his head and neck brushed the camera's top corner). It reads as holding
  the camera up to shoot, but it is not the eye-level pose.
- The two people stand in profile facing each other (−73° / +70°), so their faces are half turned away; the looks
  (`alive`) turn each head toward the other, and the girl's face stays a little toward the learner.
- His fists rest ~0.01–0.03u off the camera's sides (grip r 0.13·u, verified with `kit_try`: fists at the camera's
  two sides, skin just off the surface) — close enough to read as held, not flush.
- The flash covers the camera for ~0.5 s at the payoff (measured 28% visible at t+3.5 in round 2, before the flash
  was moved and enlarged); that is the point of a flash, and the `visible` goal is set to 25 for it.
- The girl's hands fly up over the reach's 0.4 s ease (measured 0.49u up at the flash): a fast but readable "yay!" —
  if it ever reads as a wave instead of joy, raise the target hands a touch and shorten the hold, never add a hop
  (a hop is a FLOATS ABOVE fault the watcher fails the plan on).