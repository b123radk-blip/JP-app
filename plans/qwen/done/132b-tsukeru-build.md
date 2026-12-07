# Report: 132b-tsukeru-build

## What I changed

- `src/effects/vignettes/q-switch-on3.js` — replaced the stub with the scene, exactly the plan's people, props and beats:
  `gal3` at ADULT height (feet x 0.80, z −0.12), the library `desk` at 0.9 (bottom middle x 0.29, z −0.16), and the group
  `tv` (`tv.name = 'tv'`) at (0.29, 0.344, −0.19) holding the two built `tv2` instances `tvOff` (on: 0) and `tvOn`
  (on: 1); the switch is the plain flip `tvOff.visible = v < 2.2 || v >= 7.0` with the warm `burst` flash popped at the
  screen centre (0.29, 0.56, −0.165) from 2.20–2.55 and 7.00–7.35. Per-frame order as the plan gives it: `pose('Idle')`,
  position + the layout's sway keys (turn −32° → −36° at 3 → −33° at 4.6 → −36° at 6 → −32° at 8, as linear
  `timeline` beats so it matches the blockout's key interpolation), `alive(v, { loop: 8, glanceK: 1 - lookK })`,
  `bow(0.3·inOut(1.4, 0.4, 2.3, 0.4) + 0.2·inOut(6.1, 0.4, 7.2, 0.4))`, `lookAt(screen, lookK)` with
  `lookK = inOut(v, 0.4, 0.4, 1.2, 0.4) + inOut(v, 2.6, 0.4, 5.4, 0.4)`, the one hand-driven head dip
  (`turn('Head', 0.2 · bump(v, 4.3, 0.4))`), then `handTo('R', (0.535, 0.42, −0.14), inOut(v, 1.6, 0.4, 2.5, 0.4) +
  inOut(v, 6.4, 0.4, 7.3, 0.4))` and `handTo('L', (0.75, 0.60, 0.14), inOut(v, 3.3, 0.5, 3.8, 0.5))`.
- `src/effects/vcat-qw.js` — the `'q-switch-on3'` line: `VM(pdc('gal3') + 6, '<real description>', ['gal3'])`.

Deviations the plan forced (all explained below): the imports line (`between` is not in timeline.js and was not needed;
`pop` added from q-common.js because the plan says the flash shows with `pop`); the catalog `models` list (`['gal3']`,
not `['gal3', 'tv2', 'desk']`); the cost formula (+1 for the flash mesh); "keep the description" (the stub's own text
says the builder writes the real line, so I wrote one in the sibling style, as 131b did); and the reach window (one
repair round, see below).

