# 200b — build report: 忙しい (card w1519290), scene `q-busy`

Built from `plans/qwen/queue/200b-busy-build.md` (plan 200). Files changed:
`src/effects/vignettes/q-busy.js` (the scene body) and the `'q-busy'` catalog line in `src/effects/vcat-qw.js`.
Branch `claude/project-thread-qtx77d`, not pushed.

## What the scene does (the plan's idea 3, beat for beat)

A woman (`gal2`, ADULT) talks on her phone (`phone`, right ear, palm against its outer side all loop) with a bundle of
letters (`letters`, tilted 35° toward the learner, bottom middle at (0.66, 0.44, 0.18)) in her left arm. Her little
child (`guy2`, KID, feet at (0.82, 0, 0.05), turned −60°) tugs at the bundle's outer edge four times (0.6 / 1.9 / 3.1 /
4.6; each a grab reach then a small pull, her body never moves). Each tug shakes a letter loose from under the edge at
(0.76, 0.36, 0.26) and it falls (eased in, spinning once) onto the tower (`pile`) at her feet — mail1..4 at 1.3 / 2.6 /
3.8 / 5.3, landing 0.4 s later, each slab 0.01u above the one under it. She glances at the child (0.5–1.1), down at the
tower (4.5–5.6); the tower rocks once (5° at 6.0, back by 6.15) while she lifts her shoulders once (0.02u, 5.9–6.3) —
she sees the tower and cannot stop. The child looks up at her (0.2–1.4), then at the tower (6.0–6.9). A fifth letter
slides loose with no tug at 6.25–6.65; the five slabs shrink away top first (mail5 6.85 … mail1 7.33, each gone 0.2 s
later) and the loop ends where it began.

## Checks (all run on the final code)

- `node --check` OK; `npm test`: 105 pass / 0 fail, content + recipe checks ok (0 pairs ≥ 0.72).
- `node scripts/check-piece-costs.mjs vignette "^q-busy$"`: 757 recipes, 0 cost mismatches.
- `check_goals` (goals `plans/qwen/qplans/200-busy/goals.json`, loop 8): **29 of 29 PASS** — goals 8/8, motion 17/17,
  seat 4/4, code check 0 errors 0 warnings. Snaps: none, through the wrap.
- `motion`: beat timeline holds against the plan — tugs and grabs at 0.6/1.9/3.1/4.6, glances (gal2 head tips 41° down
  at 4.5–4.7, back 5.4–5.6; guy2 rolls up at her 0–1.77, down at the tower 5.6–6.2), letters fall 1.3–1.7 / 2.6–3 /
  3.8–4.2 / 5.3–5.7 / 6.23–6.67 (down 0.28–0.32u each), pile rocks 5.83–6.17 (5°), slabs disappear at 7.07 / 7.17 /
  7.3 / 7.43 / 7.53 and stay gone to the wrap.
- `seat`: t+1.15 (mid tug 1) bundle 78% and phone 100% of the picture show, gal2 eyes 74%; t+6 the four slabs sit on
  the tower; t+7.6 every slab is gone (the loop returns to its start). The bundle reads at 19.7% of the kanji's height
  on the picture; it is partly covered by her own arm/hand (the story: her arm is full of paper) but `big` and `sees`
  pass everywhere.
- `node scripts/orbit.mjs w1519290` rendered (`.cache/orbit.jpg`).

## Deviations from the plan (three, all forced by the tools' measurements)

1. **Catalog models `['gal2', 'guy2']`, not `['gal2', 'guy2', 'letters', 'phone']`.** `letters` and `phone` are
   object-library pieces (`OBJECTS[...]` in the scene code), not glTF models: they are not in `model-list.js`, and
   `loadModelsFor` rejects them (`unknown model letters`), which stopped the card loading entirely. Every other scene
   that uses an object piece (q-blow's pinwheel, q-forget's bag/bench) leaves it out of `models`. Cost kept at
   `pdc('gal2', 'guy2') + 1 + 2 + 1 + 5` (pile 1, letters 1, phone 2, five slabs 5) — `check-piece-costs` passes.
