# Report: 062b-yobu-build.md

## What I changed

- `src/effects/vignettes/q-call.js`: replaced the stub with the scene, built from the plan's kit-call block — `actor('guy2',
  TEEN * u)` at (0.4, 0, 0.12) facing 40° (52° while he calls) and `actor('gal2', TEEN * u)` at (1.12, 0, −0.28) facing
  160° (20° once turned), the `voice` mesh (`many()` of 5 gold `G.torus` arcs, glow 0.9, named, `flies`), the loop-8 beats
  (`lean`, `cup`, `beck`, `head`, `turn`, `wA`, `wB`, the `wob` wave sine), the torso tip-in and chin lifts, and the arc
  travel (`f` per arc, x 0.58→0.88, y 0.66→0.62, z 0.2→0.05, growing then shrinking to nothing) exactly as the plan gives
  them. The file starts with the beat-by-beat comment the plan asks for. Imports are exactly the plan's list (`THREE`,
  `acts`, `inOut`, `actor`, `TEEN`, `G`, `many`); no new helpers.
- `src/effects/vcat-qw.js`: the `q-call` line is now
  `VM(pdc('guy2', 'gal2') + 1, '呼ぶ (guy2, gal2): a boy beside the word shouts across the field to a friend far away and
  turned the other way: he cups both hands round his mouth and tips in while five gold arcs of sound travel away and fade;
  her head whips round, her body turns to face him, she waves back and he beckons her over, then all go back as they were',
  ['guy2', 'gal2'])` — cost = the two people + the one instanced arc mesh, what is really built.

Two numbers inside the plan's own code needed fixing (README rule 5; both are the same two fixes plan 061/q-wait had to
make, and its report documents them — with the plan's code as written, `check_goals` failed 4 motion goals, 1 point goal,
"moves smoothly" and the code check listed 5 errors and 2 wrap snaps):

1. **`handTo` targets must be in world space.** The plan passes its `P()` points (effect space) straight to `handTo`, but
   the effect group sits at the kanji's height, so the arms aimed at the wrong world point: measured, the hands never left
   their sides (right hand y 0.27 at t+1.5 where the cup point is 0.63, and the goals saw it move "toward you 0.14, up
   0.05"). `q-wait.js` solves the same problem with `Wp(x, y, z) = group.localToWorld(P(x, y, z))` and a
   `group.updateWorldMatrix(true, false)` before the reaches. I did the same: the five `handTo` calls now aim through
   `Wp`, the update runs after the body turns are set and before the reaches, and the bodies' `group.position.copy(P(...))`
   stays in effect space. The measured result matches the plan: at t+2.2 the right hand is exactly (0.42, 0.63, 0.15) and
   the left (0.4, 0.62, 0.16) — 0.04u/0.06u from his eyes, the cup under his chin.
2. **`inOut`'s 5th argument is the descent *duration*, not its end time.** The plan wrote the end times (6.6, 7.2, 7.3,
   4.7, 6.3) into that slot, so the beats never came back before the loop: the code check said "back at 0 only at 12.2 /
   13.6 / 13.6 / 9.1 / 12.3 s, after the loop's 8 s: it snaps at the wrap" and the wrap snapped (guy2 head 13.6°, gal2
   head 123.8° in one frame). Converted to durations so each descent ends at the plan's beat time: `lean` back 1.0 (down
   by 6.6), `head` back 0.8 (by 7.2), `turn` back 1.0 (by 7.3), `wA` back 0.3 (by 4.7), `wB` back 0.3 (by 6.3). `cup`
   (3.2, 0.4) and `beck` (5.6, 0.4) were already durations and stayed as the plan wrote them.

Also for the record: the plan's snippet interleaved the boy's reaches before the girl's body turn; I set all the body
turns first (boy's rotation, torso and head, then the girl's rotation and head lead), then `updateWorldMatrix`, then all
five reaches — the same order `q-wait` uses, and `handTo` needs the body's world matrix in place to aim from the right
shoulder. And the `wob` sine runs over the whole loop as the plan's code says (gated by `wA`/`wB` being 0 outside the
wave windows, so it only shows during 3.3–4.7 and 5.3–6.3); it is ±0.03u and closes the loop.

## Where I left the plan, and why

Nowhere — the scene is built with every goal passing: `check_goals` says `All checks: 20 of 20 PASS (with motion, seat
and code checks)` — the plan's 16 goals split into the 10 it measures as Goals and the 6 `moves`/`turns` ones under
Motion goals, plus the tool's own 4 (moves smoothly and the three realism rules). The two fixes above are numbers inside
the plan's given code, reported here as the rules ask.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-call.js` and `node --check src/effects/vcat-qw.js`: print nothing (OK).
- `npm test`:
  ```
  ℹ tests 79
  ℹ pass 78
  ℹ fail 0
  content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
    0 pair(s) at or above 0.72
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-call$"`: `718 recipes, 0 cost mismatches`
- `motion` tool (loop 8) + `check_goals`: Snaps `none: everything moves smoothly, through the wrap and the strokes
  finishing`; all 10 motion goals PASS. Beat timeline held against the plan's beat table line by line:
  - 0.9–1.3 cup: guy2 right hand up 0.4 at t+0.9–1.5, left hand up 0.39 at t+0.9–1.3; body turn 10° at t+1.03–1.5
    (40°→52°); head turn at t+0.93–1.53. ✓
  - 1.3–3.2 shout: the `voice` arcs exist at t+2.2 (inspect: 5 arcs, centre (0.77, 0.63, 0.13), bottom 0.52 top 0.74) and
    are gone by t+3.6. ✓
  - 2.4–2.8 head leads: gal2 head moves at t+2.43. 2.5–3.3 body: gal2 turns 140° at t+2.5–3.3. ✓
  - 3.2–3.6 hands down: guy2 right hand down 0.41 ending t+3.6, left hand down ending t+3.83 (the window starts early
    because the torso tip-in returns at 3.0–3.5 and carries the hands; the cup itself eases down 3.2→3.6 as planned). ✓
  - 3.3–4.6 wave 1: goal "her hand comes up beside her head (t+3.3–3.8)" passes, up 0.4; her hand is at (1.01, 0.62,
    −0.24) at t+3.6 — beside her head, 0.15u from it. ✓
  - 4.2–4.6 / 4.5–5.4 beckon: goal passes (up 0.23 at t+4.2–4.7); the timeline shows the hand out and the small 0.02u
    sway over t+4.2–6.47. ✓
  - 5.3–6.2 wave 2: goal "she waves back (t+5.3–5.8)" passes, up 0.38; hand moves t+5.3–7.27 (the tail is the body turn
    back carrying it down). 5.6–6.0 his hand down: `beck` eases down 5.6→6.0. ✓
  - 6.3–7.3: gal2 turns 139° back at t+6.33–7.27; guy2 turns 7° back at t+5.87–6.27 (done by 6.6). 7.3–8: nothing moves;
    the wrap does not snap. ✓
