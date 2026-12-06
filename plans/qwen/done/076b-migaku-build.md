# Report: 076b-migaku-build

## What I changed

- `src/effects/vignettes/q-polish2.js`: replaced the stub with the scene, exactly as plan 076b writes it. One file-level
  comment per beat; `stool`, `shoe` and `cloth` as three `solidProp`s (1 dc each) at the plan's positions; `spark = burst(u, { s: 0.06, color: 0xffe060 })` shown with `pop(bump(v, 3.6, 1.0))` over (0.72, 0.46, 0.02); the cloth's path walks the plan's 16 KEYS piecewise with `smooth` on each leg (the local `walk` helper the plan allows in the file); the flip is `rotation.x = 2π·smooth(between(v, 3.4, 4.4))`; the gloss is `inOut(v, 3.5, 0.6, 5.3, 0.6)` lerping the shoe's three boxes' vertex colours (24 verts each, dusty → #241608/#3a2412/#4a3018) plus `material.userData.glow.value = 0.32 + 0.3·gloss` for the small emissive; `cloth.userData.flies = true`.
  One deviation from the plan's Imports line, forced by the code: the plan says `between, smooth` come from `./timeline.js`,
  but timeline.js does not export either — `between` lives in `./helpers.js` and `smooth` in `../pieces/util.js`, so I
  imported them from there (same names, same behaviour).
- `src/effects/vcat-qw.js`: the catalog line is now `'q-polish2': VM(4, '磨く: a magic cloth floats down, scrubs a dusty shoe on a stool back and forth, flips happily, and the shoe turns shiny with a sparkle burst', [])` (3 props + burst = 4 dc, no models).

## Where I left the plan, and why

Nowhere. Every beat, position, colour and timing is as written; the only difference is the two import sources above.

Rounds:
- Round 1: built the scene as planned → 12 of 12 PASS on the first `check_goals`, no repairs needed.

## Checks

- `node --check` both files: printed nothing.
- `npm test`: `ℹ tests 80 / ℹ pass 79 / ℹ fail 0 / ℹ skipped 1`, `content check ok: 855 cards ...`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-polish2$"`: `728 recipes, 0 cost mismatches`.
- `check_goals` (goals `plans/qwen/qplans/076-migaku/goals.json`, loop 6): `All checks: 12 of 12 PASS`,
  `Goals: 5 of 5 PASS`, `Motion goals: 7 of 7 PASS`, `Code check: ... 0 errors, 0 warnings`, snaps `none`.
