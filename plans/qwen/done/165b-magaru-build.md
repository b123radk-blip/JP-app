# Report: 165b-magaru-build (曲がる "to bend; to curve", card w1239730, scene `q-bend`)

## What I changed

Two files, as the plan's "Files" note says (the card's own recipe already asks for `"vignette": {"type": "q-bend"}`,
so nothing in `content/` changed):

- **`src/effects/vignettes/q-bend.js`** (124 lines, replacing the stub). Idea 1 from the plan: a tall green reed
  beside the word, a gust blows past, the reed bows far over into a deep C-curve and holds it, two leaves shake
  loose, then it whips back upright, unbroken.
  - **The bend is one number**, `k` (0 straight, 1 the deepest curve at `TH = 1.4` rad ≈ 80° of turn), built exactly
    as the plan's `bend` snippet: idle sway `0.008 sin 2.1v` under 1.5, `lerp(0, 1, T.bow)` to 2.6, `1 + 0.012 *
    tremble(v, 3)` while it holds, `lerp(1, 0, T.whip)` to 4.2, then the damped settle. `T = timeline(v, { bow:
    [1.5, 1.1, 'out'], whip: [3.45, 0.75, 'back'] })` — the whip's start is the one number I moved, see below.
  - **The stalk is one mesh, not nine overlapping segments.** A tapered `CylinderGeometry(0.035u, 0.055u, 0.80u, 10,
    9)` whose every vertex is carried each frame to the point of an arc under it (`at(s, th)` integrating the
    tangent: `R sin φ` up, `R (1 − cos φ)` along `DIR`, so the stalk keeps its 0.80 u length at any `k`), its
    cross-section and its normal turned by the same Rodrigues turn about the horizontal axis `UP × DIR`. The plan
    asked for nine segments kept overlapping "so no gap opens where the arc bends"; one deformed mesh gives that
    with no seams at all, one draw call instead of nine, and its bottom stays exactly on the floor line (the
    `rests` goal). The base is at `(B.maxX + 0.36u, floor, 0.06u)`, it bows along `DIR = (0.82, 0, 0.57)` (right
    and toward the learner, so the curve is seen broadside and crosses no stroke).
  - **The named things the goals measure**, all as the plan names them: `reed` (the stalk), `reedTip` (a separate
    merged mesh of the two leaf bars 0.24 u and 0.20 u, placed at the arc's end `s = L` and turned to the arc's
    direction there — `userData.flies`, since a leaf cluster at the top of a plant is in the air by design),
    `reedLeaves` (five leaf bars in one `many()` pool at `s = 0.45/0.58/0.70/0.82/0.92 L`, alternating sides),
    `gust` (three `0.30 × 0.012 × 0.012 u` streaks, `z 0.16 – 0.20`, **in front of** the reed so they pass before
    it and never through it), `leaves` (two `0.14 × 0.04 u` bars, in the air only while they fall).
  - Every frame is a pure function of `t` (`acts` → `v`, `timeline`, `between`, `tremble`, `inOut`); no state, no
    random; `stage.glyph` is untouched, so the word never moves.
- **`src/effects/vcat-qw.js`**: the stub line replaced with the real one, costed at the five draw calls it builds
  (`VM(5, '曲がる (magaru): a tall green reed beside the word bows far over into a deep curve in a gust, holds it
  while two leaves shake loose, then whips back upright, unbroken (to bend, to curve)', [])`).

Two bugs of mine found and fixed while building (both made the scene wrong, not just ugly):

1. The arc math first mixed u-space and world-space lengths (`at()` was given `0.80` where every other length was
   `0.80 * u`), so the tip only travelled 0.12 u and both `moves` goals failed. Fixed by computing `Lw = LU * u`
   once and using it in `at()` and at every call site; the tip then travels the 0.39 u the plan predicted.
2. `const DEEP = at(Lw, TH, new THREE.Vector3())` captured what `at()` *returns* (the angle turned there), not the
   point, so both loose leaves got NaN positions — `seat` printed `NaN` rows. Fixed by declaring the vector and
   then calling `at(Lw, TH, DEEP)`.

## Where I left the plan, and why

The plan is built as written except for **one number: the whip's start, 3.45 s instead of the plan's 3.3 s**.

I tried the plan's numbers first (`try_value`, goals measured before and after): with `whip: [3.3, 0.9, 'back']`
the plan's own goal fails —

```
  PASS -> FAIL the reed springs back upright (t+3.4 to t+4.3): reedTip moves left 0.24u (needs ≥ 0.3; all of it: left 0.24, away 0.16, up 0.08)
```

— because the `back` ease has already spent about a third of the travel by 3.4 s, so the goal's window (which
starts at 3.4 and which I must not edit) only catches 0.24 u of the 0.39 u. Moving only the *start* to 3.45 keeps
everything the plan insists on — the ease `back` ("or the reed has no snap back"), the end at 4.2 where the
settle beat begins, and the small overshoot to the left (now at about 3.9 instead of the plan's "about 3.95",
bend −0.10 instead of −0.12) — and the goal then measures the whole 0.39 u. The file's header comment says so at
that beat. Nothing else about the timing differs.