**Where I left the plan: Nowhere** — every named thing, window and number is in the code. The two problems I hit are
the plan's own internal inconsistencies, reported below rather than silently resolved: the reach window (built as the
layout's `[1.6, 2.5]` / `[6.4, 7.3]` windows and the blockout's ease-out-after-t1 semantics) and the flash size (built
with the plan's literal `burst(u * 0.16, { s: 0.05 })`, which contradicts the plan's own size note).

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-switch-on3.js` and `node --check src/effects/vcat-qw.js`: `check OK` (no output).
- `npm test`: `ℹ tests 90 / ℹ pass 89 / ℹ fail 0`, `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-switch-on3$"`: `736 recipes, 0 cost mismatches`.
- `check_goals` (card w1610400, the plan's goals, loop 8), final run:

```
## All checks: 14 of 14 PASS (with motion, seat and code checks)

## Goals: 5 of 5 PASS
  PASS the TV shows big: 17 moments, e.g. t+0: shows 79% as big as the kanji (needs ≥ 12)
  PASS the learner sees the woman: 17 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS her finger presses the TV's power button (t+2 to t+2.4): 2 moments, e.g. t+2: 0.04u apart (needs ≤ 0.07)
  PASS nothing passes through the woman: 17 moments, e.g. t+0: nothing passes into it

## The whole loop, every 0.5 s from t+0 to t+7.5
  - t+0 to t+1.5, t+3 to t+6.5 (worst at t+0): mesh white #ffffff: FLOATS ABOVE mesh grey/dark brown #8d929c/#2b2e36 (gap 0.03u)

## Snaps
  none: everything moves smoothly, through the wrap and the strokes finishing

## Motion goals: 8 of 8 PASS  (moves smoothly; joints; alive; nothing slides; body with hands; tools back;
  moves up 0.14u ≥ 0.08 at 1.7-2.1; looks: face up to 4° off tv at 3-5.4, needs ≤ 60°)

## Seat goals: 1 of 1 PASS
  PASS her hand is on the TV when she presses (t+2.1 to t+2.4): 3 moments, e.g. t+2.1: 0.008u from skin to surface
  (8 of 475 skin points within 0.01u); the tv would move 0.007u toward the learner, 0.005u down (needs ≤ 0.02)

## Code check: 0 errors, 0 warnings
```

The two `probe` goals are not measured by `check_goals`; the watcher asks them once every measured goal passes (they do now).

- `node scripts/motion.mjs w1610400` (loop 8): Snaps `none`; timeline held against the plan's beats, line by line:
  - 0–1.2 idle + look at the TV: `gal3, desk, tv: still` at the start; `gal3 head: t+0.4-0.8 turns 73°` (look window 0.4–1.6). ✓
  - 1.2–2.0 reach + bow: `gal3 right hand: t+1.23-2: moves left 0.23, up 0.15, toward you 0.15`; `chest t+1.23-1.77: turns 18°`. ✓
  - 2.05–2.45 press, screen flips at 2.20: `tvOff: disappears at t+2.2 | tvOn: appears at t+2.2`; flash T5 `in the air on purpose`. ✓
  - 2.45–2.9 lets go: `right hand t+2.33-2.97: moves right 0.24, away 0.15, down 0.14` (back to her side), chest eases back in the same window. ✓
  - 2.9–5.4 watches: head holds the screen turn from `t+2.33-3.07: turns 60°`; the dip `t+4.3-4.7: moves out and back (0.01u, 11°)` ≈ 0.2 rad. ✓
    The left hand's show gesture reads small in the timeline (round trip, net ≈ 0); `measure` at t+3.8 puts it exactly
    at (0.75, 0.60, 0.14) and back at her side by 4.3. ✓
  - 5.4–6.1 glance returns: `head t+5.4-5.8: turns 54°`. ✓
  - 6.1–7.3 second bow + reach, screen dark at 7.00: `chest t+6.13-6.47 tips 10°` and `t+7.23-7.53 tips 10°` (bow2 in and
    out); the hand is measured on the button at 6.8–7.3 ((0.53, 0.42, −0.14)); `tvOff: appears at t+7.03 | tvOn: disappears at t+7.03`. ✓
  - 7.3–8.0 closes: no snap at the wrap, `the loop ends where it starts`. ✓
- `seat` (t 0.5, 2.25, 3.4, 5, 7.1): the TV shows 56.7% of the kanji's height at every moment (goal ≥ 12 area %: 13.5%),
  gal3 100% visible at ~140% of the kanji's height, the kanji 100% visible, everything to the right of the word and above
  the meaning label; `tvOn` on at 2.25/3.4/5, `tvOff` at 0.5/7.1. The desk and TV overlap the kanji's box by 13-18%
  (the plan places the desk at x 0.03–0.55 on purpose; the word stays clear and its goal passes at 100%).
- `node scripts/orbit.mjs w1610400 --out plans/qwen/renders/132b-tsukeru-build.jpg`: rendered.
- `node scripts/inspect.mjs w1610400 --loop 8 --goals ... --times 2.25,3.4,7.05 --out plans/qwen/renders/132b-tsukeru-build`: full report read (below).

## What I see in the render (six views) and the orbit sheet

- Front: the dark TV on the wooden desk, the woman standing to its right facing the learner, the word clear on the left.
- Right side: the woman beside the desk, the TV's dark screen edge-on behind her hand's side; nothing floats.
- Top: the desk's top and the TV standing on it, the woman's head; everything sits on the ground line.
- Back-left: the backs of the desk and TV and the woman; no gaps under anything.
- Front-right: the whole tableau with the word; the TV screen faces the learner as the plan says.
- Low front: the scene reads like the seat view — dark TV, woman beside it, word and label uncluttered.
- The overview sheet at the plan's moments: t+2.25 front — her hand on the button and the screen already bright with
  the sun and hills; t+3.4 — her hand at her side, head turned to the lit screen; t+7.05 — hand on the button again,
  screen dark. The learner's tiles show the lit screen at 2.25/3.4 and the dark one at 7.05 with the word clear.
  A child would see the dark screen light up when she presses it (the flip is 0.15 s after the touch lands, the picture
  stays 2.20→7.00 while her hand is empty at her side). The one thing missing from the pictures is the warm flash — see
  the flash note below; it is a speck at the plan's literal numbers.

## Inspection

Last run's POSSIBLE FAULTS (one line, over the whole loop):

```
- T4 mesh white #ffffff: FLOATS ABOVE T3 mesh grey/dark brown #8d929c/#2b2e36 (gap 0.03u)
```

This is the `tv2` object's own screen decal (a flat plane stuck to the bezel's front, inset within the frame, so its
bottom edge sits 0.03u above the bezel's) — exactly the fault the plan's Lint notes predict ("The built scene shows the
same line ... it is not a placement error — do not move the decal"). Left as it is. The same run's "T4 is on T1 model
gal3 (worn or held)" on the held sheet is the attribution following her touching hand (the decal rides on the TV her
hand is on), not something worn; nothing else was flagged: the desk touches the ground line, the TV touches the desk,
the flash is "in the air on purpose", no body passes into anything, and at t+7.05 her right hand is 0u from the TV's
surface at the button.

## The plan's two internal inconsistencies (reported, not silently fixed)

1. **The first reach's window.** The Timing prose says "the hand closes in on the button; it is at (0.535, 0.42, −0.14)
   from 2.0 on ... the reach ends at 2.5", and the layout's key is `t: [1.6, 2.5]`. I first read "1.6 to 2.0 closes in"
   as `inOut(v, 1.6, 0.4, 2.1, 0.4)` (ease out from 2.1). That failed three things at t+2.25: the point goal (hand
   0.1u off the button), the touch goal (0.037u → growing), and `clear` (the retreating fist clipped the desk's top
   corner). The blockout's own semantics (blockout.js: the ease-out starts at `t1` and runs `ramp` seconds after it)
   hold the hand from 2.0 until 2.5 and off by 2.9, which is what the prose and both goals want. Fixed to
   `inOut(v, 1.6, 0.4, 2.5, 0.4)` (and the second reach to `inOut(v, 6.4, 0.4, 7.3, 0.4)`, on the button 6.8–7.3, off
   by 7.7). One repair round; all goals pass after it.
2. **The flash size.** The plan gives `burst(u * 0.16, { s: 0.05 })` and explains "(s·u wide, so 0.05·u of it is a soft
   puff, not a speck)". But `burst`'s width is `s` × its first argument, so the literal call measures **0.0074u** (I
   measured the built geometry: `0.0074`; inspect reports the mesh `size 0 x 0 x 0`) — a speck, the very thing the note
   says it is not. `burst(u, { s: 0.05 })` measures 0.046u ≈ the 0.05u the note describes. I tried that, saw no
   visible flash change the goals (none measure it), then put the plan's literal numbers back per the standing rule
   ("don't improvise"). **The built scene therefore has no visible flash over the flip.** If Opus wants the puff the
   note describes, the first argument should be `u` (or `s` about 0.3 with `u * 0.16`).

