# Report: 139b-sanpo-build.md

## What I changed
Two files, the ones the plan names.

**`src/effects/vignettes/q-stroll.js`** — the stub replaced by the scene (plan 139, card w1303620 散歩, loop 8 s),
with the beat-by-beat comment the plan asks for at the top. Built to the plan's numbers:
- **the ground and the path**: `grass` a `solidProp` box 1.35 x 0.03 x 0.55 (glow 0.3, the blockout's) whose bottom
  sits at floor - 0.03u at (0.72, -0.18), 0x6ab04c; `path` 1.15 x 0.02 x 0.36, bottom at floor - 0.02u at
  (0.72, 0.32), 0xd8c8a0 — flat strips with their tops on the kanji's ground line, deliberately not tilted. Beside
  the path: `bush` (0.34 x 0.26 x 0.26 at (0.26, -0.24)), `post` (cyl r 0.025, 0.62 tall at (0.12, -0.02)) and
  `lamp` (ball r 0.06 at (0.12, 0.62, -0.02), resting on the post's top). All five named.
- **the bench and the flower pot**: `OBJECTS['bench'](u * 1)` at (1.02, -0.30) and `OBJECTS['potted-flower'](u * 1)`
  at (1.24, -0.02), named, still all loop, never redrawn.
- **the people**: `actor('gal2', ADULT * u)` and `actor('shiba', 0.3 * u)` (+ `dog.group.name = 'shiba'`, see below).
  No `grip`, no `handTo` anywhere: her arms swing with the Walk clip and hang in Idle.
- **places and turns**: the blockout's key tables (layout.json) as module constants, moved in straight lines between
  the keys by a small `at()` helper (the q-go-out pattern); z fixed at 0.30u for her and 0.62u for the dog. Pure
  functions of v; the loop's last key equals its first, so the seam closes.
- **the clips blend, never switch**: `wk`/`dk` as the plan's two `inOut` pairs, `sn = inOut(v, 4.2, 0.3, 4.7, 0.2)`;
  `who.poseBlend('Idle', t, 'Walk', 0.3, wk)` and `dog.poseBlend('Idle', t, dk > 0.5 ? 'Walk' : 'Idle_2_HeadLow',
  0.3, Math.max(dk, sn))` (the two dog blends never overlap in time, so one blend carries both).
- **alive**: `glanceK = Math.min(1, inOut(v, 0.1, 0.3, 0.7, 0.3) + inOut(v, 3.85, 0.3, 4.45, 0.3))`; the dog's live
  head height through `group.localToWorld` (see below); `who.alive(v, { loop, seed: 5, look: dogPoint, lookK: glanceK })`
  and `dog.alive(v, { loop, seed: 9, glanceK: 0 })`, right after the poses.

**`src/effects/vcat-qw.js`** — the stub catalog line replaced by the real one:
`'q-stroll': VM(pdc('gal2') + 6 + 1 + 1 + 5, '散歩 (gal2, shiba): ...', ['gal2', 'shiba'])` = 19 dc (the woman 6, the
dog 6, the bench and the pot 1 each, the grass/path/bush/post/lamp 5), with a comment in the q-put-down3 style saying
pdc() has no shiba, bench or potted-flower.

## Where I left the plan, and why
Three small deviations, all forced by the plan's own two halves disagreeing; nothing else is changed from the plan.

1. **The dog is `actor('shiba', 0.3 * u)`, not `createModel('shiba', { height: 0.30 * u })`.** The plan's setup line
   says createModel, but the plan's step code calls `dog.alive(v, { loop: 8, seed: 9, glanceK: 0 })`, and a
   `createModel` result has no `alive` — it lives only on model-kit's `actor()` (models.js has no `alive` at all).
   `actor('shiba', ...)` is what q-photo3.js:31 and q-put-down3.js:40 use for the same model, and on a quadruped rig
   `ok` is false (no FistR bone), so `alive` returns at its first line: the dog stays "only posed with clips and
   turned: no gestures" exactly as the plan says, and the plan's call is valid instead of a TypeError. The
   `createModel` import is therefore unused and left out. With it came `dog.group.name = 'shiba'` — the code check
   ("the goals name 'shiba' but no prop is named that in this file") needs the name in the file, the same line
   q-photo3 and q-put-down3 carry.
2. **The import list.** The plan lists `timeline` and `between` from `./timeline.js`; the plan's own expressions use
   neither (every beat is an `inOut`, the places are key-interpolated), and `between` lives in helpers.js, not
   timeline.js. Only what the scene uses is imported: `acts`, `inOut` from timeline.js.
3. **dogPoint goes through `group.localToWorld`.** The plan's tuple `(dogGroup.position.x, floor + 0.24 * u,
   dogGroup.position.z)` is in scene-local units and the plan calls it "a world point"; `alive`'s `lookAt` compares
   it against the head's **world** position, so the tuple is built in a scratch vector and passed through
   `group.localToWorld` — the q-go-out.js:81 convention ("the scene group carries the kanji's place and turn, so
   every point handed to the kit goes through localToWorld"). Both `looks` goals pass well inside their window
   (5° and 6° off the dog, needs ≤ 30°), which confirms the conversion.

One observation, **not** a deviation: the plan's `poseBlend(..., 'Walk', 0.3, k)` holds the Walk clip at 0.3 s, so
the stride is a held pose that slides while the body moves. That is exactly the shipped q-go-out.js:78 pattern, the
realism slide rule exempts people and animals, and the motion check passes with it; q-call2's dog animates its walk
with `tb = t` instead. Left as the plan wrote it; if Opus wants animated legs it is a one-line change (0.3 → t).

Conventions the build follows (not deviations): every point handed to the kit goes through localToWorld (above); the
five ground solidProps use glow 0.3 like the blockout; the objects are placed at y = floor because they rest on
their origin.

## Checks (paste the real last lines of each)
`node --check src/effects/vignettes/q-stroll.js` and `... src/effects/vcat-qw.js` — printed nothing.
`node scripts/scene-lint.mjs src/effects/vignettes/q-stroll.js`: `0 errors, 0 warnings`.

`npm test`:
```
tests 91 / pass 90 / fail 0 / cancelled 0 / skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
(the one skip is "with ffmpeg: mp3 files ... # ffmpeg not installed", unrelated.)

`node scripts/check-piece-costs.mjs vignette "^q-stroll$"`: `741 recipes, 0 cost mismatches` (the q-stroll scene built
on card 5927 with its 19-dec line).

`check_goals` (card w1303620, goals `plans/qwen/qplans/139-sanpo/goals.json`, loop 8), last run:
```
## All checks: 21 of 21 PASS (with motion, seat and code checks)
## Goals: 7 of 7 PASS   (woman 68% big / 99% visible; dog 11% / 100%; kanji 100%; bench 54%; clear)
## The whole loop ...   no measured faults at any moment
## Snaps ...   none: everything moves smoothly, through the wrap and the strokes finishing
## Motion goals: 14 of 14 PASS   (looks 5° and 6° off; moves 0.53 / 0.43 / 0.53; turns 90°; still 0u and 0°)
## Code check: src/effects/vignettes/q-stroll.js (scene q-stroll): 0 errors, 0 warnings
```

`motion` tool (loop 8): `Snaps: none`; `Motion goals: 6 of 6 PASS`. Beat timeline held against the plan: grass, path,
bush, post, lamp, bench, flower still all loop; gal2 right 0.53u (window 0.9-3.9 = turn + stroll + settle) and left
0.53u back (4.7-7.4); shiba right 0.43u (1.1-3.9) and left 0.43u (4.7-7.4); gal2's head tips 37° at 0.1-0.4 and
34° from 4.47 (the two glances at the dog); shiba's head turns 7° at 4.2-4.47 (the sniff dropping); her hands swing
10-14° and her hips roll 4° (the Walk clip and alive); the loop ends where it starts.

`seat` tool (t+0.6, 2.4, 4.3): the whole scene plays to the **right** of the kanji (x 64-93 vs kanji x 32-67), never
covering the kanji or the meaning label (the label sits below at y 47.6-53.9); gal2 107-109% as tall as the kanji and
99-100% visible, shiba 34-39% of its box and 100% visible, bench 45% of the kanji's height and ≥ 50% visible at every
measured moment; at t+4.3 the woman overlaps the flower pot on the picture (see the inspection note below).

## What I see in the render (each of the six views, one line each, and any fault left)
`plans/qwen/renders/139-sanpo.jpg` (front, right side, top, back-left, front-right, low front; t+0.6/2.4/4.3) plus
the inspect learner views `t0.6/t2.4/t4.3-learner.jpg`:
- **front**: at 0.6 she faces the learner with her head down toward the dog beside her; at 2.4 the pair walks right
  along the path in profile, the shiba a step ahead; at 4.3 she has stopped in front of the bench facing the learner
  with the dog at her side. The kanji, the label and the meaning are clear of the scene.
- **right side**: the pair edge-on mid-stroll with the bench, the pot and the lamp post behind them; nothing floats.
- **top**: the grass strip, the path strip and the bench from above; the dog stands at the path's front edge on the
  ground line (its laid-out place, z 0.62); her head and hair over the path, coherent.
- **back-left**: the bench, the hedge box and the post seen from behind with the woman and the dog in front of them —
  expected from this side; the card is read from the front.
- **front-right**: the kanji, the walking pair and the bench at an angle; the stride and the sniff read at 2.4 and 4.3.
- **low front**: the pair from a low angle with the grass strip under them; at 4.3 she stands over the dog looking down.
- Faults left: none I would call one. The learner views answer the plan's question — a child sees a woman and a dog
  taking a slow walk along a garden path, stopping by a bench while the dog sniffs, and walking back: 散歩 without
  being told. The plan's z 0.66 fallback for the dog was not needed (the `clear` goal passes at every moment).

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
`node scripts/inspect.mjs w1303620 --goals plans/qwen/qplans/139-sanpo/goals.json --loop 8 --times 0.6,2.4,4.3
--out plans/qwen/renders/139-sanpo` (plus the `check_goals` whole-loop scan): **no measured faults at any moment**,
`Bodies passing into things: none`. The per-thing rest verdicts are all correct:
- `grass`, `path`: "is ground: its top is on the ground line" — correct, they are the flat strips the plan specifies.
- `bush`, `post`, `bench`, `flower`: "touches T1 mesh grass" — correct, all four rest on the grass.
- `lamp`: "touches T4 mesh post" — correct, the ball sits on the post's top.
- `model gal2`: "touches T2 mesh path" — correct, her feet are on the path at z 0.30.
- `model shiba`: "touches the ground line (bottom of the kanji)" — correct by the plan: at z 0.62 the dog stands in
  front of the path strip, on the kanji's ground line; the blockout measured it there and the fault scan is clean.

One note the report raises that is **not** a fault: `held.jpg` lists the flower pot as "is on model gal2 (worn or
held)" at t+4.3. That is screen-space overlap only — she stops at x 0.98 / z 0.30 and the pot stands at
1.24 / -0.02, behind-right of her, and from the front camera at t+4.3 she happens to stand in front of it. The
close-ups (held-1/2/3-t4.3.jpg) show the pot standing on the grass with its flower up and her arm hanging free at
her side, holding nothing; the authoritative scan (`Bodies passing into things`) says none at every moment.

Nothing is left failing. Commits: the code and the renders as
`散歩: a woman and her shiba take a slow walk along a garden path (plan 139)`, then this report as
`Qwen report: 139b-sanpo-build.md`. Not pushed (the watcher pushes).