2. **`letters` scaled 1.15, not 1.** The library bundle at scale 1 rendered 7.1–7.5% as big as the kanji — under the
   8% `big` goal at five moments (the plan's box [0.159, 0.048, 0.111] is the bounding box of the rotated top slab;
   the rendered bundle shows less). At 1.15 the minimum is 8.37% (t+6) and every other goal still passes (the bundle
   stays still, the hand still touches it, the child's tug still reaches). Two size tries were allowed; 1.1 was one
   pixel short at t+6, 1.15 clears it.
3. **The shrink is one-way, not `1 - inOut(v, t0, 0.2, t0 + 0.2, false)`.** `inOut` always comes back, and `back = false`
   becomes a 1 ms return: with the plan's formula each slab popped back to full scale right after its window and stayed
   visible until the wrap (the motion timeline showed `mail4 ... disappears at t+7.17 | appears at t+7.2`). That
   contradicts the layout's `hidden` windows (each slab hidden from t0 + 0.2 to 8) and the beat "the slabs are gone at
   both ends". The built scene uses `s = 1 - smooth(clamp01((v - t0) / 0.2))`: same eased 0.2 s shrink, then gone —
   the disappearance moments now match the layout exactly (7.05 / 7.17 / 7.29 / 7.41 / 7.53).

Also: each slab becomes visible at `a - 0.05` rather than exactly at `a` — the blockout's `hidden` windows start at
a − 0.05 (mail1: [0, 1.25]), and with the exact `a` the fall goals' first sample (t+1.3) landed a hair before the flip
and read "mail1 is hidden at t+1.3". `userData.flies` starts at the same moment, so the slab is never a floater.

## What the user must check in the headset

- The phone really rests on the palm against her ear (never over her eyes) and the bundle rests against her left
  palm — the seat numbers say touching (0.007u / 0 skin-gap), but nobody can confirm that from here.
- The child's four tugs read as pulling at her arm, and the shrug at 5.9–6.3 reads as "what can she do?" — the probe
  goals (what she holds, what the child does, the tower growing) are for the watcher now that every measured goal
  passes.
- The letters bundle reads as paper (red band, five edges) at 1.15 scale from the seat.
## Round 2

**What the watcher found:** 31 of 32 goals PASS; the one FAIL was the probe "what she holds reads as letters" —
both attempts called the bundle "a low-resolution blob / a small pale flat slab at chest height with no
distinguishing detail" (`.cache/qwen-check/200b-busy-build/probe/probe-1.png`), with the instruction to make the
bundle unmistakable from the seat: its outline, its size, what it does.

**What I changed** (one number in `src/effects/vignettes/q-busy.js`): the `letters` scale from 1.15 to **1.45**.
The bundle is a library object I may not redraw, so size was the only lever: at 1.15 it showed 20/239 pixels
(8.37%), a featureless pale slab; at 1.45 it shows 33/239 pixels (13.81%, the `big` minimum is 8) and the probe
model reads "a bundle of letters" — its red band and paper edges now survive the seat's resolution. The tilt stays
at the plan's 35°: I tried 45° first (it made probe 1 pass but turned the tilted stack into "an open book with a
red spine" for probe 2, t+1.15), and 35° at 1.3 also failed both probes ("a bar of soap", "giving a flower").
Scale 1.45 at the plan's 35° tilt is the configuration where all three probes pass.

**Probe runs on the final code** (`node scripts/probe.mjs w1519290 --goals plans/qwen/qplans/200-busy/goals.json --model basalt`, twice in a row, choices shuffled):
- 3 of 3 PASS both times: "what she holds reads as letters" answered "a bundle of letters" all 2 times;
  "what the child does" answered "pulling at the woman's arm" all 2 times; "the tower of letters grows" answered
  "a pile of letters grows at her feet" all 2 times.

**Cost of the change, measured honestly:** the bigger bundle stands a little more in front of the child. The goal
"the learner sees the child" now passes at its exact minimum: 75% at t+6.5 (needs ≥ 75), and the whole-loop fault
scan lists the same fault the round-1 baseline already had (guy2 partly behind the letters — he stands at the
bundle's edge watching the tower, which is the staging): 75% visible at t+6.5 (15% behind props/labels, 10% behind
the letters) vs 79% at 1.15. Every other goal keeps its margin. No other number moved; the touches goals still pass
(his hand touching at tug 1, her palm touching all loop).

**Final checks on the committed code** (real lines):
- `node --check`: silent. `npm test`: ends "recipe check ok", 0 pairs ≥ 0.72.
- `node scripts/check-piece-costs.mjs vignette "^q-busy$"`: `757 recipes, 0 cost mismatches`.
- `check_goals` (goals `plans/qwen/qplans/200-busy/goals.json`, loop 8): `All checks: 29 of 29 PASS` —
  goals 8/8, motion 17/17, seat 4/4, code check `0 errors, 0 warnings`. Snaps: none.
- `inspect --loop 8 --goals`: `## Goals: 8 of 8 PASS`; whole loop lists only the guy2-behind-the-letters fault above.
- orbit + inspect sheets re-rendered to `plans/qwen/renders/200b-busy-build(.jpg)`; from the six views the bundle
  reads as a strapped stack of paper in her arm, the child beside it, the tower at her feet.

**Goals lines of the last inspect run** (t 1.15, 2, 6):

```
## Goals: 8 of 8 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the bundle of letters shows big: 17 moments, minimum at t+1: shows 13.81% as big as the kanji (needs ≥ 8) [33/239 pixels]
  PASS the bundle's top face shows: 17 moments, e.g. t+0: its top is turned 25° toward you (needs ≥ 20)
  PASS nothing passes through the woman: 17 moments, e.g. t+0: nothing passes into it
  PASS nothing passes through the child: 17 moments, e.g. t+0: nothing passes into it
  PASS the learner sees the woman: 17 moments, minimum at t+0: 95% visible (needs ≥ 75)
  PASS the learner sees the child: 17 moments, minimum at t+6.5: 75% visible (needs ≥ 75)
  PASS the learner sees the kanji: 17 moments, minimum at t+0: 100% visible (needs ≥ 95)
  PASS the learner sees the letters: 17 moments, minimum at t+1: 80% visible (needs ≥ 60)
```
