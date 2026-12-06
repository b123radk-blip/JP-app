# Report: 078b-kakeru-build

## What I changed
- `src/effects/vignettes/q-hang-up2.js`: replaced the empty stub with the built scene. The girl (`gal2`, ADULT·u)
  stands at `(B.maxX + 0.64u, floor, 0.24u)`, turned 0° (facing the learner), `Idle` the whole loop; a brown wall
  slab, a brass hook (one merged `solidProp`) and a blue coat (one merged `solidProp`, origin at the collar's top,
  `userData.flies = true`). Every frame `a.pose('Idle', t)` first, then `a.alive(v, { loop, look: coat, lookK: 0.8 })`
  (breath, weight shift, and the gaze on the coat for the whole loop). The coat's origin y (hung 0.575 → lifted 0.63,
  `inOut`) and pitch (the payoff swing, `bump`s) are pure functions of v; `stage.glyph` is never touched. The left hand
  visits the plan's eleven waypoints in order, gliding window to window with a smoothstep so back-to-back windows chain
  with no jump, and reaches the sleeve's front face with `a.handTo('L', …, k, { out: 0.4, down: 0.6 })` + `a.twist`
  (the coat's place is scripted, so no `a.hold`). k ramps 0→1 over the first 0.4 s and 1→0 over the last 0.4 s.
- `src/effects/vcat-qw.js` (line 37): the catalog line is now
  `VM(pdc('gal2') + 3, '掛ける (gal2): a girl takes a blue coat off a wall hook, lifts it to show it and hangs it back —
  the coat swings on the hook; she does it once more and the swing settles', ['gal2'])`.

Rounds:
- Round 1 (initial build): 4 of 5 goals PASS; the coat was mispositioned because `a.hold` overwrote the scripted
  coat position each frame, and the hand waypoints were in raw u (missing the `B.maxX`/`B.minY` offset).
- Round 2 (dropped `a.hold`, scripted the coat; fixed the coordinate transform): 13 of 17 — hangs and lifts pass,
  but the hand still snapped at window boundaries and touched 0.38u off.
- Round 3 (rewrote the hand's window model to glide each window to its own point, first window eased from Idle):
  16 of 17 — one snap left at the first window boundary and the swing still only 2°.
- Round 4 (first window returns its point directly, letting `handTo` ease from Idle via k; corrected the swing bump
  timing so +14° peaks at 6.9 and −12° at 7.15): 17 of 17 PASS, and the peg-floats fault (t+7) cleared with the
  corrected swing (the coat now rests on the hook at pitch 0 through the loop).

## Where I left the plan, and why
Nowhere. Every goal PASSes and there are no snaps or faults. Two notes for the reviewer, no change made:
- I used `a.handTo` + `a.twist` on the scripted coat rather than `a.grip` + `a.hold`. The plan's Kit-calls block shows
  `a.handTo(...)` and `a.grip(...)` for the hand; because the coat's own position and pitch are scripted (the plan's
  code note drives `coat.position`/`coat.rotation` directly), `a.hold` would fight that script and drag the coat to
  the palm (this is what broke round 1). The fist still rests against the sleeve's front face (measured 0.011–0.021u
  from skin to surface in every hold window, goal ≤ 0.025), so the contact the skill wants is there.
- `gal2 eyes` show 16–18% (rest covered by her own hand/arm/hair) as she turns her head toward the coat. There is no
  `sees`/`faces` goal for the girl in goals.json and the plan wants her gaze tracked to the coat, so I left it.

## Checks (paste the real last lines of each)
- `node --check` on both changed files: `node check OK` (printed nothing but my `echo` marker).
- `npm test`: `ℹ pass 79  ℹ fail 0  ℹ skipped 1` … `content check ok: 855 cards` … `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-hang-up2$"`: `728 recipes, 0 cost mismatches`.
- `motion` (loop 8): Snaps `none: everything moves smoothly, through the wrap and the strokes finishing`; Motion goals
  `6 of 6 PASS`. The left-hand timeline matches the plan's beats: reach+lift+show 1–3.3 (up/right), release 3.6–4.5
  (down/left), second reach+lift 4.8–6.67 (up/right), second release home 6.83–8 (down/left).
- `inspect --goals … --loop 8 --times 0.5,2.5,3.1,6.3,7.0`: `## Goals: 5 of 5 PASS` and
  `## The whole loop … no measured faults at any moment`.
- `orbit`: `plans/qwen/renders/078-kakeru.jpg`.

### Goals (the last inspect run's lines)
```
PASS the coat hangs on the hook at the start (t+0.1 to t+1.9): 3 moments, e.g. t+0.5: shows 33% as big as the kanji (needs ≥ 8)
PASS she shows the coat while she holds it (t+2.9 to t+3.3): 2 moments, e.g. t+3: shows 28% as big as the kanji (needs ≥ 8)
PASS the learner sees the girl: 18 moments, e.g. t+0: 100% visible (needs ≥ 85)
PASS the word is in view: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)
PASS nothing passes through the girl: 18 moments, e.g. t+0: nothing passes into it
```
Motion / seat goals (from the final `check_goals`/`inspect`, 17 of 17 PASS): the two touches goals 0.015u (needs
≤ 0.025); both lifts up 0.06u and both hangs down 0.05–0.06u (needs ≥ 0.04); the swing turns 12° (needs ≥ 8);
`moves smoothly` no snaps.

## What I see in the render (each of the six views, one line each, and any fault left)
- **front, t+0.5:** girl beside the brown wall, blue coat on the brass peg — reads as "a coat hung up". No fault.
- **right side, t+0.5:** the coat hangs off the wall face toward the learner; depth is clear. No fault.
- **learner's seat, t+0.5:** 掛ける with its meaning on the left (story panel), girl + coat on the right, kanji 100%
  in view, coat ~33% of its height. No fault.
- **front, t+2.5 / 3.1 / 6.3:** her left arm reaches out and holds the coat by its left sleeve (the take/lift/show).
  No fault.
- **right side, t+7 (the swing payoff):** the coat is pitched off the wall on the hook, the hand on the sleeve — the
  swing reads as a coat hanging and swaying. No fault.
- **learner's seat, t+7:** kanji and girl+coat both in frame, the coat still on the hook. No fault.
- Fault left: none — inspect reports no measured fault at any of the 16 loop moments and `motion` reports no snaps.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
The last inspect run has **no POSSIBLE FAULTS section at all** (`grep POSSIBLE` returns nothing) — the report says
`no measured faults at any moment`. The only two things the per-moment rest scan mentions are both meant:
- `T3 mesh peg … is high in the air above the ground line (gap 0.52u)` — the hook is mounted on the wall, not a floor
  object; it is not flagged as a fault (it rests on the wall, which touches the ground).
- `T4 mesh coat … in the air on purpose (an effect: a star, a heart)` — the coat carries `userData.flies = true` (the
  plan requires it): it hangs on the hook and is held in the air by her hand, nothing stands beneath it.