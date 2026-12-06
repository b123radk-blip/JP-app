# Report: 091b-matsu-build

## What I changed

- `src/effects/vignettes/q-wait3.js`: replaced the stub with the scene, beat by beat as the plan says (loop 7 s):
  the shiba idle by the bus-stop sign, body easing toward the road through the wait (turn 0° → 12° by 2.0 → 6° by
  2.8 → 0° by 3.4, the layout's keys), the library bus2 hidden off-picture until 2.6, pulling in decelerating
  (`timeline` beat `in: [2.8, 1.4, 'out']`) and stopping at x 0.95, z −0.18, turn 180°, the dog's two ground dashes
  (`bump` 4.35+0.29 amp 0.11, 4.64+0.24 amp 0.10 — feet never leave the ground), the bus waiting, easing back out
  (`out: [5.8, 1.0, 'in']`) and hidden from 6.9; the loop closes on its start. `busG.userData.moves` set as the plan
  says; the sign is the plan's `solidProp` at x 0.75, z 0.06.
- `src/effects/vcat-qw.js`: the catalog line is now `VM(9, '待つ (shiba): …', ['shiba'])` — shiba 6 dc + bus2 2 dc +
  the sign 1 dc (the bus object's meshes are counted, as the plan says).

Two things the plan's words could not be built literally; both were measured first (kit-try), see below.

## Where I left the plan, and why

1. **The joy clip.** The plan says `poseBlend('idle', t, 'gesture-positive', 0.3, k)` 4.4–5.2 and back by 5.8. The
   shiba (quaternius) has no `gesture-positive` clip — that is the Kenney cube-pets dog's (`docs/MODELS.md`: the
   shiba's clips are Attack, Death, Eating, Gallop, Gallop_Jump, Idle, Idle_2, Idle_2_HeadLow, Idle_HitReact1/2,
   Jump_ToIdle, Walk; kit-try confirmed `findByName('gesture-positive')` on the shiba finds nothing). Its lowercase
   `'idle'` does not exist either (`'Idle'` does): with the plan's names the dog would have stayed in its frozen rest
   pose. So the clip is `'Idle'` for the whole loop and the joy is the two dashes plus the body turn, as the plan's
   own fault paragraph wants (feet on the ground, no leap). I did not substitute another clip: `Jump_ToIdle` leaves
   the ground (the plan forbids it) and `Attack` is unverified for "joy". For Opus: either accept the dashes-only
   joy, or move the card to the Kenney `dog` model (it has `gesture-positive`), or give the kit an animal look.
2. **The look.** The plan says to call `dog.alive(v, { loop, look, lookK })` every frame so the head turns down the
   road and then tracks the bus. `a.alive` / `a.lookAt` need the human rig: the shiba has no `FistR` bone
   (kit-try: `a.ok` false), so the call is a silent no-op — I kept it in the code exactly as the plan words it, with
   a comment. The body's lean toward the road is the plan's own group-turn keys, which do work; the head itself never
   turns. The motion check still passes (the Idle clip keeps the dog moving; no frozen interval).

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-wait3.js && node --check src/effects/vcat-qw.js`: printed nothing (SYNTAX-OK).
- `npm test`: `ℹ tests 83 / ℹ pass 82 / ℹ fail 0 / ℹ skipped 1`, then `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`, `recipe check ok` (0 pairs ≥ 0.72).
- `node scripts/check-piece-costs.mjs vignette "^q-wait3$"`: `731 recipes, 0 cost mismatches`.
- `check_goals` (goals `plans/qwen/qplans/091-matsu/goals.json`, loop 7): `## All checks: 13 of 13 PASS (with motion, seat and code checks)`; `## Goals: 6 of 6 PASS`; `## Motion goals: 7 of 7 PASS` (bus moves left 1.35u in 2.8–4.2; bus2 still ≤ 0.02u/5° in 4.3–5.7; shiba moves right 0.1u in 4.35–4.55; moves smoothly: no snaps); code check `0 errors, 0 warnings`. The two `probe` goals are picture questions the watcher asks via `probe.mjs`, not part of these 13.
- `motion` (tool, loop 7): `Snaps: none: everything moves smoothly, through the wrap and the strokes finishing`. Timeline vs the plan's beats: `shiba: t+4.33-4.9: moves out and back (up to 0.11u)` = the two dashes (4.35–4.9); `bus2: appears at t+2.63 | t+2.8-3.9: moves left 1.34 | disappears at t+6.9 | t+5.97-6.8: moves right 1.34` = in 2.8–4.2 (the 'out' ease finishes the last 0.3 u of travel under the still threshold), hidden window 2.6/6.9, out 5.8–6.8; `sign: still`; the shiba's head lines are the Idle clip's own head motion and the group turn. Nothing missing, nothing early.
- `seat` (tool, t 0.5/3.5/4.5/5.5): kanji 100% visible at every moment; shiba 100% visible, 53.9% of the kanji's
  height; bus2 84–92% visible at the stop, 26.7% of the kanji's height, right of the kanji (x 74.9–86 of the
  picture, kanji ends at 66.5); at the payoff the shiba overlaps the sign 27% and the bus 25% on the picture — the
  dog is in front of them (z 0.16 vs 0.06 / −0.18), which is the dash reading.
- `node scripts/orbit.mjs w1410590 --out plans/qwen/renders/091b-matsu-build.jpg` and a second sheet
  `--times 3.6,4.5,5.5` to `.cache/orbit-payoff.jpg` (both looked at).