- `motion` (loop 6): `Snaps: none: everything moves smoothly, through the wrap and the strokes finishing`. The cloth
  carries `userData.flies` (the plan asks for it), and the motion timeline skips flying things by design, so its beats
  were held against the plan with `measure` instead (below) and by the measured goals: strokes `3 back-and-forth strokes
  (legs 0.14, 0.2, 0.2, 0.2, 0.2, 0.1u)`, flip `cloth turns 360° (unwrapped)`, shoe `drifts up to 0u and turns up to 0°`.
  `measure` at the plan's key seconds confirmed every beat: bob y 0.47→0.45 (t0.4)→0.47 (t0.8); settle to x 0.68,
  y 0.415 (t1.1); scrub legs at t1.5/1.9/2.3/2.7/3.1 x 0.82/0.62/0.82/0.62/0.82, back to x 0.72 at t3.4, y steady
  (cloth bottom 0.40, 0.02u over the shoe top 0.38); lift to y 0.577→0.62 origin at t3.9/4.4 (the reported centre
  includes the folded slab's +0.013 offset); gloss mid-lerp #543820 at t3.9, glossy #241608 at t4.4–4.9, returning
  #332418 at t5.65, dusty #6a4a30 at t6; shoe centre [0.72, 0.32, 0.02] at every moment.
- `node scripts/orbit.mjs w1523940 --times 2.0,4.0 --out plans/qwen/renders/076-migaku.jpg`: rendered, committed.
- `node scripts/inspect.mjs w1523940 --goals ... --loop 6 --times 0.5,2.0,4.0,5.5 --out plans/qwen/renders/076-migaku`:
  exit 0; `## Goals: 5 of 5 PASS`; whole loop every 0.5 s: `no measured faults at any moment`.
- `seat` (t 0.5, 2, 4, 5.5): kanji 100% visible; the scene sits x 68–78 (right of the kanji, well inside the picture);
  the shoe 12% of the kanji's height, cloth 4–14% (14% at t+4 when it is mid-flip and nearer), nothing overlaps the
  meaning label; the cloth's seat position at each moment matches the KEYS.

## What I see in the render

- front (t2, t4): the stool on the ground with the brown shoe on top and the white cloth hovering over it; at t4 the
  shoe is glossy dark with a small gold star above it and the cloth lifted. Reads.
- right side: the scene from the side, the kanji's edge glow fills most of the tile; stool, shoe and cloth stack
  correctly, nothing intersects.
- top: from above the cloth covers the shoe's middle during the scrub and lifts away at t4; the stool and shoe are
  where the plan puts them.
- back-left: the scene from behind — wood box, dark shoe, pale cloth; at t4 glossy shoe + star visible over it.
- front-right: the kanji partially in frame with the scene beside it; the scrubbing cloth and the flip both read.
- low front: from below, the shoe reads against the sky, the cloth above it; at t4 the star pops over the shiny shoe.
- No fault in any view. The learner's t+4 picture is the money shot: dull-brown → shiny-dark shoe with the sparkle and
  the flipped cloth above it — a child would read "polish until it shines".

## Inspection

The last inspect run has no POSSIBLE FAULTS section at all: `no measured faults at any moment` over the whole loop
(every 0.5 s), and no fault close-ups. The one number worth explaining: `the shoe (1 piece): 67% visible (33% behind
other things)` — the seat renderer counts the cloth hovering directly over the shoe as covering part of it at the
scrub moments; the shoe itself is plainly in the learner's picture (t+2 learner view) and no goal covers shoe
visibility (the plan has none; its `big` goal is 12% ≥ 9 and PASSes at all 12 moments). Nothing left to fix.

Goal lines from the last `check_goals` / inspect run:

```
PASS the shoe shows big: 12 moments, e.g. t+0: shows 12% as big as the kanji (needs ≥ 9)
PASS the learner sees the kanji: 12 moments, e.g. t+0: 100% visible (needs ≥ 95)
PASS the cloth stays on the shoe while it scrubs (a hair above, never off it) (t+1.1 to t+3.4): 4 moments, e.g. t+1.5: 0.02u apart (needs ≤ 0.05)
PASS the cloth hovers over the shoe the whole loop (t+0 to t+6): 12 moments, e.g. t+0: 0.06u apart (needs ≤ 0.3)
PASS nothing passes into the stool: 12 moments, e.g. t+0: nothing passes into it
PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
PASS nothing slides by itself: ... every move has a cause
PASS the body works with the hands: ... every long move of a held thing has the body in it
PASS tools go and come back: ... no held thing creeps one way in steps
PASS the shoe stays on its stool, never moving (t+0 to t+6): shoe drifts up to 0u and turns up to 0°
PASS the cloth polishes: at least 3 strokes out and back along the shoe, each 0.08-0.35u (t+1.1 to t+3.4): cloth makes 3 back-and-forth strokes (legs 0.14, 0.2, 0.2, 0.2, 0.2, 0.1u)
PASS the cloth does a full happy flip when the shoe shines (t+3.4 to t+4.6): cloth turns 360° (unwrapped; 0° between where it began and ended)
```

What the user must check in a headset (not tested from here): the gloss lerp reads as "shiny" at distance, the cloth's
scrub reads as rubbing rather than drifting at 0.415u, and the small 0.06u sparkle burst is noticeable.