Three smaller departures from the plan (the first two because the plan's own version has a visible pop):

- **The loose leaves leave from a fixed point, not the tip's live position.** The plan's snippet uses the tip's
  live `Tp`; with the leaves in the air until 3.65 s and the whip starting at 3.45 s, a live `Tp` would carry the
  falling leaves back up with the stalk. They leave from `DEEP`, the tip's place in the deepest curve (measured
  (0.78, 0.58, 0.35) u), and fall independently — a leaf torn off does not follow the plant back.
- **Their alpha fades in and out** (`min(1, 4q) * min(1, 2.2 (1 − q))`) instead of the plan's `1 − 0.6 q`, which is
  1 on the first frame the leaf exists (a pop in) and still 0.4 when it is cut at `q = 1` (a pop out). The beat
  asks for "shrinking to nothing", which is what this does.
- **Five leaves along the stalk, not six**: the plan's thing-by-thing table says six, its code note says five at
  `s = 0.45/0.58/0.70/0.82/0.92 L`. I built the code note's five.

Two places where the plan disagrees with itself; I followed its **code note** (the builder's section) both times:

- the gust: the beat table says "gone by 1.75", the code note gives `inOut(v, 0.9, 0.8, 1.7, 0.15)` ("0 again
  between 0.9 and 1.85") with the sweep to `1.6 + 0.12 i` (the last streak finishes at 1.84). Built as the code
  note has it; 0.1 s of a `0.012 u`-thin pale line.
- the settle: the beat table and the lint notes say the leftover sway damps from 0.02 u, the `bend` snippet says
  `0.012 * (1 - between(v, 4.2, 5.4)) * sin(6v)`. Built at 0.012 (both are inside the 0.025 u the rests rule
  allows, and the base never leaves the floor line at any moment — the `rests` goal passes at all 19 measured
  moments).

### The plan's beats against what the scene does

The `motion` tool's beat timeline lists only `reed: still` (the stalk deforms its vertices, its transform never
moves) and skips the three `flies` tracks (`reedTip`, `gust`, `leaves`), so I held every beat against `measure`
instead — the tip's middle in u, `[x from the kanji's right edge, y above the ground, z toward you]`:

| plan beat | measured |
|---|---|
| 0 – 0.9 straight, breathing | t+0.5: tip [0.36, 0.90, 0.06], stalk 0.10 × 0.80 × 0.11; the goal's point check reads **0 u apart** (needs ≤ 0.09) |
| 0.9 – 1.7 the gust | t+1.3: `gust` pool present, middle [0.43, 0.52, 0.18] — three streaks at heights 0.30 / 0.52 / 0.74, in front of the reed (z 0.18 against its 0.06); t+1.6 the seat has them sweeping x 73.6 – 84.1 on the picture; the reed is still straight (the bow starts at 1.5) |
| 1.5 – 2.6 the bow | t+2.0: tip [0.79, 0.69, 0.36] (out 0.43, down 0.21, toward the learner 0.30 from the straight point); the goal measures **right 0.39 u, down 0.24 u** over the window (needs 0.3 / 0.2) |
| 2.6 – 3.3 the curve holds | t+2.6 tip [0.84, 0.59, 0.39], t+2.9 [0.83, 0.60, 0.39]: the goal's hold check drifts **0.01 u** and turns 1° (needs ≤ 0.05 u, ≤ 5°) |
| 2.75 – 3.6 two leaves shake loose | t+2.9: `leaves` first shows, middle [0.79, 0.58, 0.35] — the tip's place in the deepest curve; t+3.4: [0.92, 0.34, 0.42], further right and lower, its box down to 0.06 u (shrinking); gone (scale 0) by 3.65 |
| 3.3 – 4.2 the whip back (start moved to 3.45) | t+3.9: tip [0.30, 0.90, 0.02] — 0.06 u left of the straight x 0.36, the overshoot, the stalk's box 0.13 u wide leaning the other way; straight again at 4.2; the goal measures **left 0.39 u** (needs 0.3) |
| 4.2 – 5.4 it settles | t+4.8: tip [0.36, 0.90, 0.06], the sway damped to nothing |
| 5.4 – 6.5 quiet rest, loop closes | t+5.6 and t+6.3 read the same numbers as t+0.5; the motion check says "the loop ends where it starts: no snaps" |

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-bend.js` — nothing (exit 0).
- `node scripts/check-piece-costs.mjs vignette "^q-bend$"` — `751 recipes, 0 cost mismatches`.
- `check_goals` (w1239730, goals `plans/qwen/qplans/165-magaru/goals.json`, loop 6.5) — `All checks: 15 of 15 PASS
  (with motion, seat and code checks)`; Snaps: `none: everything moves smoothly, through the wrap and the strokes
  finishing`; faults over the loop: `no measured faults at any moment`. Its Goals lines:

```
## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the reed shows big: 13 moments, e.g. t+0: shows 43% as big as the kanji (needs ≥ 8)
  PASS the learner sees the reed: 13 moments, e.g. t+0: 100% visible (needs ≥ 70)
  PASS the learner sees the kanji: 13 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the reed stands on the ground (t+0.2 to t+6.3): 12 moments, e.g. t+0.5: reed (green #6aa832): touches the ground line (bottom of the kanji)
  PASS the reed is straight at the start (t+0.15 to t+0.8): 1 moments, e.g. t+0.5: 0u apart (needs ≤ 0.09)
  PASS the reed is straight again at the end (t+5.5 to t+6.4): 2 moments, e.g. t+5.5: 0u apart (needs ≤ 0.09)
```

  and its other twelve (all PASS): the eight motion goals — `moves smoothly: no snaps, the loop ends where it
  starts: no snaps`, `nothing slides by itself … every move has a cause`, `the body works with the hands … every
  long move of a held thing has the body in it`, `tools go and come back … no held thing creeps one way in steps`,
  `the tip bows out to the right (t+1.5 to t+2.6): reedTip moves right 0.39u (needs ≥ 0.3; all of it: right 0.39,
  toward you 0.27, down 0.24)`, `the tip bows down too … moves down 0.24u (needs ≥ 0.2)`, `the curve is held long
  enough to read (t+2.7 to t+3.25): reedTip drifts up to 0.01u and turns up to 1° (needs ≤ 0.05u, ≤ 5°; worst near
  t+3.23)`, `the reed springs back upright (t+3.4 to t+4.3): reedTip moves left 0.39u (needs ≥ 0.3)`; the seat
  goal `nothing hides the reed while it bends (t+1.2 to t+4.4): 16 moments, e.g. t+1.2: 98% shows in the picture
  (needs ≥ 60); covered by reedLeaves`; and the code check `src/effects/vignettes/q-bend.js (scene q-bend): 0
  errors, 0 warnings`.
- `motion` (w1239730, loop 6.5) —

```
## Snaps (a part that jumps in one frame; checked every 0.03333 s from t-0.5 past the loop's wrap)

  none: everything moves smoothly, through the wrap and the strokes finishing

## Beat timeline, t+0 to t+6.5 (what moves when; hold it against the plan's beats)

  reed: still
```

  (the timeline names only the stalk's transform and skips the `flies` tracks, so the beats are held against
  `measure` in the table above).
