# Report: 134b-oku-build

## What I changed

- `src/effects/vignettes/q-put-down3.js` (92 lines) — the stub replaced with the scene, exactly the plan's people, props
  and beats, with the plan's beat-by-beat comment on top:
  - the entryway: `wall` (one box 1.30 × 0.98 × 0.05, #c8b394, bottom middle (0.62, 0, −0.30)), `step` (0.26 × 0.24 ×
    0.38, #7a5433, (1.20, 0, −0.08)) and `stand` (`G.lathe`, outer r 0.118, inner r 0.105, rim y 0.1, floor y 0.015,
    #5a3d26, (1.0, 0, 0.26)) — one draw call each, nothing moved after setup;
  - the umbrella: `OBJECTS['umbrella'](u, { closed: 1 })` with the plan's four setup lines verbatim (pre-rotate
    −0.9599 rad about (−√½, 0, √½) to stand it up out of the library's 55° lean, `rotateX(Math.PI)` tip-down, re-centre
    on its tip), wrapped in a `THREE.Group` with `umbrella.name = 'umbrella'`, whose origin is the tip on the floor;
    nothing is drawn of my own and the object's file is untouched (its 3 meshes are counted in the cost);
  - `guy2` at `ADULT * u` (feet x 0.82, z 0.14) and `shiba` at `0.4 * u` (feet x 0.32, z 0.20, turned 55°,
    `dog.group.name = 'shiba'` so the goals can name it);
  - per frame, in the plan's order: `pose('Idle', t)` → position + `rotation.y = 20° · (T.turn − T.turnBack)` → the tip
    lerped `inStand (1.0, 0.015, 0.26) → inHand (0.98, 0.13, 0.28)` by `f = T.lift · (1 − T.lower)` → the hook
    (tip + 0.41u up) → `alive(v, { loop: 8, seed: 2, look, lookK })` with `look` the hook easing to the stand's rim
    while he lowers it and `lookK = inOut(v, 1.0, 0.4, 5.2, 0.4)` → `bow(0.35 · inOut(v, 1.2, 0.4, 5.2, 0.4))` →
    `grip('L', …, TOWARD, 0.011 * u, k)` → the dog's four `bump` hops at 3.15/3.35/3.55/3.75 over the layout's x keys.
    Beats: `reach [0.1, 0.4] grip [0.5, 0.4] turn [0.3, 0.8] lift [0.9, 0.7] lower [4.6, 0.8] turnBack [5.2, 0.8]
    off [5.4, 0.4] home [5.5, 0.3]` (the last two are the release repair, below).
- `src/effects/vcat-qw.js` — the `'q-put-down3'` line: `VM(pdc('guy2', 'shiba') + 12, '置く (guy2, shiba): …', ['guy2',
  'shiba'])`, the description kept from the plan, the cost the man 6 + the dog 6 + wall/step/stand 1 each + the
  umbrella's 3 meshes = +12 (`check-piece-costs` agrees; the card builds at 27 draw calls of 160, 0 particle slots,
  2 point lights).

**Where I left the plan: nowhere but the grip height and the release path** — both are below, with the numbers that
forced them. The plan's own grip point (tip + (−0.014, 0.52, 0.028)) is the *blockout stand-in's* geometry, and the
real library object needed a different release so the fist stays out of the furled bundle.

## Checks (the real last lines of each)

- `node --check src/effects/vignettes/q-put-down3.js` and `node --check src/effects/vcat-qw.js`: no output.
- `npm test`: `ℹ tests 90 / ℹ pass 89 / ℹ fail 0 / ℹ skipped 1`,
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)`, `0 pair(s) at or above 0.72`,
  `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-put-down3$"`: `736 recipes, 0 cost mismatches`.
- `check_goals` (card w1421850, `plans/qwen/qplans/134-oku/goals.json`, loop 8), final run:

```
## All checks: 15 of 15 PASS (with motion, seat and code checks)

## Goals: 5 of 5 PASS
  PASS the umbrella shows big (t+1.5 to t+5.5): 9 moments, e.g. t+1.5: shows 16% as big as the kanji (needs ≥ 5)
  PASS the learner sees the man: 16 moments, e.g. t+0: 96% visible (needs ≥ 85)
  PASS the learner sees the dog: 16 moments, e.g. t+0: 100% visible (needs ≥ 50)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the umbrella is out of its stand while he shows it (t+2 to t+4.4): 5 moments, e.g. t+2: at [-0.02, 0.08, 0.02]
      from 1,0.286,0.26

## The whole loop, every 0.5 s from t+0 to t+7.5
  - t+0 to t+0.5, t+6 to t+7.5 (worst at t+0): mesh orange #e0a52c: SUNK INTO mesh dark brown #2b2f36 (gap -0.11u)

## Snaps
  none: everything moves smoothly, through the wrap and the strokes finishing

## Motion goals: 9 of 9 PASS   (moves smoothly; joints in a human range; alive; nothing slides by itself; the body works
  with the hands; tools go and come back; lifts 0.12u ≥ 0.1; holds still 0u / 0°; looks: face up to 12° off the
  umbrella, worst near t+3.37, needs ≤ 30°)

## Seat goals: 1 of 1 PASS
  PASS his left hand holds the umbrella by its hooked handle while he shows it (t+1.7 to t+4.5): 14 moments, e.g.
      t+1.7: touching (86 of 475 skin points within 0.01u) (needs ≤ 0.015)

## Code check: src/effects/vignettes/q-put-down3.js (scene q-put-down3): 0 errors, 0 warnings
```