- `node scripts/inspect.mjs w1410590 --loop 7 --times 0.5,3.5,4.5,5.5 --goals … --out plans/qwen/renders/091b-matsu-build`: report saved; goals 6 of 6 PASS (lines below).

Goals lines from the inspect report:

```
PASS the dog shows big: 14 moments, e.g. t+0: shows 29% as big as the kanji (needs ≥ 8)
PASS the bus shows big when it pulls up (t+4.3 to t+5.7): 3 moments, e.g. t+4.5: shows 38% as big as the kanji (needs ≥ 6)
PASS the learner sees the dog: 14 moments, e.g. t+0: 100% visible (needs ≥ 85)
PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
PASS the learner sees the bus at the stop (t+4.3 to t+5.7): 3 moments, e.g. t+4.5: 84% visible (needs ≥ 70)
PASS nothing passes through the dog: 14 moments, e.g. t+0: nothing passes into it
```

## What I see in the render (each of the six views, one line each, and any fault left)

- front: the kanji 待つ with まつ below; the shiba stands by the blue-disc sign; from 2.6 the red bus pulls in from
  the right and at 4.5–5.5 stands stopped behind the dog's line, front toward the kanji.
- right side: the dog in profile by the sign's post (they are 0.1u apart in z, nothing intersects — the clear goal
  passes); the bus beside them, rear toward this side (its front faces −x, the way it drove in).
- top: the dog on the kerb line, the sign between it and the bus's lane (z −0.18), the bus's lane clear of the
  kanji at every moment.
- back-left: the scene mirrored (bus left of the sign here); dog, sign and bus all read, the kanji uncovered.
- front-right: the whole word 待つ with the dog dashing up to the stopped bus at 4.5; the bus's side windows and
  wheels read; nothing covers the kanji.
- low front: dog and sign in front of the bus; the bus is cut by the tile's right edge in some tiles — orbit
  framing, not a fault (the seat numbers put it fully on the learner's picture).
- No fault I would call real in any view; the two the scan lists are the bus object's own construction (below).

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

```
- T3 mesh red #d8402f: FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.06u)
- T4 mesh white/black #cfe6f2/#24262b: SUNK INTO T3 mesh red #d8402f (gap -0.25u)
```

Both are the bus2 library object's own construction, seen in faults.jpg: the red body's box bottom is 0.06u above
the ground because the body rides on its wheels (the wheels are part of the details mesh, whose box reaches the
ground), and the details mesh (windows, bumpers, roof pod, wheels) is mounted ON the body, so its box overlaps the
body's — the -0.25u "sunk" is that box overlap, not geometry inside a surface. The plan forbids redrawing or editing
the object, and no number in my code fixes both (lowering the bus 0.06u would sink the wheels into the ground
instead). The blockout avoided exactly these by marking the bus `flies`; the plan's built-scene instruction is only
`userData.moves`, so I left it and report it here for Opus to decide (marking the two bus meshes `flies` would clear
the scan but would label a grounded bus "in the air on purpose"). Visually the bus sits on its wheels in every view.

## Round 2

The watcher's reviewer answered the report's open question: mark the bus's meshes `flies` after all, exactly as
q-hang-up.js does for the hanging coat.

### What I changed

- `src/effects/vignettes/q-wait3.js`: the bus creation now walks its two child meshes and flags each one:

  ```js
  const bus = OBJECTS['bus2'](u * 0.75);
  for (const m of bus.children) m.userData.flies = true;            // the body box rides up on its wheels and the details mesh is mounted on the body: the box overlap is the object's design
  busG.add(bus);
  ```

  Nothing else touched: the bus is not moved or scaled, `busG.userData.moves` stays, and the fault scan's two
  bus lines (T3 FLOATS ABOVE, T4 SUNK INTO) go away because the meshes themselves now carry `userData.flies`.

### Checks (real last lines)

- `node --check src/effects/vignettes/q-wait3.js`: printed nothing (SYNTAX-OK).
- `npm test`: `ℹ tests 83 / ℹ pass 82`, content check ok (855 cards), `recipe check ok` (0 pairs ≥ 0.72).
- `node scripts/check-piece-costs.mjs vignette "^q-wait3$"`: `731 recipes, 0 cost mismatches`.
- `check_goals` (goals `plans/qwen/qplans/091-matsu/goals.json`, loop 7): `## All checks: 13 of 13 PASS (with motion,
  seat and code checks)`; whole loop every 0.5 s: `no measured faults at any moment`; Snaps: `none: everything moves
  smoothly, through the wrap and the strokes finishing`; Motion goals 7 of 7 PASS; code check `0 errors, 0 warnings`.
- `node scripts/inspect.mjs w1410590 --loop 7 --times 0.5,3.5,4.5,5.5 --goals … --quick`: `## Goals: 6 of 6 PASS`,
  and at every moment: `No measured faults.` The Goals lines of this run:

```
PASS the dog shows big: 14 moments, e.g. t+0: shows 29% as big as the kanji (needs ≥ 8)
PASS the bus shows big when it pulls up (t+4.3 to t+5.7): 3 moments, e.g. t+4.5: shows 38% as big as the kanji (needs ≥ 6)
PASS the learner sees the dog: 14 moments, e.g. t+0: 100% visible (needs ≥ 85)
PASS the learner sees the kanji: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
PASS the learner sees the bus at the stop (t+4.3 to t+5.7): 3 moments, e.g. t+4.5: 84% visible (needs ≥ 70)
PASS nothing passes through the dog: 14 moments, e.g. t+0: nothing passes into it
```

No pictures re-taken this round: the only change is a `userData.flies` flag, and the numbers (check_goals and the
quick inspect) confirm both faults are gone with everything else unchanged.
