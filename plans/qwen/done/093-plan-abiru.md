# Qwen report: 093-plan-abiru (浴びる "to dash over oneself; to take", card w1547450)

Planner's report (task 093). The plan is in `plans/qwen/qplans/093-abiru/` (`plan.md`, `goals.json`,
`layout.json`, `objects.json`); no scene code was written.

## The idea in one sentence

A girl stands under a standing shower column; the water switches on and dashes down over her own head — she
flinches at the cold, shivers, then washes her hair while a puddle grows at her feet — water is being dashed
over **herself**.

## Why a child gets it

浴びる means "to dash over oneself", and its example sentence is さっとシャワーを浴びた ("she grabbed a shower").
The scene shows exactly that with no words: a shower head above her, a column of water pouring onto her crown,
a flinch-and-shiver when the cold lands, and a puddle spreading where the water soaks. The two probe goals ask
the picture questions directly — *what is the thing above the person?* (a shower head) and *what changes from
picture 1 to picture 3?* (water starts pouring down on her) — so a model that only sees the render can confirm
the meaning lands.

## What could still look unnatural (for the builder)

- **The left fist's arc vs the column.** While the hands rise (and again as they ease down), gal2's left fist
  swings out to x ≈ 0.81u. The blockout's column stand-in was moved to a base at x 1.14 so the column's left
  face (x ≈ 0.865) clears that arc; the built column's arm reaches *over* the girl, so keep its head/arm clear
  of her fists too (the head ends near (0.55, 1.0, −0.04), above her reach of y ≈ 0.83 — she never touches it).
- **Two goals dropped as unmeasurable at the blockout stage.** "The water shows big" — the instanced `many()`
  pool measures 0% as big as the kanji, so a `big` goal on it can never pass. "The puddle rests on the ground" —
  the `rests` check reads gal2's body as the puddle's nearest support, so it names the girl, not the ground.
  Both are worth an eye-check after the build but are not blockout-measurable.
- **Water falls into the puddle by design.** `flies` on the pool skips only the floating check; the pool is not
  a body, so drops reaching the puddle are not PASSES INTO faults (plan-check reports no faults at any moment).
- **The glance goal needed the hold inside the gaze ramp.** `looks` eases out over 0.4 s before its window ends,
  so the goal window (1.25–1.65) sits inside the full-gaze hold of the `looks` window (0.8–2.2); a window that
  straddles the ramp reads the face as only partly turned (it measured 46° off before the fix).

## The last plan-check Goals line

```
## Goals the layout can check: 15 of 15 PASS (2 more only once built)

  PASS the learner sees the girl: 32 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the kanji: 32 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the girl shows big: 32 moments, e.g. t+0: shows 99% as big as the kanji (needs ≥ 15)
  PASS the shower column shows: 32 moments, e.g. t+0: shows 244% as big as the kanji (needs ≥ 5)
  PASS her eyes show under the falling water (t+2.2 to t+5): 14 moments, e.g. t+2.2: 78% shows in the picture (needs ≥ 60)
  PASS she glances at the shower before the water comes (t+1.25 to t+1.65): gal2's face is up to 15° off pipe (worst near t+1.27) (12 samples, needs ≤ 25°)
  PASS her hands rise to meet the water (t+0.8 to t+1.6): gal2 right hand moves up 0.54u (needs ≥ 0.15)
  PASS she flinches when the cold water hits (t+1.9 to t+2.05): gal2 moves up 0.02u (needs ≥ 0.008)
  PASS nothing passes through the girl: 32 moments, e.g. t+0: nothing passes into it
  BUILD reads as a shower: a picture question (scripts/probe.mjs), asked once built
  BUILD the water pours down on her: a picture question (scripts/probe.mjs), asked once built
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can: elbows fold one way, necks turn within reach: every elbow and neck stays in a human range
  PASS alive: nobody stands frozen for 1.5 s: no frozen interval found outside declared rest holds
  PASS nothing slides by itself: every move has a cause
  PASS the body works with the hands: every long move of a held thing has the body in it
  PASS tools go and come back: no held thing creeps one way in steps
```

All four hand reaches measure OK (0.27 / 0.28 / 0.18 / 0.18 u from the shoulder against a 0.28 u arm).
`node scripts/plan-lint.mjs plans/qwen/qplans/093-abiru/plan.md`: **0 errors, 0 warnings**.

The round-1 check crashed inside `scripts/inspect.mjs` because the "reads as a shower" probe goal gave its
moment as a scalar `"t": 0.6`; the inspect scan assumes every goal `t` is a `[from, to]` window, so a scalar
t pushed a NaN moment and seeked the page to it. Agents may not change the scripts, so the fix is in the
input: the goal now gives the short window `"t": [0.5, 0.75]` (both instants before the water comes on at
1.7, like plan 091's single-moment probe `[4.5, 4.75]`). plan-lint and plan-check were rerun with the
untouched watcher scripts: 0 errors, no FAIL.