- `node scripts/orbit.mjs w1266440 --out plans/qwen/renders/062b-yobu-build.jpg`: written (six views, t+0.5 and t+1.5).
- `node scripts/inspect.mjs w1266440 --goals plans/qwen/qplans/062-yobu/goals.json --loop 8 --times 1.2,2.2,3.6,5.0
  --out plans/qwen/renders/062-yobu`: `## Goals: 10 of 10 PASS`, `No measured faults.`
- `seat` at t+1.2, 2.2, 3.6, 5: the boy shows 85.5–88.3% of the kanji's height at picture x 68.7–77, the girl
  79.9–82.7% at x 79–87.5 (both well inside the picture, the girl 0.95–0.96 kanji widths right of the middle — she reads
  as far off), the voice arcs 25.7% of the kanji's height at t+2.2 between them (overlapping the girl 58% on the picture,
  which is the plan's "the 5% she loses is behind the arcs" — she stays 95% visible), the meaning label (y 47.6–53.9)
  clear of both. A child sees the word 呼ぶ "to call out (to); to call" and beside it a boy cupping his hands and shouting
  while gold arcs cross the space to a girl far away, who turns round and waves back.

## What I see in the render (each of the six views, one line each, and any fault left)

- front (t+0.5 / t+1.5): at t+0.5 the boy stands right of the kanji with his hands at his sides and the girl further
  right, back three-quarters to him; at t+1.5 five gold arcs fly from his cupped hands toward her. No fault.
- right side (t+0.5 / t+1.5): edge-on, the two stand one behind the other in depth (she is 0.4u deeper); at t+1.5 the
  arcs read clearly between them. No fault.
- top (t+0.5 / t+1.5): the kanji strokes and the two heads from above, the girl's head turned away at t+0.5; at t+1.5
  the arcs are a dashed line heading right. No fault.
- back-left (t+0.5 / t+1.5): seen from behind the girl — her back to the caller at t+0.5, the arcs crossing to her at
  t+1.5; both stand on the ground line. No fault.
- front-right (t+0.5 / t+1.5): the kanji, the label and both people together; at t+1.5 the shout reads best here — cup,
  arcs, and her turned-away back. No fault.
- low front (t+0.5 / t+1.5): both people full-height against the sky, feet on the ground line, the arcs at mouth height
  at t+1.5. No fault.
- The learner's seat tiles (overview.jpg tiles 3, 6, 9, 12) agree: t+1.2 the cup, t+2.2 the arcs mid-flight, t+3.6 the
  girl turned with her hand up beside her head, t+5 the boy's hand out beckoning. Nothing floats, sinks or passes
  through; the only air things are the arcs, which the plan wants (`flies`).

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last run has no POSSIBLE FAULTS section: `No measured faults.` at every moment of the whole loop (t+0 to t+7.5 every
0.5 s). Its Goals lines, pasted:

```
  PASS the sound waves show big (t+1.6 to t+3.2): 4 moments, e.g. t+2: shows 7% as big as the kanji (needs ≥ 5)
  PASS the learner sees the boy who calls: 19 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the friend he calls to: 19 moments, e.g. t+0: 100% visible (needs ≥ 55)
  PASS the learner sees the word: 19 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS his hands stay cupped at his mouth while he calls (t+1.4 to t+3.1): 5 moments, e.g. t+1.5: 0u apart (needs ≤ 0.1)
  PASS he never leaves his spot: his foot stays on it: 19 moments, e.g. t+0: 0.09u apart (needs ≤ 0.12)
  PASS she never leaves her spot: her foot stays on it: 19 moments, e.g. t+0: 0.07u apart (needs ≤ 0.12)
  PASS the two are far apart: he is calling across to her: 19 moments, e.g. t+0: 0.78u apart (needs ≥ 0.6)
  PASS nothing passes through the boy: 19 moments, e.g. t+0: nothing passes into it
  PASS nothing passes through the girl: 19 moments, e.g. t+0: nothing passes into it
```

Both people touch the ground line at every moment, no body passes into anything, and the hand report puts his hands at
the cup points while he calls (t+2.2: right (0.42, 0.63, 0.15), left (0.4, 0.62, 0.16)) and her hand beside her head in
the answer (t+3.6: (1.01, 0.62, −0.24), 0.15u from her head). The plan's own numbers held everywhere else too: the heads
stay 0.78u apart, the arcs never pass x 1.0, and she is 95% visible with the arcs at their left end (t+2.2).