- `seat` (w1239730, t 1.6 and 2.9) — the reed stands clear of the word (kanji x 32.8 – 65.7 on the picture, the
  reed from 69.2), is **117.6% of the kanji's height** straight (t+1.6) and still **94.9%** of it when arched
  (t+2.9, where its box is 27.1% of the kanji's width: a wide arch, not a lean); nothing of it reaches the meaning
  label (y 47.6 – 53.9) or the word; the `gust` at t+1.6 spans x 73.6 – 84.1 (in front, to the reed's right); the
  loose leaves at t+2.9 are 20.6% of the kanji's height at x 77.4 – 79.5, falling away right.
- `node scripts/inspect.mjs w1239730 --goals plans/qwen/qplans/165-magaru/goals.json --loop 6.5 --times
  0.4,1.3,2.2,2.9,3.4,3.9,5.2 --quick` (every 0.5 s of the loop as well) — `## Goals: 6 of 6 PASS …`, `no measured
  faults at any moment`, `No measured faults. Still look at the pictures: the numbers cannot see everything.`,
  `no fault close-ups: no measured faults`, `(report saved in .cache/inspect/w1239730/report.txt; done in 2 s)`.
- `node scripts/inspect.mjs w1239730 --goals … --loop 6.5 --times 1.3,2.9,3.4` (pictures, read) —
  `(no fault close-ups: no measured faults)`; the learner's seat at t+2.9 and t+3.4 shows the arch beside 曲がる
  with the word and the label clear of it, a loose leaf coming off at 3.4, and the card's own cost line
  `built: 18 draw calls (budget 160) · 0 particle slots (2000) · 2 point lights (3)`.
- `node scripts/probe.mjs w1239730 --goals plans/qwen/qplans/165-magaru/goals.json --model basalt` —

```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)

  PASS what the green stalk is doing: answered "bent far over in a curve by the wind" all 2 times, choices shuffled
  PASS what changes from picture 1 to picture 3: answered "the stalk is straight, then arched far over, then straight again" all 2 times, choices shuffled
```

- `node scripts/orbit.mjs w1239730 --out plans/qwen/renders/165b-magaru-build.jpg --times 0.5,2.9,5.0` —
  `plans/qwen/renders/165b-magaru-build.jpg (looking at 0.60,0.10,0.00)`.
- `node scripts/look.mjs w1239730 --times 0.5,1.6,2.2,2.9,3.4,3.9,5.2 --cols 4 --out .cache/look-bend.jpg` —
  `.cache/look-bend.jpg (1 cards, 7 frames)`; read: straight beside 曲がる at 0.5, the streaks sweeping past at
  1.6, mid-bow at 2.2, the deep curve at 2.9, a leaf coming off at 3.4, upright again at 3.9, quiet at 5.2.
- `npm test` —

```
ℹ tests 91
ℹ pass 90
ℹ fail 0
ℹ skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```

  (the one skip is the ffmpeg test, which needs ffmpeg installed; it is not this card's.)

## What I see in the render

`plans/qwen/renders/165b-magaru-build.jpg`, six views, t+0.5 / t+2.9 / t+5:

- **front** — the reed stands to the right of 曲がる and taller than the word; at t+2.9 the stalk arcs up and over
  to the right in one clean C, its leaf cluster pointing right and down; at t+5 it is straight again. The word and
  its label are untouched.
- **right side** — edge-on: the bend's plane is tilted 35° toward the learner, so the arch reads foreshortened
  here and the streaks show as a pale bar beside the stalk; nothing floats or sinks.
- **top** — the stalk is a thin line with its leaves; at t+2.9 the arch's reach to the right is plain from above,
  and the base is still where it was planted.
- **back-left** — the reed from behind, the arc reading the other way; the stalk is continuous root to tip, no gap
  anywhere along the curve.
- **front-right** — the whole story beside the word: 曲がる with its meaning label, the reed arched over to the
  right of it, a leaf bar detached and falling.
- **low front** — as the front from below; the stalk's bottom sits on the floor line at every moment.

No fault left that I can see. The only thing I would watch on a headset is the two loose leaves: they are small
(0.14 × 0.04 u) and quick (0.95 s), so a learner may miss them — the plan wants them as a payoff detail, not the
story, and the probe answers (which never see the word) still read the arch and the straight-arched-straight strip.

## Inspection

The last run (above) reports **no POSSIBLE FAULTS at any moment**: `no measured faults at any moment`, and at each
of the seven moments `Bodies passing into things: none` and `No measured faults.` The one line worth explaining is
the resting table, which is not a fault:

- `T2 mesh reedTip (green #86c34a): in the air on purpose (an effect: a star, a heart)` — the tip cluster is the
  leaf head at the top of the stalk (bottom 0.78 u, top 1.02 u when straight): a plant's tip is in the air by
  design, which is why it carries `userData.flies` (the plan's lint notes give the exemption for the blockout
  proxy; the built tip is attached to the stalk's end and moves with it every frame, measured at
  [0.36, 0.90, 0.06] straight and [0.83, 0.60, 0.39] arched). `T1 mesh reed` — the stalk itself — `touches the
  ground line (bottom of the kanji)` at every one of the 19 measured moments, which is the `rests` goal.