## Two smaller notes

- **Imports.** The plan's line says `between` comes from `./timeline.js`; it lives in `./helpers.js` (as q-photo.js
   imports it). I did not need it — the sway keys use `timeline`'s linear beats — so the file imports
   `acts, timeline, bump, inOut` from `./timeline.js`. `bump` is used (the head dip); `pop` is imported from
   `./q-common.js` next to `ADULT`, since the plan says the flash shows with `pop` but the import line omits it.
- **The catalog line.** `models` is `['gal3']`, not `['gal3', 'tv2', 'desk']`: `models` is a list of GLB names fed to
   `loadModel`, which rejects anything not in `model-list.js` (131b's report note 3 hit exactly this with `coat2`;
   `bus2` and `shower-column` in their lines are listed the same way — person only). `tv2` and `desk` are object-library
   objects, built procedurally. The cost counts them anyway: `pdc('gal3') + 6` = 6 (gal3) + 4 (tv2 off + on, 2 dc each)
   + 1 (desk) + 1 (the flash mesh, which `compose.js` counts though the plan's formula did not). The description: the
   stub's own text says "the builder writes the real line", so I wrote one in the sibling style (as 131b did); "keep the
   description" I read as keeping the slot, not the stub's placeholder.
## Round 2

### What I changed

F1 only, in `src/effects/vignettes/q-switch-on3.js` line 37: `burst(u * 0.16, { s: 0.05 })` → `burst(u, { s: 0.05 })`
(the comment updated to match). Same position, same pop windows (2.20–2.55, 7.00–7.35), `flies` stays true, nothing else
touched. This answers note 2 of my Round 1 report: `burst` scales by `s` × its first argument, so the plan's literal call
measured 0.0074u; `burst(u, { s: 0.05 })` is what the plan's own size note describes. The final inspect now lists the
flash as a real thing instead of a zero-size mesh: `T5 mesh yellow #ffe060: size 0.05 x 0.05 x 0.01, centre
[0.29, 0.56, -0.16]` — the 0.05·u soft puff over the screen, "in the air on purpose".

### Checks (real last lines)

- `node --check src/effects/vignettes/q-switch-on3.js`: no output.
- `npm test`: `ℹ tests 90 / ℹ pass 89 / ℹ fail 0`, `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-switch-on3$"`: `736 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1610400 --goals ...`: `PASS moves smoothly: no snaps, the loop ends where it starts`.
- `node scripts/orbit.mjs w1610400 --out plans/qwen/renders/132b-tsukeru-build.jpg`: rendered.

### The real Goals lines of my last inspect run

`node scripts/inspect.mjs w1610400 --loop 8 --goals plans/qwen/qplans/132-tsukeru/goals.json --times 2.25,3.4,7.05 --out plans/qwen/renders/132b-tsukeru-build`:

```
## Goals: 5 of 5 PASS (checked at every moment measured; a goal passes only if it holds at all of them)
  PASS the TV shows big: 19 moments, e.g. t+0: shows 79% as big as the kanji (needs ≥ 12)
  PASS the learner sees the woman: 19 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 19 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS her finger presses the TV's power button (t+2 to t+2.4): 2 moments, e.g. t+2: 0.04u apart (needs ≤ 0.07)
  PASS nothing passes through the woman: 19 moments, e.g. t+0: nothing passes into it
```

`check_goals` (loop 8): `All checks: 14 of 14 PASS (with motion, seat and code checks)` — motion goals 8 of 8 PASS,
seat goals 1 of 1 PASS, code check 0 errors 0 warnings. The one whole-loop fault is unchanged and is the `tv2` object's
own screen decal the plan's Lint notes say to leave:
`mesh white #ffffff: FLOATS ABOVE mesh grey/dark brown #8d929c/#2b2e36 (gap 0.03u)` (t+0 to t+1.5, t+3 to t+6.5).
