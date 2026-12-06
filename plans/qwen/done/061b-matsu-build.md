# Report: 061b-matsu-build.md

## What I changed

- `src/effects/vignettes/q-wait.js`: replaced the stub with the scene, built exactly as the plan's kit-call block says —
  `actor('guy2', TEEN * u)` at (0.72, 0, −0.02), the `sign` group (post, blue board, white `busMark`, dark `busGlass`,
  every decoration in front of the board's face) at (0.38, 0, 0), the `road` group (slab + three `roadLine` dashes) at
  (0.71, 0, 0.25), loop 8, the four beats (`look1`, `look2`, `shrug`, `lift`) with the brow / shrug / lift hand targets,
  the torso tip-back and weight-shift roll, the head turns, and the 0.02u hand bobs gated on `lift >= 1`. The file starts
  with the beat-by-beat comment the plan asks for. No new imports beyond the plan's list (`acts`, `inOut`, `actor`,
  `TEEN`, `solidProp`, `G`, `THREE`).
- `src/effects/vcat-qw.js`: the `q-wait` line is now
  `VM(pdc('guy2') + 6, '待つ (guy2): a schoolkid waits at a bus stop — a pole with a blue sign carrying a white bus —
  beside a strip of road; he looks up the road with his hand at his brow, shrugs with both hands out, and at last turns
  fast and lifts his hand: the bus is coming', ['guy2'])` (cost = guy2's 6 + sign 4 + road 2 = 12, what is really built).

Three numbers inside the plan's own code needed fixing (README rule 5; the plan's goals and beat table are the last
word and the code as written contradicted both — `check_goals` failed 5 motion goals, 3 code-check errors and 1 snap):

1. **`handTo` targets must be in world space.** The plan passes its `P()` points (effect space) straight to `handTo`,
   but the effect group sits at the kanji's height (`card-player.js` sets `effect.group.position.y = Y.kanji`), so the
   arms aimed at the wrong world point: measured, the hands never left his sides (left hand y 0.28 at t+1.5 where the
   brow point is 0.62). `kit-try`, `q-borrow` and `q-pour` all convert through `group.localToWorld` for the same reason.
   I added `Wp(x, y, z) = group.localToWorld(P(x, y, z))` for the four `handTo` calls and a
   `group.updateWorldMatrix(true, false)` before them; the body's `group.position.copy(P(...))` stays in effect space.
2. **`inOut`'s 5th argument is the descent *duration*, not its end time.** The plan wrote the end times (2.6, 4.8, 5.8,
   7.4) into that slot, so the beats never came back before the loop: the code check said "back at 0 only at 9.1 /
   11.1 / 14.1 s, after the loop's 8 s: it snaps at the wrap" and the wrap snapped (right hand 0.18u). Converted to
   durations so each descent ends at the plan's beat time: `look1` back 0.6 (down by 2.6), `look2` back 0.5 (by 4.8),
   `shrug` back 0.5 (by 5.8), `lift` back 0.5.
3. **The lift's hold.** `inOut(v, 6.3, 0.4, 6.7, 7.4)` leaves no hold (its `until` is the rise's end), but the beat
   table wants the hand held 6.7–6.9 with the two bobs and down 6.9–7.4. Used `inOut(v, 6.3, 0.4, 6.9, 0.5)`: up
   6.3→6.7, hold 6.7→6.9 (where the bob gate `lift >= 1` is active), down 6.9→7.4. The bobs show: measured left-hand
   y 0.54 at t+6.7, 0.55 at t+6.8, both under the plan's 0.025u cap, and the snap check says none.

Also for the record: the weight-shift roll (`0.04 * Math.sin(v * Math.PI / 2)`) runs over the whole loop as the plan's
code says, not only during 2.6–3.2 as the beat table words it; it is tiny (±0.04 rad) and closes the loop (0 at v 0
and 8), so I kept the plan's code.

## Where I left the plan, and why