The two `probe` goals ("what is standing in the round stand by the step?" at t 6.5, "what happens to the umbrella at
the end?" over 4.8/5.6/6.6) are not measured by `check_goals`; the watcher asks them now that every measured goal
passes.

- `node scripts/motion.mjs w1421850 --loop 8`: Snaps `none`; the timeline held against the plan's beats line by line:
  - 0.0-0.1 idle: nothing moves before t+0.1 (`umbrella` still until t+1, the man's first move t+0.17); `measure` at
    t+0.1 puts his left hand at (0.98, 0.26, 0.07), at his side, and the umbrella's ferrule on the stand's floor
    (y 0.015) with the rim at y 0.1. ✓
  - 0.1-0.5 the hand rises in open air: `guy2 left hand: t+0.1-1.6: moves up 0.25, toward you 0.16; rolls 169°`;
    `measure` at t+0.5 (0.99, 0.57, 0.11) against the plan's waypoint (0.98, 0.56, 0.12) — 0.01u off. ✓
  - 0.3-1.1 the body turns: `guy2: t+0.37-1.03: turns 19°` (hips 19°, both feet 18°) — 0° → 20°, the ease starting at
    0.37. ✓
  - 0.5-0.9 back to the hook, the grip closes: at t+0.9 the fist is at (0.98, 0.42, 0.19), the hook's straight part at
    (1.0, 0.425, 0.26); the 169°/174° rolls in the timeline are the palm and forearm twisting to face the hook
    (`TOWARD` (0.832, 0, 0.555)). ✓
  - 0.9-1.6 the lift: `umbrella: t+1-1.5: moves up 0.1`; the goal measures 0.12u up (0.015 → 0.13 = 0.115). ✓
  - 1.0-5.6 he looks at it: the `looks` goal, face up to 12° off the umbrella. ✓
  - 1.2-5.2 the bow: `guy2 head: t+0.17-1.57 tips 50°` in, `t+5.2-6.13 tips 72°` back up as he stands. ✓
  - 1.6-4.6 the hold: the umbrella is still between t+1.5 and t+4.73; the `still` goal measures 0u drift, 0° turn. ✓
  - 3.15-3.95 the dog hops over: `shiba, shiba chest: t+3.13-3.97: moves out and back (up to 0.09u)`; `measure` puts
    its centre at x 0.32 at t 1.6 / 5.0 / 6.5 and 0.36 at t 3.5, i.e. the layout's 0.32 → 0.42 → 0.34 → 0.40 → 0.32. ✓
  - 4.6-5.4 back into the stand: `umbrella: t+4.73-5.27: moves down 0.1`, onto the stand's floor (y 0.015) before the
    hand lets go. ✓
  - 5.2-6.0 turns back: `guy2: t+5.27-5.93: turns 19°`. ✓
  - 5.4-5.8 he lets go: `guy2 left hand: t+4.63-5.9: moves down 0.23, away 0.17; rolls 174°`; `measure` at t+5.8
    (0.97, 0.28, 0.05) is the idle side pose again (the timeline's last 0.1 s is that easing settling). ✓
  - 5.8-8.0 idle and the loop closes: at v 8 `T.lift = T.lower = 1` so `f = 0` and the tip is exactly at
    (1.0, 0.015, 0.26) with `k = 0`, the body turn back to 0° and the dog back at x 0.32 — Snaps `none` through the
    wrap. ✓
- `seat` (t 0.5, 2, 3.5, 5, 5.6, 6.5; `touches umbrella:guy2 left hand`, `sees guy2 eyes,shiba face,umbrella`):
  - the hand on the hook: **touching** at t 2 / 3.5 / 5 (82 / 51 / 97 of 475 skin points within 0.01u), 0.134u apart
    while he reaches (t 0.5), 0.019u while he lets go (t 5.6), 0.049u once home (t 6.5) — only the hold window is
    asked, and it passes.
  - sizes and visibility: the umbrella 55-57% of the kanji's height and 94-99% visible (at t 0.5 / 5.6 / 6.5 the stand
    covers 4 of its 34 rays — its bottom is inside the cup, which is the point); the man 103-106% of the kanji's height,
    96-100% visible; the dog 47%, 100% visible; the kanji 100%.
  - framing: the wall, step and stand sit 0.79-1.18 kanji widths right of the kanji's middle, so the scene plays beside
    the kanji and nothing sits under the meaning label; the man's own eyes show 50-78% (at t 3.5 the umbrella covers 4 of
    20 rays because he is looking down at what he holds — no goal asks for his eyes).
- Renders, committed with the code: `node scripts/orbit.mjs w1421850 --times 2.0,3.5 --out
  plans/qwen/renders/134-oku.jpg` and `node scripts/inspect.mjs w1421850 --goals … --loop 8 --times 0.5,2.0,3.5,5.0,6.5
  --out plans/qwen/renders/134-oku`. I opened `faults.jpg`, `overview.jpg`, the orbit sheet, the t+3.5 and t+6.5 learner
  pictures and four `--look` close-ups (the fist on the hook from the front and from the right at t 3.5, the reach at
  t 0.5, the release at t 5.6). At the end state a child sees the umbrella standing tip-down in its round stand by the
  step with his hands free at his sides, the dog beside him and the wall and step behind: the meaning is on screen.

## The repair round (one, inside the code the plan gave)

The plan's `--scan 0.5` and its own times never showed this, so I ran the scan finer (`--scan 0.1`, then `0.05`):

```
- t+5.6 (worst at t+5.6): model guy2 PASSES INTO mesh white/red #f2ede1/#d63a2f: 22 skin points inside it,
  near the bones FistL
```

The old release faded `k` from 1 to 0 over 5.4-5.8 with the grip target still on the hook, and the quaternion blend
carried the fist straight down and back *through* the far side of the bundle it had just put down (at t+5.6 the fist was
at (1.0, 0.34, 0.14): the bundle's far face is at z 0.171 and its top at y 0.353, and the fist's skin reaches ~0.04u).
The plan asks the builder to keep the fist off the canopy, so I fixed it with a third waypoint instead of touching the
reach: `free = L(1.06, 0.5, 0.06)` (0.11u behind the bundle) with its own `home: [5.5, 0.3]` fade, so the hand draws
back from the hook **above** the bundle and only then eases home — still home at 5.8 as the plan says. Re-scan at
`--scan 0.05`: no `PASSES INTO` anywhere in the loop; the reach (0.1-0.5) was never flagged and is unchanged.

## The one fault left, and why it is not the scene's

`mesh orange #e0a52c: SUNK INTO mesh dark brown #2b2f36 (gap -0.11u)` is **the library umbrella's own two meshes**: its
gold mesh (the J-hook tube, the hook's end ball and the ferrule ball) and its dark mesh (the shaft, the tip and the
ribs) are coaxial by design — the hook tube runs over the shaft. I measured it on the flipped object as the scene builds
it: the gold mesh spans y 0.000-0.482 and its lowest vertex is the ferrule ball on the stand's floor, while a ray cast
straight down from that mesh's box middle (y 0.241, on the shaft axis) meets the dark shaft's lower end at y 0.114 —
**gap −0.114u**, the reported −0.11. It only shows while the umbrella stands in the stand; while he holds it the same
boxes overlap the man, so inspect reports the meshes as "is on model guy2 (worn or held)" instead. Fixing it means
editing `src/effects/pieces/objects/umbrella.js`, which this plan forbids ("never draw your own version of it, never
change its file"), so I left it: the object itself passes its own check (`node scripts/object-check.mjs umbrella --opts
'{"closed":1}'`: 3 meshes, rests on y = 0, centred, 6932 triangles, 4 colours that show — all PASS).

## Deviations and judgement calls

1. **The grip height (the only number I changed).** The plan's grip point, tip + (−0.014, 0.52, 0.028), is measured on
   the blockout stand-in (0.54u tall, anchored at the hook). The real library object flipped tip-down is 0.482u tall and
   its hook's straight part runs from 0.347u to 0.432u above the tip, **exactly on the shaft axis** (in the object's own
   frame the shaft, the tip and the hook's straight part are all at x = z = 0), while the furled bundle's top is at
   0.338u. So the built grip is tip + (0, 0.41u, 0) — the plan's own rule ("the straight part of the hooked handle …
   above the canopy's top"), with no x/z offset because none is needed, and `r = 0.011 * u`, the tube's own radius, so
   the palm rests on its skin and no fist is inside it. Measured: touching (above), and no fist point in the tube or the
   bundle at any moment of the finer scan.
2. **The release path** — see the repair round: one extra waypoint and one extra `timeline` beat, both inside the plan's
   code, because the plan's release as written put 22 skin points inside the canopy.
3. **The catalog line's cost and models**: `pdc('guy2', 'shiba') + 12` and `['guy2', 'shiba']` as the plan says (the
   plan's "count its meshes in the scene's draw calls": the umbrella's 3 are in the +12).
4. **`dog.group.name = 'shiba'`** — the goals name the dog ("the learner sees the dog"), and the README says to name a
   thing in the code when the plan asks. The wall, step, stand and umbrella are named as the plan's table does.
5. **Imports**: `THREE`, `acts / timeline / inOut / bump / lerp` (timeline.js), `actor` (model-kit.js), `ADULT`
   (q-common.js, = 0.9 — the plan's table says `actor('guy2', ADULT * u)`), `solidProp` (kit-rig.js), `G` (shape-kit.js),
   `OBJECTS` (objects/index.js). No new helper, no new file, no state, every frame a pure function of `t`.
6. **The stand's floor**: the plan gives the tip's key at y 0.015 = the stand's floor, so the umbrella stands on the
   cup's floor with its bundle inside the cup (r 0.089 < 0.105) and the hook up — `measure` confirms the ferrule at
   y 0.015 and the rim at y 0.1 while it is in the stand, and the tip at y 0.13 (clear of the rim) while he holds it.

## What could still look unnatural (for a person with a headset)

1. **The umbrella's hook curls away from the man.** The library object's J-hook curls toward +x, so flipped tip-down it
   curls toward the step while the plan's stand-in curled toward the man. The fist grips the straight part either way
   (verified from the front and the right at t 3.5), but a hook curling the other way would read a little more
   "held out to him". Only the object file could change that.
2. **The reach's arc.** `a.grip` blends the clip pose with the IK pose, so the hand bulges: it swings 0.18u outside the
   straight line at t+0.24-0.25 (x 1.15 against a target of x 0.98) and dips 0.05u in y at t+0.3 before rising to the
   waypoint. No snap (the motion check samples 30×/s), and it stays clear of the bundle in x, y and z, and it reads as
   an arm reaching — but it is not the plan's straight two-stage line.
3. **The man's face is half behind the umbrella while he holds it** (his eyes 50% visible at t 3.5) because he bows and
   looks down at it from behind the bundle. Intended by the plan's `looks` + `bow` beats; if it reads as "he is hiding
   behind the umbrella", the bow or the `look` target is what to soften.
4. **The wall's back.** From behind (the orbit's back-left tile) the scene is a plain beige panel — expected for an
   entryway wall, and the learner never sees that side.
5. **Nothing has been checked in a headset.** Everything above is numbers and rendered pictures from this repo.

**Last goals line:** `## All checks: 15 of 15 PASS (with motion, seat and code checks)` — Snaps `none`, one fault left
(the library umbrella's own gold-into-dark overlap, −0.11u, explained above).
## Round 2

### What I changed

- `src/effects/vignettes/q-put-down3.js` — the reviewer's F1 only: the six comment lines whose non-ASCII characters had
  been double-encoded UTF-8 are rewritten single-encoded (verified with `xxd`: line 1 is now `e7 bd ae e3 81 8f` = 置く,
  and `file` reports plain "UTF-8 text"). Specifically: 置く on line 1; "0° -> 20°" on line 9; "20° to 0°" on line 17;
  the em-dash on line 18 is now an ASCII "-"; "55°" on lines 21 and 49. `git diff` shows exactly 6 lines changed
  (`6 insertions(+), 6 deletions(-)`); no code, beat, number or logic was touched.

### Checks (the real last lines of each)

- `node --check src/effects/vignettes/q-put-down3.js`: no output.
- `npm test`: `ℹ tests 90 / ℹ pass 89 / ℹ fail 0`, `content check ok: 855 cards …`, `0 pair(s) at or above 0.72`,
  `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-put-down3$"`: `736 recipes, 0 cost mismatches`.
- `check_goals` (card w1421850, `plans/qwen/goals/134b-oku-build.json`, loop 8):

```
## All checks: 15 of 15 PASS (with motion, seat and code checks)

## Goals: 5 of 5 PASS
  PASS the umbrella shows big (t+1.5 to t+5.5): 9 moments, e.g. t+1.5: shows 16% as big as the kanji (needs ≥ 5)
  PASS the learner sees the man: 16 moments, e.g. t+0: 96% visible (needs ≥ 85)
  PASS the learner sees the dog: 16 moments, e.g. t+0: 100% visible (needs ≥ 50)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the umbrella is out of its stand while he shows it (t+2 to t+4.4): 5 moments, e.g. t+2: at [-0.02, 0.08, 0.02]
      from 1,0.286,0.26

## Snaps
  none: everything moves smoothly, through the wrap and the strokes finishing

## Motion goals: 9 of 9 PASS
## Seat goals: 1 of 1 PASS
## Code check: src/effects/vignettes/q-put-down3.js (scene q-put-down3): 0 errors, 0 warnings
```

The measured goals are 15 of 15 (5 + 9 + 1); the reviewer's 17 includes the two `probe` goals, which `check_goals` does
not measure — the watcher asks them. The one whole-loop fault, `mesh orange #e0a52c: SUNK INTO mesh dark brown
#2b2f36 (gap -0.11u)` at t+0-0.5 and t+6-7.5, is the library umbrella's own gold-into-dark overlap documented in
round 1 ("The one fault left"): it is inside `objects/umbrella.js`, which this plan forbids changing, and every goal
says PASS. Committed as `Qwen: 134b-oku-build round 2`.