Nowhere — the scene is built with all 13 goals passing. The three fixes above are numbers inside the plan's given code,
reported here as the rules ask.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-wait.js` and `node --check src/effects/vcat-qw.js`: print nothing (OK).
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
- `node scripts/check-piece-costs.mjs vignette "^q-wait$"`: `718 recipes, 0 cost mismatches`
- `node scripts/motion.mjs w1410590 --goals plans/qwen/qplans/061-matsu/goals.json`:
  ```
  ## Snaps … none: everything moves smoothly, through the wrap and the strokes finishing
  ## Motion goals: 11 of 11 PASS
    PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
    PASS nothing slides by itself … PASS the body works with the hands … PASS tools go and come back …
    PASS he turns to look up the road the first time (t+0.9 to t+1.9): guy2 turns 38° (needs ≥ 25)
    PASS his left hand comes up to his brow to look far (t+0.9 to t+1.5): guy2 left hand moves up 0.39u (needs ≥ 0.08)
    PASS he turns to look up the road again (t+3.3 to t+4.2): guy2 turns 41° (needs ≥ 25)
    PASS he shrugs: his right hand goes out and up (t+4.7 to t+5.3): guy2 right hand moves up 0.3u (needs ≥ 0.06)
    PASS and his left hand too (t+4.7 to t+5.3): guy2 left hand moves up 0.29u (needs ≥ 0.06)
    PASS at the end he turns and lifts his hand: the bus is coming (t+6.2 to t+6.8): guy2 turns 50° (needs ≥ 25)
    PASS his left hand lifts beside his head at the end (t+6.3 to t+6.9): guy2 left hand moves up 0.33u (needs ≥ 0.06)
  ```
  Beat timeline held against the plan's beats: body 38° at t+0.9–1.37 and the left hand up 0.39 at t+0.87–1.43 (first
  look); hand down and body back t+2–2.77; body 44° at t+3.2–3.77, back t+4.3–4.8 (second look, hands at his sides);
  both hands up 0.3/0.29 in the shrug window, back by 5.8; body 50° and the left hand at (0.80, 0.54, 0.06) at
  t+6.3–6.7 with the bobs (y 0.55 at t+6.8), all back by t+7.4, Idle to the wrap. `measure` at t+1.5: left hand
  exactly (0.79, 0.62, 0); at t+5.0 both hands midway up toward (0.55, 0.52, 0.10) / (0.89, 0.52, 0.10) (shrug k 0.65
  at 5.0, full at 5.3).
- `node scripts/orbit.mjs w1410590 --out plans/qwen/renders/061b-matsu-build.jpg`: written (six views, t+0.5 and
  t+1.5).
- `node scripts/inspect.mjs w1410590 --goals plans/qwen/qplans/061-matsu/goals.json --loop 8 --times 0.5,1.6,4.0,5.4,6.8
  --out plans/qwen/renders/061-matsu`: `## Goals: 6 of 6 PASS`, `No measured faults.`
- `seat` at t+0.5, 1.6, 4, 5.4, 6.8: the sign shows 104% of the kanji's height (box area 16.1%) at x 68.8–74.1, the
  white bus mark 13.8% of its height, the boy 81.6–85.3% (box area 15.3–25.8%) at x 72–83, the road a low strip
  (y 44.2–45.3) in front of him, the meaning label (y 47.6–53.9) clear of the whole scene. A child sees the kanji
  待つ, "to wait ・まつ", and beside them a boy at a blue bus-stop sign on a road — and at the end he turns down the
  road with his hand up.

## What I see in the render (each of the six views, one line each, and any fault left)

- front (t+0.5 / t+1.5): the boy stands at the kerb beside the sign facing the learner, hands at his sides; at t+1.5 he
  is turned and his left hand is at his brow. The kanji is cut by the tile's left edge — the orbit camera's framing,
  not a fault.
- right side (t+0.5 / t+1.5): edge-on, the road strip running away from him and the sign post beside him; at t+1.5 the
  raised hand reads clearly against his head.
- top (t+0.5 / t+1.5): the blue board, the grey road with its three white dashes, the boy's head between them — the
  layout is where the plan put it.
- back-left (t+0.5 / t+1.5): the boy's back at the stop, the sign and the road behind him; nothing floats or sinks.
- front-right (t+0.5 / t+1.5): the kanji 待つ, the label "to wait ・まつ" and the boy at his stop together; at t+1.5
  the hand-at-brow pose is the clearest read of the scene.
- low front (t+0.5 / t+1.5): the white bus mark on the blue board shows well above the boy; the road strip stays low
  and never covers his feet.
- No fault left in any view; the inspect sheets (overview.jpg, overview-2.jpg, held.jpg) agree: the shrug at t+5.4
  reads as both hands out, and t+6.8 shows him turned down the road with the hand up.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last run has no POSSIBLE FAULTS section: `No measured faults.` Its Goals lines, pasted:

```
  PASS the bus-stop sign shows big: 19 moments, e.g. t+0: shows 39% as big as the kanji (needs ≥ 12)
  PASS the white bus mark on the board shows too: 19 moments, e.g. t+0: shows 6% as big as the kanji (needs ≥ 5)
  PASS the learner sees the boy: 19 moments, e.g. t+0: 97% visible (needs ≥ 85)
  PASS the learner sees the kanji: 19 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS he never leaves the stop: his hips stay within 0.12u of where he waits: 19 moments, e.g. t+0: 0.07u apart (needs ≤ 0.12)
  PASS nothing passes through the boy (hands at his brow and out, never in him): 19 moments, e.g. t+0: nothing passes into it
```

Two things the report flags that are not faults: the `busMark` / `busGlass` "high in the air above the ground line"
lines are the board's decorations (they sit on the board, which touches the post, which touches the ground — the
report lists the board as touching the post); and `held.jpg` lists the sign as "on model guy2" only by proximity at
t+5.4 — the hand report measures the sign 0.33u from his nearest hand and "bodies passing into things: none", and the
close-ups show the sign standing beside him while he shrugs.